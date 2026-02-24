import { Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const initialMessages = [
  {
    type: "user",
    text: "I'd like to book a table for two at 7pm tonight, somewhere with a garden view.",
  },
  {
    type: "ai",
    text: "今晩7時に2名様でご予約をお取りしましょう。庭が見えるお席をご希望ですね。",
  },
];

const typedMessage =
  "I've found 3 restaurants with garden seating available tonight. Shall I book the top-rated one?";

const bubbleVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: 0.6 + i * 0.6, duration: 0.5, ease: "easeOut" },
  }),
};

const ChatMockup = () => {
  const [typedText, setTypedText] = useState("");
  const [showTyping, setShowTyping] = useState(true);
  const [startTyping, setStartTyping] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStartTyping(true), 2200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!startTyping) return;
    setShowTyping(true);

    const typeDelay = setTimeout(() => {
      setShowTyping(false);
      let i = 0;
      const interval = setInterval(() => {
        setTypedText(typedMessage.slice(0, i + 1));
        i++;
        if (i >= typedMessage.length) clearInterval(interval);
      }, 28);
      return () => clearInterval(interval);
    }, 1200);

    return () => clearTimeout(typeDelay);
  }, [startTyping]);

  return (
    <>
      <style>{`
        .chat-wrapper {
          position: relative;
        }
        .chat-wrapper::before,
        .chat-wrapper::after {
          content: "";
          position: absolute;
          width: 12px;
          height: 12px;
          border-color: hsl(38 55% 50% / 0.4);
          border-style: solid;
        }
        .chat-wrapper::before {
          top: -4px;
          left: -4px;
          border-width: 2px 0 0 2px;
        }
        .chat-wrapper::after {
          bottom: -4px;
          right: -4px;
          border-width: 0 2px 2px 0;
        }

        .typing-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: hsl(170 70% 50%);
          animation: typingBounce 1.2s ease-in-out infinite;
        }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.6; }
          30% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>

      <motion.div
        style={{ display: "flex", justifyContent: "center", alignItems: "center" }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
      >
        <motion.div
          className="chat-wrapper"
          style={{
            width: "100%",
            maxWidth: "420px",
            background: "hsl(38 10% 8% / 0.6)",
            backdropFilter: "blur(20px)",
            border: "1px solid hsl(38 20% 20%)",
            borderRadius: "0.75rem",
            overflow: "hidden",
            boxShadow: "0 25px 50px hsl(38 55% 50% / 0.05)",
          }}
          whileHover={{ borderColor: "hsl(38 55% 50% / 0.3)" }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "1rem 1.25rem",
            borderBottom: "1px solid hsl(38 20% 20%)",
          }}>
            <span style={{ fontFamily: "monospace", fontSize: "0.75rem", color: "hsl(38 20% 50%)", letterSpacing: "0.05em" }}>
              LinguaAI Chat
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <motion.span
                style={{
                  padding: "0.25rem 0.625rem",
                  borderRadius: "9999px",
                  background: "hsl(38 10% 15%)",
                  fontSize: "0.75rem",
                  fontFamily: "monospace",
                  color: "hsl(38 20% 70%)",
                  cursor: "pointer",
                }}
                whileHover={{ background: "hsl(38 55% 50% / 0.2)" }}
                whileTap={{ scale: 0.95 }}
              >
                English
              </motion.span>
              <motion.span
                style={{ color: "hsl(38 55% 60%)", fontFamily: "monospace", fontSize: "0.75rem" }}
                animate={{ rotate: [0, 180, 360] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 4 }}
              >
                ⇄
              </motion.span>
              <motion.span
                style={{
                  padding: "0.25rem 0.625rem",
                  borderRadius: "9999px",
                  background: "hsl(38 10% 15%)",
                  fontSize: "0.75rem",
                  fontFamily: "monospace",
                  color: "hsl(38 20% 70%)",
                  cursor: "pointer",
                }}
                whileHover={{ background: "hsl(170 70% 32% / 0.2)" }}
                whileTap={{ scale: 0.95 }}
              >
                Japanese
              </motion.span>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            padding: "1.25rem",
            minHeight: "280px",
          }}>
            {initialMessages.map((msg, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={bubbleVariants}
                initial="hidden"
                animate="visible"
                whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                style={{
                  maxWidth: "85%",
                  padding: "0.75rem 1rem",
                  borderRadius: "1rem",
                  fontFamily: "monospace",
                  fontSize: "0.75rem",
                  lineHeight: "1.6",
                  cursor: "default",
                  alignSelf: msg.type === "user" ? "flex-end" : "flex-start",
                  background: msg.type === "user"
                    ? "hsl(38 55% 50% / 0.15)"
                    : "hsl(170 70% 32% / 0.15)",
                  color: "hsl(38 20% 85%)",
                  border: msg.type === "user"
                    ? "1px solid hsl(38 55% 50% / 0.2)"
                    : "1px solid hsl(170 70% 32% / 0.2)",
                  borderBottomRightRadius: msg.type === "user" ? "0.25rem" : "1rem",
                  borderBottomLeftRadius: msg.type === "ai" ? "0.25rem" : "1rem",
                }}
              >
                {msg.text}
              </motion.div>
            ))}

            {/* Typing indicator */}
            <AnimatePresence>
              {startTyping && showTyping && (
                <motion.div
                  style={{
                    alignSelf: "flex-start",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "0.75rem 1rem",
                    borderRadius: "1rem",
                    borderBottomLeftRadius: "0.25rem",
                    background: "hsl(170 70% 32% / 0.1)",
                    border: "1px solid hsl(170 70% 32% / 0.15)",
                  }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                >
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Typewriter message */}
            <AnimatePresence>
              {typedText && (
                <motion.div
                  style={{
                    alignSelf: "flex-start",
                    maxWidth: "85%",
                    padding: "0.75rem 1rem",
                    borderRadius: "1rem",
                    borderBottomLeftRadius: "0.25rem",
                    background: "hsl(170 70% 32% / 0.15)",
                    color: "hsl(38 20% 85%)",
                    border: "1px solid hsl(170 70% 32% / 0.2)",
                    fontFamily: "monospace",
                    fontSize: "0.75rem",
                    lineHeight: "1.6",
                  }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                >
                  {typedText}
                  {typedText.length < typedMessage.length && (
                    <motion.span
                      style={{
                        display: "inline-block",
                        width: "1px",
                        height: "0.75rem",
                        background: "hsl(170 70% 60%)",
                        marginLeft: "2px",
                        verticalAlign: "middle",
                      }}
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input bar */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "1rem 1.25rem",
            borderTop: "1px solid hsl(38 20% 20%)",
          }}>
            <input
              type="text"
              placeholder="Type in any language…"
              readOnly
              style={{
                flex: 1,
                background: "transparent",
                fontFamily: "monospace",
                fontSize: "0.75rem",
                color: "hsl(38 20% 50%)",
                outline: "none",
                border: "none",
              }}
            />
            <motion.button
              style={{
                padding: "0.5rem",
                borderRadius: "0.5rem",
                background: "hsl(38 55% 50% / 0.2)",
                color: "hsl(38 55% 60%)",
                border: "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              whileHover={{ scale: 1.1, background: "hsl(38 55% 50% / 0.35)" }}
              whileTap={{ scale: 0.9 }}
            >
              <Send size={14} />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

export default ChatMockup;