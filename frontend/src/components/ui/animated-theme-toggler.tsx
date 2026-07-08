"use client";

import { useEffect, useRef, useId, useCallback } from "react";
import { motion } from "motion/react";
import { setTheme as setThemeOnDom } from "#/utils/theme";
import { useThemeMode } from "#/hooks/use-theme-mode";

/**
 * Animated Theme Toggler — sun↔moon morph.
 *
 * Sun rays shrink and rotate away.
 * Center circle swells into a moon body.
 * A mask carves the crescent. Spring physics throughout.
 * A soft switch-click sounds on toggle.
 *
 * The selection is persisted to localStorage and read back on the next
 * visit by a pre-hydration script in `root.tsx`, so there is no flash of
 * the wrong theme.
 *
 * Multiple instances on the same page stay in sync via the shared
 * `useThemeMode` hook (DOM-level CustomEvent).
 */

export interface AnimatedThemeTogglerProps {
  sound?: boolean;
}

let audioContextRef: AudioContext | null = null;
let audioBufferRef: AudioBuffer | null = null;

function audioCtx() {
  if (!audioContextRef) {
    audioContextRef = new (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    )();
  }
  if (audioContextRef.state === "suspended") audioContextRef.resume();
  return audioContextRef;
}

function ensureBuf(ac: AudioContext): AudioBuffer {
  if (audioBufferRef && audioBufferRef.sampleRate === ac.sampleRate) {
    return audioBufferRef;
  }
  const rate = ac.sampleRate;
  const len = Math.floor(rate * 0.006);
  const buf = ac.createBuffer(1, len, rate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    const t = i / len;
    const sine = Math.sin(2 * Math.PI * 3400 * t);
    const noise = Math.random() * 2 - 1;
    ch[i] = (sine * 0.6 + noise * 0.4) * (1 - t) ** 3;
  }
  audioBufferRef = buf;
  return buf;
}

function tick(last: React.MutableRefObject<number>) {
  const now = performance.now();
  if (now - last.current < 80) return;
  // eslint-disable-next-line no-param-reassign
  last.current = now;
  try {
    const ac = audioCtx();
    const buf = ensureBuf(ac);
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = buf;
    gain.gain.value = 0.08;
    src.connect(gain);
    gain.connect(ac.destination);
    src.start();
  } catch {
    /* silent */
  }
}

export function AnimatedThemeToggler({
  sound = true,
}: AnimatedThemeTogglerProps) {
  const rawId = useId();
  const maskId = `att${rawId.replace(/:/g, "")}`;
  const lastSnd = useRef(0);
  const isFirst = useRef(true);
  const { theme } = useThemeMode();

  useEffect(() => {
    requestAnimationFrame(() => {
      isFirst.current = false;
    });
  }, []);

  const handleClick = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    // setThemeOnDom updates the DOM, persists to storage and notifies every
    // other toggler instance via a CustomEvent; this instance's local state
    // is reconciled through the same event listener in useThemeMode.
    setThemeOnDom(next);
    if (sound) tick(lastSnd);
  }, [theme, sound]);

  const isDark = theme === "dark";
  const spring = isFirst.current
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 30 };

  return (
    <motion.button
      className="att-btn"
      onClick={handleClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.86 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: 6,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--at-ink)",
        borderRadius: 8,
        outline: "none",
        WebkitTapHighlightColor: "transparent",
      }}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      type="button"
    >
      <motion.svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        initial={false}
        animate={{ rotate: isDark ? 270 : 0 }}
        transition={spring}
        style={{ overflow: "visible" }}
      >
        <mask id={maskId}>
          <rect x="0" y="0" width="100%" height="100%" fill="white" />
          <motion.circle
            initial={false}
            animate={{ cx: isDark ? 17 : 33, cy: isDark ? 8 : 0 }}
            transition={spring}
            r="9"
            fill="black"
          />
        </mask>

        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          stroke="none"
          mask={`url(#${maskId})`}
          initial={false}
          animate={{ r: isDark ? 9 : 5 }}
          transition={spring}
        />

        <motion.g
          initial={false}
          animate={{
            opacity: isDark ? 0 : 1,
            scale: isDark ? 0 : 1,
            rotate: isDark ? -30 : 0,
          }}
          transition={spring}
          style={{ transformOrigin: "12px 12px" }}
        >
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="5.64" y1="5.64" x2="4.22" y2="4.22" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          <line x1="5.64" y1="18.36" x2="4.22" y2="19.78" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        </motion.g>
      </motion.svg>
    </motion.button>
  );
}

export default AnimatedThemeToggler;
