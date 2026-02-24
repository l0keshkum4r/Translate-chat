import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const MouseGlow = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <motion.div
      style={{
        pointerEvents: "none",
        position: "fixed",
        inset: 0,
        zIndex: 1,
      }}
      animate={{
        background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, hsl(38 55% 50% / 0.06), transparent 60%)`,
      }}
      transition={{ type: "tween", duration: 0.3, ease: "linear" }}
    />
  );
};

export default MouseGlow;