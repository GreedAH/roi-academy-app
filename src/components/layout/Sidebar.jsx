import { NavLink } from "react-router-dom";
import {
  BookOpen,
  CalendarCheck2,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  LayoutDashboard,
  UsersRound,
} from "lucide-react";

// Add new navigation items here. Add the corresponding Route in navigationRoutes.jsx.
const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Courses", path: "/courses", icon: BookOpen },
  { label: "Groups", path: "/groups", icon: UsersRound },
  { label: "Applicants", path: "/applicants", icon: ClipboardList },
  { label: "Attendance", path: "/attendance", icon: CalendarCheck2 },
];

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <aside
      className={`flex h-full shrink-0 flex-col overflow-hidden border-r border-line bg-surface transition-[width] duration-200 ease-in-out ${
        collapsed ? "w-18" : "w-56 lg:w-60"
      }`}
      aria-label="Application sidebar"
    >
      <div
        className={`flex min-h-20 items-center gap-3 border-b border-line px-3 ${
          collapsed ? "justify-center" : "justify-start"
        }`}
      >
        <div
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-brand-soft text-sm font-extrabold text-brand-fg"
          aria-label="ROI Academy logo"
        >
          ROI
        </div>
        {!collapsed && (
          <span className="min-w-0 truncate text-lg font-semibold tracking-tight">
            ROI Academy
          </span>
        )}
      </div>

      <div className={`flex py-3 ${collapsed ? "justify-center" : "justify-end px-3"}`}>
        <button
          type="button"
          onClick={onToggle}
          aria-controls="app-sidebar-navigation"
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex size-10 items-center justify-center rounded-lg border border-line text-fg transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {collapsed ? (
            <ChevronsRight aria-hidden="true" size={20} />
          ) : (
            <ChevronsLeft aria-hidden="true" size={20} />
          )}
        </button>
      </div>

      <nav
        id="app-sidebar-navigation"
        aria-label="Main navigation"
        className="flex min-h-0 flex-col gap-1.5 px-3"
      >
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end
            title={label}
            aria-label={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex min-h-11 items-center rounded-xl border border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                collapsed ? "justify-center px-2" : "gap-3 px-3"
              } ${
                isActive
                  ? "border-line bg-brand-soft font-semibold text-brand-fg"
                  : "text-fg hover:bg-surface-2"
              }`
            }
          >
            <Icon size={20} aria-hidden="true" className="shrink-0" />
            {!collapsed && <span className="truncate text-sm">{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
