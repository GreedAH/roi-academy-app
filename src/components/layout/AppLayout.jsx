import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import ProfileMenu from "./ProfileMenu";

const SIDEBAR_STORAGE_KEY = "roi-academy-sidebar-collapsed";

function getSavedCollapsedState() {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(getSavedCollapsedState);

  function handleToggle() {
    setCollapsed((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // The toggle still works if the browser blocks localStorage.
      }
      return next;
    });
  }

  return (
    <div className="flex h-dvh min-h-0 overflow-hidden bg-canvas text-fg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-on-brand"
      >
        Skip to main content
      </a>

      <Sidebar collapsed={collapsed} onToggle={handleToggle} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-20 shrink-0 items-center justify-end border-b border-line bg-canvas px-4 sm:px-6">
          <ProfileMenu />
        </header>

        <main
          id="main-content"
          className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8"
        >
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
