import React from "react";

interface UseClickOutsideElementOptions {
  // Optional ref whose contained elements should be considered "inside"
  // and not trigger the outside-click callback.
  ignoreRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Hook to call a callback function when an element is clicked outside
 * @param callback The callback function to call when the element is clicked outside
 * @param options Optional configuration
 * @param options.ignoreRef Ref to an additional element; clicks within it are
 *   also considered "inside" and will not trigger the callback. Useful when a
 *   toggle trigger (e.g. the avatar) lives outside the watched element but
 *   should not dismiss it.
 */
export const useClickOutsideElement = <T extends HTMLElement>(
  callback: () => void,
  options: UseClickOutsideElementOptions = {},
) => {
  const ref = React.useRef<T>(null);
  const { ignoreRef } = options;

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (ref.current?.contains(target)) {
        return;
      }
      if (ignoreRef?.current?.contains(target)) {
        return;
      }
      callback();
    };

    document.addEventListener("click", handleClickOutside);

    return () => document.removeEventListener("click", handleClickOutside);
  }, [callback, ignoreRef]);

  return ref;
};
