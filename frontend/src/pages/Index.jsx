// ============================================================
// Index.jsx — Landing page
// ============================================================

import { motion } from "framer-motion";
import ColorModePicker from "../components/ColorModePicker.jsx";
import FloatingGlyphs from "../components/FloatingGlyphs";
import MouseGlow from "../components/MouseGlow";
import HeroCopy from "../components/HeroCopy";
import ChatMockup from "../components/ChatMockup";
import LanguageMarquee from "../components/LanguageMarquee";

const Index = () => {
  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--background, hsl(38 10% 6%))",
        overflow: "hidden",
      }}
    >
      <style>{`
        .index-nav {
          position: relative;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 2rem 2rem;
          border-bottom: 1px solid hsl(38 20% 20% / 0.5);

        }
        .index-title-wrapper {
          position: absolute;
          left: 50%;
          transform: translateX(-50%);
        }
        .index-title {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-family: "Georgia", serif;
          font-size: 1.75rem;
          font-weight: bold;
          letter-spacing: -0.02em;
          color: var(--text-primary, hsl(38 20% 90%));
          user-select: none;
        }
        .index-title-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: hsl(38 55% 55%);
          box-shadow: 0 0 10px hsl(38 55% 55% / 0.6);
          flex-shrink: 0;
        }
        .index-title-sub {
          font-family: monospace;
          font-size: 0.65rem;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: var(--text-muted, hsl(38 15% 50%));
          margin-left: 0.25rem;
          opacity: 0.7;
        }
      `}</style>

      {/* Noise overlay */}
      <div className="noise-overlay" />

      {/* Mouse glow */}
      <MouseGlow />

      {/* Floating glyphs */}
      <FloatingGlyphs />

      {/* ── Nav bar ── */}
      <nav className="index-nav">
        {/* Centered title */}
        <div className="index-title-wrapper">
          <motion.div
            className="index-title"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            LinguaChat
          </motion.div>
        </div>

        {/* Color mode picker — right side */}
        <ColorModePicker position="top-right" />
      </nav>

      {/* ── Main hero ── */}
      <main
        style={{
          position: "relative",
          zIndex: 10,
          flex: 1,
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "2.5rem 1rem",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "3rem",
              alignItems: "center",
            }}
          >
            <HeroCopy />
            <ChatMockup />
          </div>
        </div>
      </main>

      {/* ── Marquee ── */}
      <div style={{ position: "relative", zIndex: 10 }}>
        <LanguageMarquee />
      </div>
    </div>
  );
};

export default Index;
