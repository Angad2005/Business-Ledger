import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { view } from "@forge/bridge";
import { router } from "./routes";
import "./providers";

export default function App() {
  useEffect(() => {
    // If mounted inside a Jira issue panel, automatically navigate to /issue-panel
    view
      .getContext()
      .then((ctx: unknown) => {
        const ext = (ctx as { extension?: { type?: string; issue?: unknown } })?.extension;
        if (ext?.type === "jira:issuePanel" || ext?.issue) {
          if (!window.location.hash.includes("issue-panel")) {
            router.navigate("/issue-panel");
          }
        }
      })
      .catch(() => {
        // Outside Forge or getContext unavailable; ignore
      });
  }, []);

  return <RouterProvider router={router} />;
}
