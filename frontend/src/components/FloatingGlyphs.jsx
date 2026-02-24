import { useEffect, useRef } from "react";

const glyphs = ["言", "كلمة", "λόγος", "शब्द", "Слово", "詞", "말", "mot", "Wort", "語"];

const FloatingGlyphs = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const createGlyph = () => {
      const el = document.createElement("span");
      el.className = "floating-glyph";
      el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      el.style.left = `${Math.random() * 100}%`;
      el.style.fontSize = `${1.2 + Math.random() * 2.5}rem`;
      el.style.animationDuration = `${10 + Math.random() * 15}s`;
      el.style.animationDelay = `${Math.random() * 2}s`;
      container.appendChild(el);

      setTimeout(() => el.remove(), 25000);
    };

    for (let i = 0; i < 8; i++) {
      setTimeout(createGlyph, i * 600);
    }

    const interval = setInterval(createGlyph, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <style>{`
        .floating-glyph {
          position: absolute;
          bottom: -2rem;
          color: hsl(38 55% 50% / 0.15);
          font-family: serif;
          pointer-events: none;
          user-select: none;
          animation: floatUp linear forwards;
        }

        @keyframes floatUp {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          80% {
            opacity: 0.6;
          }
          100% {
            transform: translateY(-110vh) rotate(20deg);
            opacity: 0;
          }
        }
      `}</style>
      <div
        ref={containerRef}
        style={{
          position: "fixed",
          inset: 0,
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 0,
        }}
        aria-hidden="true"
      />
    </>
  );
};

export default FloatingGlyphs;