import React from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { IoLogOutOutline } from "react-icons/io5";
import { useLogout } from "#/hooks/mutation/use-logout";
import { OrganizationUserRole } from "#/types/org";
import { cn } from "#/utils/utils";
import { OrgSelector } from "../org/org-selector";
import { ContextMenuContainer } from "../context-menu/context-menu-container";
import { ContextMenuListItem } from "../context-menu/context-menu-list-item";
import { useShouldHideOrgSelector } from "#/hooks/use-should-hide-org-selector";
import { useAppMode } from "#/hooks/use-app-mode";
import { I18nKey } from "#/i18n/declaration";
import SettingsGearIcon from "#/icons/settings-gear.svg?react";

const menuItemClassName = cn(
  "flex items-center gap-2 p-2 h-auto hover:bg-white/10 hover:text-white rounded text-xs",
);

interface UserContextMenuProps {
  // eslint-disable-next-line react/no-unused-prop-types
  type?: OrganizationUserRole;
  // eslint-disable-next-line react/no-unused-prop-types
  onOpenInviteModal?: () => void;
  onClose: () => void;
  outsideClickIgnoreRef?: React.RefObject<HTMLElement | null>;
}

export function UserContextMenu({
  onClose,
  outsideClickIgnoreRef,
}: UserContextMenuProps) {
  const { t } = useTranslation();
  const { mutate: logout } = useLogout();
  const shouldHideSelector = useShouldHideOrgSelector();
  const { isSaas } = useAppMode();

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <ContextMenuContainer
      testId="user-context-menu"
      onClose={onClose}
      outsideClickIgnoreRef={outsideClickIgnoreRef}
    >
      <div className="flex flex-col gap-1 w-[220px]">
        {!shouldHideSelector && <OrgSelector />}

        <Link
          to="/settings/user"
          onClick={onClose}
          className={menuItemClassName}
        >
          <SettingsGearIcon className="text-white" width={16} height={16} />
          {t(I18nKey.SETTINGS$NAV_USER)}
        </Link>

        {isSaas && (
          <ContextMenuListItem
            onClick={handleLogout}
            className={menuItemClassName}
          >
            <IoLogOutOutline className="text-white" size={16} />
            {t(I18nKey.ACCOUNT_SETTINGS$LOGOUT)}
          </ContextMenuListItem>
        )}
      </div>
    </ContextMenuContainer>
  );
}
