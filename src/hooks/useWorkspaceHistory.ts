import { useEffect, useRef } from "react";

const WORKSPACE_HASH = "#workspace";

export function useWorkspaceHistory(
  projectName: string | undefined,
  clearProject: () => void
) {
  const clearingFromPopState = useRef(false);
  const clearRef = useRef(clearProject);
  clearRef.current = clearProject;

  useEffect(() => {
    if (!projectName) {
      if (window.location.hash === WORKSPACE_HASH) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`
        );
      }
      return;
    }

    const state = window.history.state as { nodelensWorkspace?: boolean } | null;
    if (!state?.nodelensWorkspace && window.location.hash !== WORKSPACE_HASH) {
      window.history.pushState(
        { nodelensWorkspace: true },
        "",
        `${window.location.pathname}${window.location.search}${WORKSPACE_HASH}`
      );
    }

    const onPopState = () => {
      if (window.location.hash !== WORKSPACE_HASH) {
        clearingFromPopState.current = true;
        clearRef.current();
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [projectName]);

  function clearWorkspace() {
    clearRef.current();

    if (clearingFromPopState.current) {
      clearingFromPopState.current = false;
      return;
    }

    const state = window.history.state as { nodelensWorkspace?: boolean } | null;
    if (window.location.hash === WORKSPACE_HASH && state?.nodelensWorkspace) {
      window.history.back();
    }
  }

  return { clearWorkspace };
}