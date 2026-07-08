import { cn } from "#/utils/utils";

interface InteractiveChipProps {
  onClick: () => void;
  testId?: string;
  className?: string;
}

/**
 * Small clickable chip component for actions like "Add"
 * Uses semantic tokens so the chip follows the active theme.
 */
export function InteractiveChip({
  children,
  onClick,
  testId,
  className,
}: React.PropsWithChildren<InteractiveChipProps>) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={cn(
        "bg-accent px-2 rounded-[100px] text-accent-foreground text-sm text-center font-semibold cursor-pointer",
        "hover:bg-accent/80 transition-colors",
        className,
      )}
    >
      {children}
    </button>
  );
}
