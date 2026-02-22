// ============================================================
// VoiceRecorder.jsx — Record audio and send as voice message
//
// How it works:
//   1. User holds the mic button → MediaRecorder starts
//   2. User releases → recording stops, audio is converted to Base64
//   3. Base64 audio is emitted via socket as "send_voice"
// ============================================================

import { useState, useRef } from "react";
import "../styles/voice.css";

function VoiceRecorder({ onSendVoice }) {
  const [recording, setRecording] = useState(false); // Is mic active?
  const [duration, setDuration] = useState(0); // Seconds recorded
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  // ── Start recording ─────────────────────────────────────
  const startRecording = async () => {
    try {
      // Request microphone access from the browser
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      // Collect audio data chunks as they arrive
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      // When recording stops, convert audio to Base64 and send
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();

        reader.onloadend = () => {
          // reader.result is: "data:audio/webm;base64,AAAA..."
          onSendVoice(reader.result);
        };

        reader.readAsDataURL(blob);

        // Stop all microphone tracks to release the mic
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorder.start();
      setRecording(true);
      setDuration(0);

      // Update duration counter every second
      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } catch (err) {
      alert(
        "Microphone access denied. Please allow mic access in your browser.",
      );
      console.error("Mic error:", err);
    }
  };

  // ── Stop recording ──────────────────────────────────────
  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      clearInterval(timerRef.current);
      setDuration(0);
    }
  };

  return (
    <div className="voice-recorder">
      {/* Show duration while recording */}
      {recording && (
        <span className="recording-indicator">
          <span className="rec-dot" />
          {duration}s
        </span>
      )}

      {/* Mic button — hold to record */}
      <button
        className={`mic-btn ${recording ? "mic-active" : ""}`}
        onMouseDown={startRecording} // Desktop: hold mouse button
        onMouseUp={stopRecording}
        onTouchStart={startRecording} // Mobile: hold finger
        onTouchEnd={stopRecording}
        title={recording ? "Release to send" : "Hold to record"}
      >
        🎙️
      </button>
    </div>
  );
}

export default VoiceRecorder;
