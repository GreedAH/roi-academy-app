import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useUser } from "../../context/UserContext";

function getProfile(user) {
  const firstName = (user?.firstName ?? "").trim();
  const lastName = (user?.lastName ?? "").trim();
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || "Account";
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "U";

  return { fullName, initials, email: user?.email || "" };
}

export default function ProfileMenu() {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();
  const { fullName, initials, email } = getProfile(user);

  useEffect(() => {
    if (!isOpen) return undefined;

    function onOutsideClick(event) {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function onEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onOutsideClick);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onOutsideClick);
      document.removeEventListener("keydown", onEscape);
    };
  }, [isOpen]);

  async function handleLogout() {
    setIsOpen(false);
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div ref={containerRef} className="relative max-w-full">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={`Account menu for ${fullName}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls={isOpen ? menuId : undefined}
        className="flex max-w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface font-semibold text-fg"
          aria-hidden="true"
        >
          {initials}
        </span>
        <span className="min-w-0 max-w-44 sm:max-w-60">
          <span className="block truncate text-sm font-semibold text-fg">{fullName}</span>
          <span className="block truncate text-xs text-fg-muted">{email}</span>
        </span>
      </button>

      {isOpen && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account options"
          className="absolute right-0 top-full z-30 mt-2 w-52 rounded-xl border border-line bg-surface p-2 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-fg transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-brand"
          >
            <LogOut size={18} aria-hidden="true" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
