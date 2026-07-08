import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import KeyIcon from "#/icons/key.svg?react";
import ServerIcon from "#/icons/server.svg?react";
import CircuitIcon from "#/icons/u-circuit.svg?react";
import CodeTagIcon from "#/icons/code-tag.svg?react";

export type Suggestion = { label: I18nKey | string; value: string };

interface SuggestionItemProps {
  suggestion: Suggestion;
  onClick: (value: string) => void;
}

export function SuggestionItem({ suggestion, onClick }: SuggestionItemProps) {
  const { t } = useTranslation();

  const itemIcon = useMemo(() => {
    switch (suggestion.label) {
      case "INCREASE_TEST_COVERAGE":
        return <KeyIcon width={24} height={24} />;
      case "AUTO_MERGE_PRS":
        return <ServerIcon width={24} height={24} />;
      case "FIX_README":
        return <CircuitIcon width={24} height={24} />;
      case "CLEAN_DEPENDENCIES":
        return <CodeTagIcon width={24} height={24} />;
      default:
        return null;
    }
  }, [suggestion]);

  return (
    <button
      type="button"
      className="list-none border border-border rounded-[15px] hover:bg-accent flex-1 flex items-center justify-center cursor-pointer gap-[10px] h-[55px] px-4"
      onClick={() => onClick(suggestion.value)}
    >
      {itemIcon}
      <span
        data-testid="suggestion"
        className="text-[15px] font-normal leading-5 text-foreground text-center cursor-pointer"
      >
        {t(suggestion.label)}
      </span>
    </button>
  );
}
