import { motion } from "framer-motion";

const languages = [
  "العربية", "中文", "Español", "हिन्दी", "Français", "한국어",
  "日本語", "Русский", "Português", "Deutsch", "Italiano", "Türkçe",
  "Tiếng Việt", "ภาษาไทย", "Bahasa", "Kiswahili",
];

const LanguageMarquee = () => {
  const items = [...languages, ...languages];

  return (
    <>
      <style>{`
        .marquee-track {
          display: flex;
          white-space: nowrap;
          animation: marquee 30s linear infinite;
        }
        .marquee-wrapper:hover .marquee-track {
          animation-play-state: paused;
        }
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-lang {
          font-family: monospace;
          font-size: 0.875rem;
          color: rgba(160, 140, 110, 0.6);
          padding: 0 1.5rem;
          cursor: default;
          transition: color 0.2s;
        }
        .marquee-lang:hover {
          color: hsl(38 55% 60%);
        }
        .marquee-dot {
          color: hsl(38 55% 50% / 0.4);
          font-size: 0.75rem;
        }
      `}</style>
      <div
        className="marquee-wrapper"
        style={{
          width: "100%",
          overflow: "hidden",
          borderTop: "1px solid hsl(38 20% 20%)",
          padding: "1.5rem 0",
        }}
      >
        <div className="marquee-track">
          {items.map((lang, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center" }}>
              <motion.span
                className="marquee-lang"
                whileHover={{ scale: 1.15, y: -2 }}
                transition={{ type: "spring", stiffness: 400, damping: 15 }}
              >
                {lang}
              </motion.span>
              <span className="marquee-dot">◆</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
};

export default LanguageMarquee;