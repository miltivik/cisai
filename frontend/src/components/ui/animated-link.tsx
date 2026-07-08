import * as React from "react";
import { useNavigate } from "react-router";

import { cn } from "#/utils/utils";

type AnimatedLinkVariant = "left" | "right" | "center";

const underlineVariants: Record<AnimatedLinkVariant, string> = {
  // underline wipes in from the left edge
  left: "before:origin-right before:scale-x-0 hover:before:origin-left hover:before:scale-x-100",
  // underline wipes in from the right edge
  right:
    "before:origin-left before:scale-x-0 hover:before:origin-right hover:before:scale-x-100",
  // underline grows outward from the center
  center: "before:origin-center before:scale-x-0 hover:before:scale-x-100",
};

export interface AnimatedLinkProps extends React.ComponentPropsWithoutRef<"a"> {
  /** Direction the underline reveals from on hover. */
  variant?: AnimatedLinkVariant;
  /** Show the diagonal arrow that lifts in on hover. */
  showArrow?: boolean;
}

function AnimatedLink({
  variant = "left",
  showArrow = true,
  className,
  children,
  ...props
}: AnimatedLinkProps) {
  return (
    <a
      className={cn(
        "group relative inline-flex w-fit items-center text-foreground",
        "before:pointer-events-none before:absolute before:left-0 before:top-[1.5em] before:h-[0.05em] before:w-full before:bg-current before:content-['']",
        "before:transition-transform before:duration-300 before:ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:before:transition-none",
        underlineVariants[variant],
        className,
      )}
      // eslint-disable-next-line react/jsx-props-no-spreading
      {...props}
    >
      {children}
      {showArrow && (
        <svg
          className="ml-[0.4em] size-[1em] shrink-0"
          fill="none"
          viewBox="0 0 10 10"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="[stroke-dasharray:32] [stroke-dashoffset:32] transition-[stroke-dashoffset] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:[stroke-dashoffset:0] motion-reduce:transition-none"
          />
        </svg>
      )}
    </a>
  );
}

export interface RouterAnimatedLinkProps extends Omit<
  AnimatedLinkProps,
  "href"
> {
  /** Internal route path. Triggers react-router navigation when clicked. */
  to: string;
  /** Optional href fallback (e.g. for cmd/ctrl/middle-click). */
  href?: string;
}

/**
 * Same hover animation as {@link AnimatedLink}, but performs client-side
 * react-router navigation (`react-router`'s `useNavigate`) instead of a full
 * page reload. Native browser shortcuts (cmd/ctrl-click, middle-click,
 * right-click → open in new tab) still work via the underlying `<a>` element.
 */
function RouterAnimatedLink({
  to,
  href,
  variant = "left",
  showArrow = true,
  className,
  children,
  onClick,
  ...props
}: RouterAnimatedLinkProps) {
  const navigate = useNavigate();
  return (
    <AnimatedLink
      href={href ?? to}
      variant={variant}
      showArrow={showArrow}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        navigate(to);
      }}
      // eslint-disable-next-line react/jsx-props-no-spreading
      {...props}
    >
      {children}
    </AnimatedLink>
  );
}

export { AnimatedLink, RouterAnimatedLink };
export default AnimatedLink;
