import { useEffect, useState, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useNavigate } from "react-router-dom";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const AnimatedCounter = ({ value, suffix = "" }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 1800;
          const start = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * value));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.5 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
};

const MagneticButton = ({ children, style, onClick }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20 });
  const springY = useSpring(y, { stiffness: 300, damping: 20 });

  return (
    <motion.button
      style={{ x: springX, y: springY, ...style }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - rect.left - rect.width / 2) * 0.2);
        y.set((e.clientY - rect.top - rect.height / 2) * 0.2);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
};

const HeroCopy = () => {
  const navigate = useNavigate();

  const headlineWords = ["Every", "language", "you"];
  const headlineWords2 = ["we", "understand."];

  return (
    <>
      <style>{`
        .gold-underline {
          position: relative;
        }
        .gold-underline::after {
          content: "";
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, hsl(38 55% 60%), hsl(38 70% 70%));
          border-radius: 2px;
        }
        .stat-card:hover .stat-value { color: hsl(38 70% 65%); }
        .stat-card:hover .stat-label { color: hsl(38 20% 65%); }
      `}</style>

      <motion.div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "1.75rem",
          textAlign: "center",
          alignItems: "center",
        }}
        variants={container}
        initial="hidden"
        animate="show"
      >
        {/* Eyebrow */}
        <motion.div variants={fadeUp}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.75rem",
              fontFamily: "monospace",
              fontSize: "0.75rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "hsl(170 70% 55%)",
            }}
          >
            <motion.span
              style={{
                width: "2rem",
                height: "1px",
                background: "hsl(170 70% 40%)",
                display: "inline-block",
                transformOrigin: "left",
              }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            />
            AI-Powered Translation Chat
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          style={{
            fontFamily: "Georgia, serif",
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            fontWeight: "bold",
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            color: "hsl(38 20% 90%)",
            margin: 0,
          }}
          variants={fadeUp}
        >
          {headlineWords.map((word, i) => (
            <motion.span
              key={i}
              style={{ display: "inline-block", marginRight: "0.3em" }}
              initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
            >
              {word}
            </motion.span>
          ))}
          <motion.em
            className="gold-underline"
            style={{
              display: "inline-block",
              marginRight: "0.3em",
              fontStyle: "italic",
              fontWeight: "bold",
              color: "hsl(38 70% 65%)",
            }}
            initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.5, delay: 0.7 }}
          >
            speak
          </motion.em>
          <motion.span
            style={{ display: "inline-block", marginRight: "0.3em" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            ,
          </motion.span>
          <br />
          {headlineWords2.map((word, i) => (
            <motion.span
              key={i}
              style={{ display: "inline-block", marginRight: "0.3em" }}
              initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.5, delay: 0.9 + i * 0.1 }}
            >
              {word}
            </motion.span>
          ))}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          style={{
            maxWidth: "32rem",
            fontFamily: "monospace",
            fontSize: "0.875rem",
            lineHeight: 1.7,
            color: "hsl(38 15% 50%)",
            margin: 0,
          }}
          variants={fadeUp}
        >
          Real-time AI conversation across 120+ languages — preserving tone,
          idiom, and cultural nuance so nothing gets lost in translation.
        </motion.p>

        {/* CTAs */}
        <motion.div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "1rem",
          }}
          variants={fadeUp}
        >
          {/* ✅ Fixed: navigate to /join on click */}
          <MagneticButton
            onClick={() => navigate("/join")}
            style={{
              padding: "0.75rem 1.75rem",
              borderRadius: "0.375rem",
              background: "hsl(38 55% 50%)",
              color: "hsl(38 10% 5%)",
              fontFamily: "monospace",
              fontSize: "0.875rem",
              fontWeight: 600,
              letterSpacing: "0.05em",
              border: "none",
              cursor: "pointer",
            }}
          >
            Start Chatting Free
          </MagneticButton>

          <MagneticButton
            style={{
              padding: "0.75rem 1.75rem",
              borderRadius: "0.375rem",
              border: "1px solid hsl(38 20% 35%)",
              color: "hsl(38 20% 80%)",
              fontFamily: "monospace",
              fontSize: "0.875rem",
              fontWeight: 500,
              letterSpacing: "0.05em",
              background: "transparent",
              cursor: "pointer",
            }}
          >
            See how it works →
          </MagneticButton>
        </motion.div>

        {/* Stats */}
        <motion.div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "2rem",
            paddingTop: "1rem",
          }}
          variants={fadeUp}
        >
          {/* {[{ value: 120, suffix: "+", label: "Languages" }].map((stat) => (
            <motion.div
              key={stat.label}
              className="stat-card"
              style={{
                display: "flex",
                flexDirection: "column",
                cursor: "default",
              }}
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <span
                className="stat-value"
                style={{
                  fontFamily: "Georgia, serif",
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: "hsl(38 55% 60%)",
                  transition: "color 0.2s",
                }}
              >
                {stat.isDecimal ? (
                  stat.value + stat.suffix
                ) : (
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                )}
              </span>
              <span
                className="stat-label"
                style={{
                  fontFamily: "monospace",
                  fontSize: "0.75rem",
                  color: "hsl(38 15% 50%)",
                  letterSpacing: "0.05em",
                  transition: "color 0.2s",
                }}
              >
                {stat.label}
              </span>
            </motion.div>
          ))} */}
        </motion.div>
      </motion.div>
    </>
  );
};

export default HeroCopy;
