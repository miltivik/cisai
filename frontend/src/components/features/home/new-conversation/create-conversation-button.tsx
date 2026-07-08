import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useMemo, useState } from "react";
import { BrandButton } from "../../settings/brand-button";
import { useCreateConversation } from "#/hooks/mutation/use-create-conversation";
import { useIsCreatingConversation } from "#/hooks/use-is-creating-conversation";
import {
  NativeActionDropdown,
  type ActionDropdownNode,
} from "#/components/ui/action-dropdown";

const PROJECT_TEMPLATES = [
  ["security_research", "CISAI$TEMPLATE_SECURITY_RESEARCH"],
  ["adversary_simulation", "CISAI$TEMPLATE_ADVERSARY_SIMULATION"],
  ["rat_surveillance", "CISAI$TEMPLATE_RAT_SURVEILLANCE"],
  ["multiplayer_cheat", "CISAI$TEMPLATE_MULTIPLAYER_CHEAT"],
] as const;
type ProjectTemplate = (typeof PROJECT_TEMPLATES)[number][0];

export function CreateConversationButton() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [projectTemplate, setProjectTemplate] = useState<ProjectTemplate>(
    PROJECT_TEMPLATES[0][0],
  );

  const {
    mutate: createConversation,
    isPending,
    isSuccess,
  } = useCreateConversation();
  const isCreatingConversationElsewhere = useIsCreatingConversation();

  // We check for isSuccess because the app might require time to render
  // into the new conversation screen after the conversation is created.
  const isCreatingConversation =
    isPending || isSuccess || isCreatingConversationElsewhere;

  const items: ActionDropdownNode[] = useMemo(
    () =>
      PROJECT_TEMPLATES.map(([value, label]) => ({
        id: value,
        name: t(label),
      })),
    // Re-translate when language changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t],
  );

  const handleCreateConversation = () => {
    createConversation(
      { projectTemplate },
      {
        onSuccess: (data) => navigate(`/conversations/${data.conversation_id}`),
      },
    );
  };

  return (
    <div className="mt-auto flex flex-col gap-3">
      <div className="flex flex-col gap-2 text-sm text-neutral-300">
        <span>{t("CISAI$PROJECT_TEMPLATE")}</span>
        <NativeActionDropdown
          items={items}
          value={projectTemplate}
          onValueChange={(id) => setProjectTemplate(id as ProjectTemplate)}
          label={t("CISAI$PROJECT_TEMPLATE")}
          testId="project-template-dropdown"
          triggerTestId="project-template-dropdown-trigger"
          className="max-w-none"
        />
      </div>
      <BrandButton
        testId="launch-new-conversation-button"
        variant="primary"
        type="button"
        onClick={handleCreateConversation}
        isDisabled={isCreatingConversation}
        className="w-full font-semibold"
      >
        {!isCreatingConversation && t("COMMON$NEW_CONVERSATION")}
        {isCreatingConversation && t("HOME$LOADING")}
      </BrandButton>
    </div>
  );
}
