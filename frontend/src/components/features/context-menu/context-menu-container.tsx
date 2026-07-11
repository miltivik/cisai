import React from "react";
import { cn } from "#/utils/utils";
import { useClickOutsideElement } from "#/hooks/use-click-outside-element";

interface ContextMenuContainerProps {
  children: React.ReactNode;
  onClose: () => void;
  testId?: string;
  className?: string;
  // Optional ref whose contained elements should NOT be treated as
  // outside the menu when clicked. Useful when the menu's trigger
  // (e.g. the avatar that toggles the menu) lives outside the menu's
  // own DOM but should not dismiss the menu.
  outsideClickIgnoreRef?: React.RefObject<HTMLElement | null>;
}

export function ContextMenuContainer({
  children,
  onClose,
  testId,
  className,
  outsideClickIgnoreRef,
}: ContextMenuContainerProps) {
  const ref = useClickOutsideElement<HTMLDivElement>(onClose, {
    ignoreRef: outsideClickIgnoreRef,
  });

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      data-testid={testId}
      className={cn(
        // Base styling - same for ALL modes (SaaS, OSS, mobile, desktop)
        "absolute rounded-[12px] p-[25px]",
        "bg-popover border border-border",
        "text-popover-foreground overflow-hidden z-[9999]",
        "context-menu-box-shadow",
        // Positioning
        "right-0 md:right-auto md:left-full md:bottom-0",
        "w-fit",
        className,
      )}
    >
      <div className="flex flex-row gap-4 items-stretch">{children}</div>
    </div>
  );
}
