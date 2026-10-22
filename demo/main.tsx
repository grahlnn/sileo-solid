import { render } from "@solidjs/web";
import { sileo, Toaster } from "sileo-solid";
import "sileo-solid/styles.css";
import "./demo.css";

function Demo() {
  return (
    <>
      <main>
        <p class="eyebrow">sileo-solid</p>
        <h1>Sileo for Solid</h1>
        <p>Exercise the toast API, persistent actions, and native Solid renderer.</p>
        <div class="actions">
          <button
            onClick={() =>
              sileo.success({ title: "Saved", description: "Your changes are up to date." })
            }
          >
            Success
          </button>
          <button
            onClick={() =>
              sileo.error({ title: "Could not save", description: "Try again in a moment." })
            }
          >
            Error
          </button>
          <button
            onClick={() =>
              sileo.info({
                title: "Update ready",
                description: "Version 1.2.3 has been downloaded",
                duration: null,
                button: { title: "Restart", onClick: () => sileo.dismiss("sileo-default") },
              })
            }
          >
            Persistent update
          </button>
          <button
            onClick={() =>
              sileo.promise(Promise.resolve("A short task finished."), {
                loading: { title: "Working" },
                success: (description) => ({ title: "Finished", description, duration: null }),
                error: { title: "Failed" },
              })
            }
          >
            Promise
          </button>
        </div>
      </main>
      <Toaster position="bottom-right" theme="light" />
    </>
  );
}

render(() => <Demo />, document.getElementById("root")!);
