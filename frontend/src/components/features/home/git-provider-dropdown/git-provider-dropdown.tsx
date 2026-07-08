import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Provider } from "#/types/settings";
import { I18nKey } from "#/i18n/declaration";
import { cn } from "#/utils/utils";
import {
  NativeActionDropdown,
  type ActionDropdownNode,
} from "#/components/ui/action-dropdown";

export interface GitProviderDropdownProps {
  providers: Provider[];
  value?: Provider | null;
  placeholder?: string;
  className?: string;
  // eslint-disable-next-line react/no-unused-prop-types
  errorMessage?: string;
  disabled?: boolean;
  isLoading?: boolean;
  onChange?: (provider: Provider | null) => void;
  // eslint-disable-next-line react/no-unused-prop-types
  inputClassName?: string;
  // eslint-disable-next-line react/no-unused-prop-types
  toggleButtonClassName?: string;
  // eslint-disable-next-line react/no-unused-prop-types
  itemClassName?: string;
}

function formatProviderName(provider: Provider): string {
  switch (provider) {
    case "github":
      return "GitHub";
    case "gitlab":
      return "GitLab";
    case "bitbucket":
      return "Bitbucket";
    case "bitbucket_data_center":
      return "Bitbucket Data Center";
    case "azure_devops":
      return "Azure DevOps";
    case "enterprise_sso":
      return "Enterprise SSO";
    default:
      return (
        (provider as string).charAt(0).toUpperCase() +
        (provider as string).slice(1)
      );
  }
}

export function GitProviderDropdown({
  providers,
  value,
  placeholder = "Select Provider",
  className,
  disabled = false,
  isLoading = false,
  onChange,
}: GitProviderDropdownProps) {
  const { t } = useTranslation();
  const items: ActionDropdownNode[] = useMemo(
    () =>
      providers.map((provider) => ({
        id: provider,
        name: formatProviderName(provider),
        detail: undefined,
      })),
    [providers],
  );

  const handleValueChange = (id: string) => {
    const next = (providers.find((p) => p === id) ?? null) as Provider | null;
    onChange?.(next);
  };

  if (isLoading) {
    return (
      <div
        className={cn(
          "w-full px-3 py-2 border border-input-border rounded-sm h-[42px] bg-input text-muted-foreground",
          "flex items-center text-sm",
          className,
        )}
        data-testid="git-provider-dropdown"
        aria-busy
      >
        <span className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full mr-2" />
        {t(I18nKey.HOME$LOADING)}
      </div>
    );
  }

  if (disabled) {
    return (
      <div
        className={cn(
          "w-full px-3 py-2 border border-input-border rounded-sm h-[42px] bg-control-disabled text-muted-foreground",
          "flex items-center text-sm opacity-60 cursor-not-allowed",
          className,
        )}
        data-testid="git-provider-dropdown"
        aria-disabled
      >
        {value ? formatProviderName(value) : placeholder}
      </div>
    );
  }

  return (
    <NativeActionDropdown
      items={items}
      value={value ?? undefined}
      onValueChange={handleValueChange}
      placeholder={placeholder}
      label={placeholder}
      testId="git-provider-dropdown"
      triggerTestId="dropdown-trigger"
      className={cn("max-w-none", className)}
    />
  );
}
