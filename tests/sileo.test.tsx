import { afterEach, beforeEach, describe, expect, it, rstest as vi } from "@rstest/core";
import { createEffect, Errored, flush } from "solid-js";
import { render } from "@solidjs/web";
import { sileo, Toaster } from "../src";
import type { SileoToasterProps } from "../src";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const mounted = new Set<() => void>();

function mountToaster(props: Pick<SileoToasterProps, "offset" | "options"> = {}) {
  const host = document.createElement("div");
  document.body.append(host);
  const dispose = render(() => <Toaster position="bottom-right" theme="light" {...props} />, host);
  flush();
  const unmount = () => {
    dispose();
    host.remove();
    mounted.delete(unmount);
  };
  mounted.add(unmount);
  return unmount;
}

function currentToastTitle() {
  return document.querySelector<HTMLElement>('[data-layer="current"] [data-sileo-title]')
    ?.textContent;
}

describe("Sileo Solid API and DOM", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(globalThis, "ResizeObserver", {
      configurable: true,
      value: ResizeObserverStub,
    });
    sileo.clear();
  });

  afterEach(() => {
    for (const unmount of mounted) unmount();
    sileo.clear();
    document.body.replaceChildren();
    vi.useRealTimers();
  });

  it("subscribes before a sibling render failure prevents DOM settlement", () => {
    const host = document.createElement("div");
    document.body.append(host);
    function Broken() {
      throw new Error("boot failed");
      return null;
    }
    function Report(props: { error: () => unknown }) {
      createEffect(props.error, (error) => {
        sileo.error({ title: "Boot error", description: (error as Error).message });
      });
      return null;
    }
    const dispose = render(
      () => (
        <>
          <Toaster position="bottom-right" theme="light" />
          <Errored fallback={(error) => <Report error={error} />}>
            <Broken />
          </Errored>
        </>
      ),
      host,
    );
    mounted.add(dispose);
    flush();
    expect(host.querySelector("[data-sileo-viewport]")?.textContent).toContain("boot failed");
  });

  it("renders a persistent themed toast and invokes its button", async () => {
    const unmount = mountToaster();
    const onClick = vi.fn();
    sileo.success({
      title: "Update ready",
      description: "Version 1.2.3 has been downloaded",
      duration: null,
      button: { title: "Restart", onClick },
    });

    await vi.advanceTimersByTimeAsync(7000);
    const viewport = document.querySelector<HTMLElement>("[data-sileo-viewport]");
    const toast = document.querySelector<HTMLButtonElement>("[data-sileo-toast]");
    expect(viewport?.dataset.position).toBe("bottom-right");
    expect(viewport?.dataset.theme).toBe("light");
    expect(toast?.dataset.state).toBe("success");
    expect(toast?.dataset.exiting).toBe("false");
    expect(toast?.querySelector("[data-sileo-pill]")?.getAttribute("fill")).toBe("#1a1a1a");
    expect(toast?.querySelector("[data-sileo-button]")?.textContent).toBe("Restart");

    toast?.dispatchEvent(new MouseEvent("mouseenter"));
    toast
      ?.querySelector<HTMLElement>("[data-sileo-button]")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(document.querySelector("[data-sileo-toast]")).not.toBeNull();
    unmount();
  });

  it("collapses an expanded same-id toast before applying its update", async () => {
    const unmount = mountToaster();
    const id = sileo.success({
      title: "Previous state",
      description: "Previous details",
      duration: null,
    });
    flush();
    const toast = document.querySelector<HTMLButtonElement>("[data-sileo-toast]");
    toast?.dispatchEvent(new MouseEvent("mouseenter"));
    flush();

    expect(toast?.dataset.expanded).toBe("true");
    expect(currentToastTitle()).toBe("Previous state");

    expect(
      sileo.success({
        title: "Updated state",
        description: "Updated details",
        duration: null,
      }),
    ).toBe(id);
    flush();

    expect(toast?.dataset.expanded).toBe("false");
    await vi.advanceTimersByTimeAsync(199);
    expect(currentToastTitle()).toBe("Previous state");
    expect(document.querySelector("[data-sileo-description]")?.textContent).toBe(
      "Previous details",
    );

    await vi.advanceTimersByTimeAsync(1);
    expect(currentToastTitle()).toBe("Updated state");
    expect(document.querySelector("[data-sileo-description]")?.textContent).toBe("Updated details");
    expect(toast?.dataset.expanded).toBe("false");

    await vi.advanceTimersByTimeAsync(150);
    expect(toast?.dataset.expanded).toBe("true");
    unmount();
  });

  it("cleans its timer subscription when the Toaster owner is disposed", async () => {
    const unmount = mountToaster();
    sileo.info({ title: "Still here", duration: 1000 });
    flush();
    unmount();

    await vi.advanceTimersByTimeAsync(7000);
    const remount = mountToaster();
    expect(document.querySelector("[data-sileo-toast]")).not.toBeNull();
    remount();
  });

  it("applies Toaster offsets and per-toast defaults", async () => {
    const unmount = mountToaster({
      offset: { bottom: 24, right: 18 },
      options: { duration: null },
    });
    sileo.success({ title: "Inherited defaults" });
    await vi.advanceTimersByTimeAsync(7000);

    const viewport = document.querySelector<HTMLElement>("[data-sileo-viewport]");
    expect(viewport?.style.bottom).toBe("24px");
    expect(viewport?.style.right).toBe("18px");
    expect(document.querySelector("[data-sileo-toast]")).not.toBeNull();
    unmount();
  });

  it("exposes the upstream toast methods and updates promise state", async () => {
    const unmount = mountToaster();
    expect(Object.keys(sileo)).toEqual([
      "show",
      "success",
      "error",
      "warning",
      "info",
      "action",
      "promise",
      "dismiss",
      "clear",
    ]);

    sileo.show({ title: "Show", type: "warning", duration: null });
    flush();
    expect(document.querySelector<HTMLButtonElement>("[data-sileo-toast]")?.dataset.state).toBe(
      "warning",
    );
    sileo.error({ title: "Error", duration: null });
    flush();
    expect(document.querySelector<HTMLButtonElement>("[data-sileo-toast]")?.dataset.state).toBe(
      "error",
    );
    sileo.warning({ title: "Warning", duration: null });
    flush();
    expect(document.querySelector<HTMLButtonElement>("[data-sileo-toast]")?.dataset.state).toBe(
      "warning",
    );
    sileo.info({ title: "Info", duration: null });
    flush();
    expect(document.querySelector<HTMLButtonElement>("[data-sileo-toast]")?.dataset.state).toBe(
      "info",
    );
    sileo.action({ title: "Action", duration: null });
    flush();
    expect(document.querySelector<HTMLButtonElement>("[data-sileo-toast]")?.dataset.state).toBe(
      "action",
    );
    sileo.clear();
    flush();
    expect(document.querySelector("[data-sileo-toast]")).toBeNull();
    const dismissId = sileo.info({ title: "Dismiss", duration: null });
    sileo.dismiss(dismissId);
    flush();
    expect(document.querySelector<HTMLButtonElement>("[data-sileo-toast]")?.dataset.exiting).toBe(
      "true",
    );
    await vi.advanceTimersByTimeAsync(600);
    expect(document.querySelector("[data-sileo-toast]")).toBeNull();

    const result = sileo.promise(Promise.resolve("loaded"), {
      loading: { title: "Loading" },
      success: (value) => ({ title: "Loaded", description: value, duration: null }),
      error: { title: "Failed" },
    });
    await expect(result).resolves.toBe("loaded");
    await Promise.resolve();
    flush();
    expect(document.querySelector<HTMLButtonElement>("[data-sileo-toast]")?.dataset.state).toBe(
      "success",
    );
    expect(document.querySelector("[data-sileo-title]")?.textContent).toBe("Loaded");
    unmount();
  });
});
