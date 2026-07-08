import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { Tooltip } from "@heroui/react";
import { cn } from "#/utils/utils";
import { Typography } from "#/ui/typography";
import { I18nKey } from "#/i18n/declaration";
import { SettingsNavItem } from "#/constants/settings-nav";

interface SettingsNavLinkProps {
  item: SettingsNavItem;
  onClick: () => void;
  disabled?: boolean;
  disabledAgentName?: string;
}

export function SettingsNavLink({
  item,
  onClick,
  disabled,
  disabledAgentName,
}: SettingsNavLinkProps) {
  const { t } = useTranslation();
  const { to, icon, text } = item;

  if (disabled) {
    const tooltip = disabledAgentName
      ? t(I18nKey.SETTINGS$AGENT_DISABLED_TOOLTIP, {
          agentName: disabledAgentName,
        })
      : undefined;
    return (
      <Tooltip content={tooltip} placement="right">
        <div
          aria-disabled="true"
          data-testid={`settings-nav-disabled-${to}`}
          className="group flex items-center gap-3 p-1 sm:px-3.5 sm:py-2 rounded opacity-40 cursor-not-allowed"
        >
          <Typography.Text className="flex h-5 w-5 shrink-0 items-center justify-center text-muted-foreground">
            {icon}
          </Typography.Text>
          <div className="min-w-0 flex-1 overflow-hidden">
            <Typography.Text className="block truncate whitespace-nowrap text-muted-foreground">
              {t(text as I18nKey)}
            </Typography.Text>
          </div>
        </div>
      </Tooltip>
    );
  }

  return (
    <NavLink
      end
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          "group flex items-center gap-3 p-1 sm:px-3.5 sm:py-2 rounded transition-all duration-200",
          isActive ? "bg-foreground/10" : "hover:bg-foreground/10",
          isActive ? "[&_*]:text-foreground" : "",
        )
      }
    >
      <Typography.Text className="flex h-5 w-5 shrink-0 items-center justify-center text-muted-foreground group-hover:text-foreground transition-colors duration-200">
        {icon}
      </Typography.Text>
      <div className="min-w-0 flex-1 overflow-hidden">
        <Typography.Text
          className={cn(
            "block truncate whitespace-nowrap text-muted-foreground transition-all duration-300",
            "group-hover:translate-x-1 group-hover:text-foreground",
          )}
        >
          {t(text as I18nKey)}
        </Typography.Text>
      </div>
    </NavLink>
  );
}
