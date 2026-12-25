import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./routes";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { getForgeContext } from "../services/forge-bridge/bridge";

export default function App() {
  useEffect(() => {
    // If mounted inside a Jira issue panel, automatically navigate to /issue-panel
    getForgeContext()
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

  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}
