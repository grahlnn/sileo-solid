import {
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  untrack,
  Show,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  BLUR_RATIO,
  DEFAULT_ROUNDNESS,
  DEFAULT_TOAST_DURATION,
  HEADER_EXIT_MS,
  HEIGHT,
  MIN_EXPAND_RATIO,
  PILL_PADDING,
  SWAP_COLLAPSE_MS,
  THEME_FILLS,
  WIDTH,
} from "./constants";
import { ArrowRight, Check, CircleAlert, LifeBuoy, LoaderCircle, X } from "./icons";
import {
  clearSileoToasts,
  createSileoToast,
  dismissSileoToast,
  readSileoToasts,
  registerToaster,
  subscribeSileoToasts,
  updateSileoToast,
  type SileoItem,
} from "./store";
import {
  SILEO_POSITIONS,
  type SileoOptions,
  type SileoPosition,
  type SileoPromiseOptions,
  type SileoState,
  type SileoToasterProps,
} from "./types";

const pillAlign = (position: SileoPosition) =>
  position.endsWith("right") ? "right" : position.endsWith("center") ? "center" : "left";
const expandDirection = (position: SileoPosition) =>
  position.startsWith("top") ? "bottom" : "top";

function stateIcon(state: SileoState): JSX.Element {
  switch (state) {
    case "success":
      return <Check />;
    case "loading":
      return <LoaderCircle data-sileo-icon="spin" />;
    case "error":
      return <X />;
    case "warning":
      return <CircleAlert />;
    case "info":
      return <LifeBuoy />;
    case "action":
      return <ArrowRight />;
  }
}

interface HeaderView {
  key: string;
  instanceId: string;
  title?: string;
  state: SileoState;
  icon?: JSX.Element | string | null;
  styles?: SileoItem["styles"];
}

function headerView(item: SileoItem): HeaderView {
  const state = item.state ?? "success";
  const title = item.title ?? state;
  return {
    key: `${state}-${title}`,
    instanceId: item.instanceId,
    title,
    state,
    icon: item.icon,
    styles: item.styles,
  };
}

interface ToastViewProps {
  item: Accessor<SileoItem>;
  activeId: Accessor<string | undefined>;
  fill: Accessor<string | undefined>;
  onHoverStart: (id: string) => void;
  onHoverEnd: () => void;
}

function ToastView(props: ToastViewProps) {
  const [ready, setReady] = createSignal(false);
  const [expanded, setExpanded] = createSignal(false);
  const [pillWidth, setPillWidth] = createSignal(HEIGHT);
  const [contentHeight, setContentHeight] = createSignal(0);
  const latestItem = () => props.item();
  const [displayItem, setDisplayItem] = createSignal(untrack(latestItem));
  const [swapping, setSwapping] = createSignal(false);
  const [headers, setHeaders] = createSignal<{
    current: HeaderView;
    previous?: HeaderView;
  }>({ current: headerView(untrack(latestItem)) });
  let headerRef!: HTMLDivElement;
  let contentRef!: HTMLDivElement;
  let resizeObserver: ResizeObserver | undefined;
  let contentObserver: ResizeObserver | undefined;
  let headerExitTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  let expandTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  let collapseTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  let swapTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  let pendingView: SileoItem | undefined;
  let observedInstanceId = untrack(latestItem).instanceId;
  let pointerStartY: number | undefined;

  const item = displayItem;
  const state = () => item().state ?? "success";
  const hasDetails = () => Boolean(item().description) || Boolean(item().button);
  const canExpand = () =>
    state() !== "loading" &&
    !latestItem().exiting &&
    (props.activeId() === undefined || props.activeId() === item().id);
  const open = () => hasDetails() && expanded() && canExpand();
  const expandEdge = () => expandDirection(item().position ?? "top-right");
  const roundness = () => Math.max(0, item().roundness ?? DEFAULT_ROUNDNESS);
  const blur = () => roundness() * BLUR_RATIO;
  const minExpandedHeight = HEIGHT * MIN_EXPAND_RATIO;
  const expandedHeight = () =>
    hasDetails() ? Math.max(minExpandedHeight, HEIGHT + contentHeight()) : minExpandedHeight;
  const expandedContentHeight = () => Math.max(0, expandedHeight() - HEIGHT);
  const [lastExpandedHeight, setLastExpandedHeight] = createSignal(minExpandedHeight);
  createEffect(
    () => (open() ? expandedHeight() : undefined),
    (height) => {
      if (height !== undefined) setLastExpandedHeight(height);
    },
  );
  const svgHeight = () =>
    hasDetails()
      ? Math.max(open() ? expandedHeight() : lastExpandedHeight(), minExpandedHeight)
      : HEIGHT;
  const pillHeight = () => (open() ? HEIGHT + blur() * 3 : HEIGHT);
  const pillX = () => {
    const position = pillAlign(item().position ?? "top-right");
    const width = Math.max(HEIGHT, pillWidth());
    return position === "right" ? WIDTH - width : position === "center" ? (WIDTH - width) / 2 : 0;
  };
  const safeFilterId = () => `sileo-gooey-${item().id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  const rootStyle = () =>
    `--_h:${open() ? expandedHeight() : HEIGHT}px;` +
    `--_pw:${Math.max(HEIGHT, pillWidth())}px;` +
    `--_px:${pillX()}px;` +
    `--_pill_h:${pillHeight()}px;` +
    `--_body_h:${open() ? expandedContentHeight() : 0}px;` +
    `--_ht:translateY(${open() ? (expandEdge() === "bottom" ? 3 : -3) : 0}px) scale(${open() ? 0.9 : 1});` +
    `--_co:${open() ? 1 : 0};`;

  const measureHeader = () => {
    if (!headerRef) return;
    const inner = headerRef.querySelector<HTMLElement>('[data-layer="current"]');
    if (!inner) return;
    const computed = getComputedStyle(headerRef);
    const horizontalPadding =
      Number.parseFloat(computed.paddingLeft) + Number.parseFloat(computed.paddingRight);
    setPillWidth(inner.scrollWidth + horizontalPadding + PILL_PADDING);
  };

  const clearSwapTimer = () => {
    if (swapTimer !== undefined) globalThis.clearTimeout(swapTimer);
    swapTimer = undefined;
  };

  createEffect(latestItem, (next) => {
    if (next.exiting) {
      clearSwapTimer();
      pendingView = undefined;
      setSwapping(false);
      setExpanded(false);
      return;
    }
    if (next.instanceId === observedInstanceId) return;
    observedInstanceId = next.instanceId;
    clearSwapTimer();
    if (untrack(open)) {
      pendingView = next;
      setSwapping(true);
      setExpanded(false);
      swapTimer = globalThis.setTimeout(() => {
        swapTimer = undefined;
        const latest = latestItem();
        const pending = pendingView;
        pendingView = undefined;
        if (!pending || latest.exiting) {
          setSwapping(false);
          return;
        }
        setDisplayItem(latest);
        setSwapping(false);
      }, SWAP_COLLAPSE_MS);
      return;
    }
    pendingView = undefined;
    setSwapping(false);
    setDisplayItem(next);
  });

  createEffect(
    () => headerView(item()),
    (next) => {
      const current = untrack(headers).current;
      if (current.key === next.key) {
        if (current.instanceId !== next.instanceId) {
          setHeaders((previous) => ({ ...previous, current: next }));
        }
        return;
      }
      if (headerExitTimer !== undefined) globalThis.clearTimeout(headerExitTimer);
      setHeaders({ current: next, previous: current });
      headerExitTimer = globalThis.setTimeout(() => {
        headerExitTimer = undefined;
        setHeaders((previous) => ({ ...previous, previous: undefined }));
      }, HEADER_EXIT_MS);
    },
  );

  createEffect(
    () => [item().instanceId, item().title, item().state],
    () => {
      queueMicrotask(measureHeader);
    },
  );

  createEffect(hasDetails, (showDetails) => {
    const content = contentRef;
    contentObserver?.disconnect();
    contentObserver = undefined;
    if (!showDetails || !content) {
      setContentHeight(0);
      return;
    }
    let measureFrame: number | undefined;
    const measure = () => setContentHeight(content.scrollHeight);
    const scheduleMeasure = () => {
      if (measureFrame !== undefined) return;
      measureFrame = requestAnimationFrame(() => {
        measureFrame = undefined;
        measure();
      });
    };
    measure();
    contentObserver = new ResizeObserver(scheduleMeasure);
    contentObserver.observe(content);
    return () => {
      if (measureFrame !== undefined) cancelAnimationFrame(measureFrame);
      contentObserver?.disconnect();
    };
  });

  createEffect(
    () => ({
      toast: latestItem(),
      waitingForSwap: swapping(),
      allowed: canExpand(),
      details: hasDetails(),
    }),
    ({ toast, waitingForSwap, allowed, details }) => {
      if (expandTimer !== undefined) globalThis.clearTimeout(expandTimer);
      if (collapseTimer !== undefined) globalThis.clearTimeout(collapseTimer);
      expandTimer = undefined;
      collapseTimer = undefined;
      if (waitingForSwap || !details || toast.exiting || !allowed) {
        setExpanded(false);
        return;
      }
      if (toast.autoExpandDelayMs == null && toast.autoCollapseDelayMs == null) {
        return;
      }
      const expandDelay = toast.autoExpandDelayMs ?? 0;
      const collapseDelay = toast.autoCollapseDelayMs ?? 0;
      if (expandDelay > 0) {
        expandTimer = globalThis.setTimeout(() => setExpanded(true), expandDelay);
      } else {
        setExpanded(true);
      }
      if (collapseDelay > 0) {
        collapseTimer = globalThis.setTimeout(() => setExpanded(false), collapseDelay);
      }
      return () => {
        if (expandTimer !== undefined) globalThis.clearTimeout(expandTimer);
        if (collapseTimer !== undefined) globalThis.clearTimeout(collapseTimer);
      };
    },
  );

  onSettled(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    let headerFrame: number | undefined;
    const scheduleHeader = () => {
      if (headerFrame !== undefined) return;
      headerFrame = requestAnimationFrame(() => {
        headerFrame = undefined;
        measureHeader();
      });
    };
    measureHeader();
    if (headerRef) {
      resizeObserver = new ResizeObserver(scheduleHeader);
      resizeObserver.observe(headerRef);
    }
    return () => {
      cancelAnimationFrame(frame);
      if (headerFrame !== undefined) cancelAnimationFrame(headerFrame);
      resizeObserver?.disconnect();
      contentObserver?.disconnect();
      if (headerExitTimer !== undefined) globalThis.clearTimeout(headerExitTimer);
      if (expandTimer !== undefined) globalThis.clearTimeout(expandTimer);
      if (collapseTimer !== undefined) globalThis.clearTimeout(collapseTimer);
      clearSwapTimer();
      pendingView = undefined;
    };
  });

  const handlePointerDown = (event: PointerEvent & { currentTarget: HTMLButtonElement }) => {
    if (latestItem().exiting || !event.isPrimary) return;
    if (event.target instanceof Element && event.target.closest("[data-sileo-button]")) return;
    pointerStartY = event.clientY;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const handlePointerMove = (event: PointerEvent & { currentTarget: HTMLButtonElement }) => {
    if (pointerStartY === undefined) return;
    const delta = event.clientY - pointerStartY;
    const clamped = Math.sign(delta) * Math.min(Math.abs(delta), 20);
    event.currentTarget.style.transform = `translateY(${clamped}px)`;
  };
  const finishPointer = (
    event: PointerEvent & { currentTarget: HTMLButtonElement },
    shouldDismiss: boolean,
  ) => {
    if (pointerStartY === undefined) return;
    const delta = event.clientY - pointerStartY;
    pointerStartY = undefined;
    event.currentTarget.style.removeProperty("transform");
    if (shouldDismiss && Math.abs(delta) > 30) dismissSileoToast(item().id);
  };

  return (
    <button
      type="button"
      data-sileo-toast
      data-ready={String(ready())}
      data-expanded={String(open())}
      data-exiting={String(Boolean(latestItem().exiting))}
      data-edge={expandEdge()}
      data-position={pillAlign(item().position ?? "top-right")}
      data-state={state()}
      style={rootStyle()}
      onMouseEnter={() => {
        props.onHoverStart(item().id);
        if (hasDetails() && canExpand()) setExpanded(true);
      }}
      onMouseLeave={() => {
        props.onHoverEnd();
        setExpanded(false);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishPointer(event, true)}
      onPointerCancel={(event) => finishPointer(event, false)}
    >
      <div data-sileo-canvas data-edge={expandEdge()} style={`filter:url(#${safeFilterId()})`}>
        <svg
          data-sileo-svg
          width={WIDTH}
          height={svgHeight()}
          viewBox={`0 0 ${WIDTH} ${svgHeight()}`}
          aria-hidden="true"
        >
          <defs>
            <filter
              id={safeFilterId()}
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
              color-interpolation-filters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation={blur()} result="blur" />
              <feColorMatrix
                in="blur"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
          <rect
            data-sileo-pill
            x={pillX()}
            y="0"
            width={Math.max(HEIGHT, pillWidth())}
            height={pillHeight()}
            rx={roundness()}
            ry={roundness()}
            fill={props.fill() ?? "#FFFFFF"}
          />
          <rect
            data-sileo-body
            x="0"
            y={HEIGHT}
            width={WIDTH}
            height={open() ? expandedContentHeight() : 0}
            rx={roundness()}
            ry={roundness()}
            fill={props.fill() ?? "#FFFFFF"}
          />
        </svg>
      </div>

      <div
        ref={(element) => {
          headerRef = element;
        }}
        data-sileo-header
        data-edge={expandEdge()}
      >
        <div data-sileo-header-stack>
          <div data-sileo-header-inner data-layer="current">
            <div
              data-sileo-badge
              data-state={headers().current.state}
              class={headers().current.styles?.badge}
            >
              {headers().current.icon ?? stateIcon(headers().current.state)}
            </div>
            <span
              data-sileo-title
              data-state={headers().current.state}
              class={headers().current.styles?.title}
            >
              {headers().current.title}
            </span>
          </div>
          <Show when={headers().previous}>
            {(previous) => (
              <div data-sileo-header-inner data-layer="prev" data-exiting="true">
                <div
                  data-sileo-badge
                  data-state={previous().state}
                  class={previous().styles?.badge}
                >
                  {previous().icon ?? stateIcon(previous().state)}
                </div>
                <span
                  data-sileo-title
                  data-state={previous().state}
                  class={previous().styles?.title}
                >
                  {previous().title}
                </span>
              </div>
            )}
          </Show>
        </div>
      </div>

      <Show when={hasDetails()}>
        <div data-sileo-content data-edge={expandEdge()} data-visible={String(open())}>
          <div
            ref={(element) => {
              contentRef = element;
            }}
            data-sileo-description
            class={item().styles?.description}
          >
            {item().description}
            <Show when={item().button}>
              {(button) => (
                <a
                  href="#"
                  data-sileo-button
                  data-state={state()}
                  class={item().styles?.button}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    button().onClick();
                  }}
                >
                  {button().title}
                </a>
              )}
            </Show>
          </div>
        </div>
      </Show>
    </button>
  );
}

function getViewportStyle(position: SileoPosition, offset: SileoToasterProps["offset"]) {
  if (offset === undefined) return undefined;
  const values =
    typeof offset === "object"
      ? offset
      : { top: offset, right: offset, bottom: offset, left: offset };
  const asCssValue = (value: number | string) => (typeof value === "number" ? `${value}px` : value);
  const declarations: string[] = [];
  if (position.startsWith("top") && values.top !== undefined)
    declarations.push(`top:${asCssValue(values.top)}`);
  if (position.startsWith("bottom") && values.bottom !== undefined)
    declarations.push(`bottom:${asCssValue(values.bottom)}`);
  if (position.endsWith("left") && values.left !== undefined)
    declarations.push(`left:${asCssValue(values.left)}`);
  if (position.endsWith("right") && values.right !== undefined)
    declarations.push(`right:${asCssValue(values.right)}`);
  return declarations.join(";");
}

export function Toaster(props: SileoToasterProps) {
  const [items, setItems] = createSignal(readSileoToasts());
  const [activeId, setActiveId] = createSignal<string>();
  const [resolvedTheme, setResolvedTheme] = createSignal<"light" | "dark">("light");
  let hovering = false;
  const timerMap = new Map<string, ReturnType<typeof globalThis.setTimeout>>();
  const position = () => props.position ?? "top-right";

  const clearAllTimers = () => {
    for (const timer of timerMap.values()) globalThis.clearTimeout(timer);
    timerMap.clear();
  };
  const schedule = (toasts: SileoItem[]) => {
    if (hovering) return;
    for (const toast of toasts) {
      if (toast.exiting || toast.duration === null) continue;
      const key = `${toast.id}:${toast.instanceId}`;
      if (timerMap.has(key)) continue;
      const duration = toast.duration ?? DEFAULT_TOAST_DURATION;
      if (duration <= 0) continue;
      timerMap.set(
        key,
        globalThis.setTimeout(() => dismissSileoToast(toast.id), duration),
      );
    }
  };

  createEffect(items, (current) => {
    const latest = [...current].reverse().find((toast) => !toast.exiting)?.id;
    setActiveId(latest);
    const keys = new Set(current.map((toast) => `${toast.id}:${toast.instanceId}`));
    for (const [key, timer] of timerMap) {
      if (!keys.has(key)) {
        globalThis.clearTimeout(timer);
        timerMap.delete(key);
      }
    }
    schedule(current);
  });

  createEffect(
    () => props.theme,
    (theme) => {
      if (theme === "light" || theme === "dark") {
        setResolvedTheme(theme);
        return;
      }
      if (typeof window === "undefined" || !window.matchMedia) {
        setResolvedTheme("light");
        return;
      }
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const update = (matches: boolean) => setResolvedTheme(matches ? "dark" : "light");
      const handler = (event: MediaQueryListEvent) => update(event.matches);
      update(media.matches);
      if (media.addEventListener) media.addEventListener("change", handler);
      else media.addListener?.(handler);
      return () => {
        if (media.removeEventListener) media.removeEventListener("change", handler);
        else media.removeListener?.(handler);
      };
    },
  );

  createEffect(
    () => true,
    () => {
      const unsubscribe = subscribeSileoToasts(setItems);
      const unregister = registerToaster(() => ({ position: position(), options: props.options }));
      return () => {
        unsubscribe();
        unregister();
        clearAllTimers();
      };
    },
  );

  const activePositions = createMemo(() =>
    SILEO_POSITIONS.filter((candidate) =>
      items().some((toast) => (toast.position ?? position()) === candidate),
    ),
  );
  const idsAt = (candidate: SileoPosition) =>
    items()
      .filter((toast) => (toast.position ?? position()) === candidate)
      .map((toast) => toast.id);
  const itemAt = (id: string) => () => items().find((toast) => toast.id === id)!;
  const fillFor = (toast: SileoItem) =>
    toast.fill ?? (props.theme ? THEME_FILLS[resolvedTheme()] : undefined);
  const handleHoverStart = (id: string) => {
    setActiveId(id);
    if (!hovering) {
      hovering = true;
      clearAllTimers();
    }
  };
  const handleHoverEnd = () => {
    hovering = false;
    setActiveId([...items()].reverse().find((toast) => !toast.exiting)?.id);
    schedule(items());
  };

  return (
    <>
      {props.children}
      <For each={activePositions()}>
        {(activePosition) => (
          <section
            data-sileo-viewport
            data-position={activePosition}
            data-theme={props.theme ? resolvedTheme() : undefined}
            aria-live="polite"
            style={getViewportStyle(activePosition, props.offset)}
          >
            <For each={idsAt(activePosition)}>
              {(id) => (
                <ToastView
                  item={itemAt(id)}
                  activeId={activeId}
                  fill={() => fillFor(itemAt(id)())}
                  onHoverStart={handleHoverStart}
                  onHoverEnd={handleHoverEnd}
                />
              )}
            </For>
          </section>
        )}
      </For>
    </>
  );
}

export const sileo = {
  show: (options: SileoOptions) => createSileoToast({ ...options, state: options.type }).id,
  success: (options: SileoOptions) => createSileoToast({ ...options, state: "success" }).id,
  error: (options: SileoOptions) => createSileoToast({ ...options, state: "error" }).id,
  warning: (options: SileoOptions) => createSileoToast({ ...options, state: "warning" }).id,
  info: (options: SileoOptions) => createSileoToast({ ...options, state: "info" }).id,
  action: (options: SileoOptions) => createSileoToast({ ...options, state: "action" }).id,
  promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    options: SileoPromiseOptions<T>,
  ): Promise<T> {
    const { id } = createSileoToast({
      ...options.loading,
      state: "loading",
      duration: null,
      position: options.position,
    });
    const result = typeof promise === "function" ? promise() : promise;
    result
      .then((data) => {
        const next = options.action
          ? typeof options.action === "function"
            ? options.action(data)
            : options.action
          : typeof options.success === "function"
            ? options.success(data)
            : options.success;
        updateSileoToast(id, { ...next, state: options.action ? "action" : "success", id });
      })
      .catch((error: unknown) => {
        const next = typeof options.error === "function" ? options.error(error) : options.error;
        updateSileoToast(id, { ...next, state: "error", id });
      });
    return result;
  },
  dismiss: dismissSileoToast,
  clear: clearSileoToasts,
};

export type { SileoPromiseOptions, SileoToasterProps } from "./types";
