import React from "react";
import ReactDOM from "react-dom";
import { UserAvatar } from "./user-avatar";
import { useMe } from "#/hooks/query/use-me";
import { UserContextMenu } from "../user/user-context-menu";
import { InviteOrganizationMemberModal } from "../org/invite-organization-member-modal";

interface UserActionsProps {
  user?: { avatar_url: string };
  isLoading?: boolean;
}

export function UserActions({ user, isLoading }: UserActionsProps) {
  const { data: me } = useMe();
  const [accountContextMenuIsVisible, setAccountContextMenuIsVisible] =
    React.useState(false);
  // Counter that increments each time the menu hides, used as a React key
  // to force UserContextMenu to remount with fresh state (resets dropdown
  // open/close, search text, and scroll position in the org selector).
  const [menuResetCount, setMenuResetCount] = React.useState(0);
  const [inviteMemberModalIsOpen, setInviteMemberModalIsOpen] =
    React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = React.useState<{
    top: number;
    left: number;
  } | null>(null);

  const closeAccountMenu = React.useCallback(() => {
    setAccountContextMenuIsVisible((visible) => {
      if (visible) {
        setMenuResetCount((c) => c + 1);
      }
      return false;
    });
    setMenuPosition(null);
  }, []);

  const openAccountMenu = () => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      // Anchor the menu's top to the avatar's top, just to the right of the
      // sidebar so it floats over the main content area instead of being
      // clipped by the sidebar's stacking context.
      const top = rect.top - 8;
      const left = rect.right + 8;
      setMenuPosition({ top, left });
    }
    setAccountContextMenuIsVisible(true);
  };

  const toggleAccountMenu = () => {
    if (accountContextMenuIsVisible) {
      closeAccountMenu();
    } else {
      openAccountMenu();
    }
  };

  React.useEffect(() => {
    if (!accountContextMenuIsVisible) {
      return undefined;
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeAccountMenu();
      }
    };
    const handleScroll = () => {
      // Keep the menu anchored to the avatar on scroll.
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        setMenuPosition({ top: rect.top - 8, left: rect.right + 8 });
      }
    };
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [accountContextMenuIsVisible, closeAccountMenu]);

  const openInviteMemberModal = () => {
    setInviteMemberModalIsOpen(true);
  };

  const portalTarget =
    typeof document !== "undefined"
      ? document.getElementById("portal-root") || document.body
      : null;

  return (
    <>
      <div
        ref={containerRef}
        data-testid="user-actions"
        className="relative cursor-pointer"
        onClick={toggleAccountMenu}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleAccountMenu();
          }
        }}
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={accountContextMenuIsVisible}
        aria-label="Open account menu"
      >
        <UserAvatar avatarUrl={user?.avatar_url} isLoading={isLoading} />
      </div>

      {accountContextMenuIsVisible &&
        portalTarget &&
        menuPosition &&
        ReactDOM.createPortal(
          <div
            style={{
              position: "fixed",
              top: menuPosition.top,
              left: menuPosition.left,
              zIndex: 9999,
            }}
          >
            <UserContextMenu
              key={menuResetCount}
              type={me?.role ?? "member"}
              onClose={closeAccountMenu}
              onOpenInviteModal={openInviteMemberModal}
              outsideClickIgnoreRef={containerRef}
            />
          </div>,
          portalTarget,
        )}

      {inviteMemberModalIsOpen &&
        ReactDOM.createPortal(
          <InviteOrganizationMemberModal
            onClose={() => setInviteMemberModalIsOpen(false)}
          />,
          document.getElementById("portal-root") || document.body,
        )}
    </>
  );
}
