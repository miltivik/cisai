import { cn } from "#/utils/utils";

interface CreditsChipProps {
  testId?: string;
  className?: string;
}

/**
 * Chip component for displaying credits amount
 * Uses brand tokens for visibility in both themes.
 */
export function CreditsChip({
  children,
  testId,
  className,
}: React.PropsWithChildren<CreditsChipProps>) {
  return (
    <div
      data-testid={testId}
      data-openhands-chip
      style={{ minWidth: "100px" }}
      className={cn(
        "bg-primary px-4 rounded-[100px] text-primary-foreground text-lg text-center font-semibold",
        className,
      )}
    >
      {children}
    </div>
  );
}
