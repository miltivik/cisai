import React from "react";
import { useTranslation } from "react-i18next";
import { useSelectedOrganizationId } from "#/context/use-selected-organization";
import { useSwitchOrganization } from "#/hooks/mutation/use-switch-organization";
import { useOrganizations } from "#/hooks/query/use-organizations";
import { useShouldHideOrgSelector } from "#/hooks/use-should-hide-org-selector";
import { I18nKey } from "#/i18n/declaration";
import { Organization } from "#/types/org";
import {
  NativeActionDropdown,
  type ActionDropdownNode,
} from "#/components/ui/action-dropdown";

export function OrgSelector() {
  const { t } = useTranslation();
  const { organizationId } = useSelectedOrganizationId();
  const { data } = useOrganizations();
  const organizations = data?.organizations;
  const { mutate: switchOrganization } = useSwitchOrganization();
  const shouldHideSelector = useShouldHideOrgSelector();

  const getOrgDisplayName = React.useCallback(
    (org: Organization) =>
      org.is_personal ? t(I18nKey.ORG$PERSONAL_WORKSPACE) : org.name,
    [t],
  );

  const selectedOrg = React.useMemo(() => {
    if (organizationId) {
      return organizations?.find((org) => org.id === organizationId);
    }

    return organizations?.[0];
  }, [organizationId, organizations]);

  const items: ActionDropdownNode[] = React.useMemo(
    () =>
      organizations?.map((org) => ({
        id: org.id,
        name: getOrgDisplayName(org),
      })) ?? [],
    [organizations, getOrgDisplayName],
  );

  const handleValueChange = (id: string) => {
    if (id && id !== organizationId) {
      const org = organizations?.find((o) => o.id === id);
      if (!org) return;
      switchOrganization({
        orgId: org.id,
        orgName: getOrgDisplayName(org),
        isPersonal: org.is_personal ?? false,
      });
    }
  };

  if (shouldHideSelector) {
    return null;
  }

  return (
    <NativeActionDropdown
      items={items}
      value={selectedOrg?.id}
      onValueChange={handleValueChange}
      label={t(I18nKey.ORG$SELECT_ORGANIZATION_PLACEHOLDER)}
      placeholder={t(I18nKey.ORG$SELECT_ORGANIZATION_PLACEHOLDER)}
      testId="org-selector"
      triggerTestId="dropdown-trigger"
      className="max-w-[260px] bg-[#1F1F1F66]"
    />
  );
}
