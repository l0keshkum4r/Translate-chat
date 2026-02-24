// ============================================================
// ColorModePicker.jsx — Reusable color mode toggle
// Used on JoinScreen, ChatScreen, and Index page.
// Applies CSS variables directly to :root so the whole app
// re-themes instantly without any prop drilling.
// ============================================================

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export const COLOR_MODES = [
  {
    id: "dark-gold",
    label: "Gold",
    icon: "✦",
    swatch: "hsl(38 55% 55%)",
    vars: {
      "--background": "hsl(38 10% 6%)",
      "--glyph-color": "hsl(38 55% 50% / 0.15)",
      "--accent-glow": "hsl(38 55% 50% / 0.06)",
      "--border-color": "hsl(38 20% 20%)",
      "--text-primary": "hsl(38 20% 90%)",
      "--text-muted": "hsl(38 15% 50%)",
      "--tag-color": "hsl(170 70% 55%)",
      // Chat UI vars
      "--bg": "#0e0c09",
      "--surface": "#161410",
      "--surface-alt": "#1c1a16",
      "--border": "#2a2620",
      "--text": "#e8e0d0",
      "--accent": "hsl(38 55% 48%)",
      "--accent-hover": "hsl(38 65% 55%)",
      "--accent-light": "hsl(38 55% 50% / 0.12)",
    },
  },
  {
    id: "dark-violet",
    label: "Violet",
    icon: "◈",
    swatch: "hsl(270 55% 60%)",
    vars: {
      "--background": "hsl(260 15% 6%)",
      "--glyph-color": "hsl(270 60% 65% / 0.15)",
      "--accent-glow": "hsl(270 60% 55% / 0.06)",
      "--border-color": "hsl(260 20% 20%)",
      "--text-primary": "hsl(260 20% 92%)",
      "--text-muted": "hsl(260 15% 52%)",
      "--tag-color": "hsl(180 60% 55%)",
      "--bg": "#0b0a10",
      "--surface": "#131120",
      "--surface-alt": "#1a1828",
      "--border": "#252235",
      "--text": "#ddd8f0",
      "--accent": "hsl(265 60% 58%)",
      "--accent-hover": "hsl(265 65% 65%)",
      "--accent-light": "hsl(265 60% 55% / 0.12)",
    },
  },
  {
    id: "dark-emerald",
    label: "Emerald",
    icon: "◆",
    swatch: "hsl(150 55% 45%)",
    vars: {
      "--background": "hsl(150 15% 5%)",
      "--glyph-color": "hsl(150 60% 45% / 0.15)",
      "--accent-glow": "hsl(150 60% 40% / 0.06)",
      "--border-color": "hsl(150 15% 18%)",
      "--text-primary": "hsl(150 15% 90%)",
      "--text-muted": "hsl(150 10% 50%)",
      "--tag-color": "hsl(60 70% 60%)",
      "--bg": "#080e0a",
      "--surface": "#0f1a11",
      "--surface-alt": "#162018",
      "--border": "#1e2e20",
      "--text": "#d0e8d4",
      "--accent": "hsl(148 52% 42%)",
      "--accent-hover": "hsl(148 58% 50%)",
      "--accent-light": "hsl(148 52% 42% / 0.12)",
    },
  },
  {
    id: "light-paper",
    label: "Paper",
    icon: "○",
    swatch: "hsl(38 40% 35%)",
    vars: {
      "--background": "hsl(40 30% 96%)",
      "--glyph-color": "hsl(38 40% 30% / 0.12)",
      "--accent-glow": "hsl(38 55% 50% / 0.08)",
      "--border-color": "hsl(38 20% 82%)",
      "--text-primary": "hsl(38 15% 12%)",
      "--text-muted": "hsl(38 10% 45%)",
      "--tag-color": "hsl(200 60% 40%)",
      "--bg": "#f5f2ed",
      "--surface": "#ffffff",
      "--surface-alt": "#ede9e2",
      "--border": "#d8d2c8",
      "--text": "#1a1714",
      "--accent": "hsl(200 60% 40%)",
      "--accent-hover": "hsl(200 65% 35%)",
      "--accent-light": "hsl(200 60% 40% / 0.1)",
    },
  },
];

export function applyMode(mode) {
  const root = document.documentElement;
  Object.entries(mode.vars).forEach(([k, v]) => root.style.setProperty(k, v));
}

// ── The picker component ───────────────────────────────────
function ColorModePicker({ position = "top-right" }) {
  const [modeIndex, setModeIndex] = useState(0);
  const [showPicker, setShowPicker] = useState(false);

  const current = COLOR_MODES[modeIndex];

  const handleSelect = (idx) => {
    setModeIndex(idx);
    applyMode(COLOR_MODES[idx]);
    setShowPicker(false);
  };

  // Position styles — where to place the button on screen
  const positionStyle = {
    "top-right": { position: "fixed", top: 16, right: 16, zIndex: 1000 },
    "top-left": { position: "fixed", top: 16, left: 16, zIndex: 1000 },
    inline: { position: "relative" },
  }[position] || { position: "fixed", top: 16, right: 16, zIndex: 1000 };

  // Dropdown opens downward for top positions, upward for bottom
  const dropdownStyle = position.startsWith("top")
    ? { top: "calc(100% + 8px)", right: 0 }
    : { bottom: "calc(100% + 8px)", right: 0 };

  return (
    <div style={{ ...positionStyle }}>
      <style>{`
        .cmp-btn {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.38rem 0.8rem;
          border-radius: 0.375rem;
          border: 1px solid var(--border, hsl(38 20% 25%));
          background: var(--surface, hsl(38 10% 10% / 0.8));
          color: var(--text-muted, hsl(38 15% 55%));
          font-family: monospace;
          font-size: 0.72rem;
          letter-spacing: 0.05em;
          cursor: pointer;
          backdrop-filter: blur(8px);
          transition: border-color 0.2s, color 0.2s, background 0.2s;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }
        .cmp-btn:hover {
          border-color: var(--accent, hsl(38 55% 50%));
          color: var(--accent, hsl(38 55% 65%));
        }
        .cmp-dropdown {
          position: absolute;
          background: var(--surface, hsl(38 10% 9%));
          border: 1px solid var(--border, hsl(38 20% 22%));
          border-radius: 0.5rem;
          padding: 0.4rem;
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 130px;
          box-shadow: 0 16px 40px rgba(0,0,0,0.35);
          z-index: 9999;
        }
        .cmp-option {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.45rem 0.7rem;
          border-radius: 0.3rem;
          border: none;
          background: transparent;
          color: var(--text-muted, hsl(38 15% 60%));
          font-family: monospace;
          font-size: 0.75rem;
          cursor: pointer;
          transition: background 0.12s, color 0.12s;
          text-align: left;
          width: 100%;
        }
        .cmp-option:hover     { background: var(--accent-light); color: var(--text); }
        .cmp-option.cmp-active { background: var(--accent-light); color: var(--accent); }
        .cmp-swatch {
          width: 9px; height: 9px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .cmp-check { margin-left: auto; opacity: 0.55; font-size: 0.65rem; }
      `}</style>

      {/* Trigger button */}
      <button className="cmp-btn" onClick={() => setShowPicker((p) => !p)}>
        <span>{current.icon}</span>
        {current.label}
        <span style={{ opacity: 0.45 }}>▾</span>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {showPicker && (
          <motion.div
            className="cmp-dropdown"
            style={dropdownStyle}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.13 }}
          >
            {COLOR_MODES.map((mode, idx) => (
              <button
                key={mode.id}
                className={`cmp-option ${idx === modeIndex ? "cmp-active" : ""}`}
                onClick={() => handleSelect(idx)}
              >
                <span
                  className="cmp-swatch"
                  style={{ background: mode.swatch }}
                />
                {mode.label}
                {idx === modeIndex && <span className="cmp-check">✓</span>}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ColorModePicker;
