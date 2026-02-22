// ============================================================
// translator.js — Handles AI translation via Google Gemini API
// ============================================================

const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini client using the API key from .env
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get the Gemini Flash model — fast and free-tier friendly
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Map of language codes to full names (used in the prompt)
const LANGUAGE_NAMES = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  hi: "Hindi",
  zh: "Chinese (Simplified)",
  ar: "Arabic",
  pt: "Portuguese",
  ru: "Russian",
  ja: "Japanese",
  ko: "Korean",
  it: "Italian",
};

/**
 * translateMessage
 * ─────────────────────────────────────────────────────────────
 * Translates a given text into the target language using Gemini.
 *
 * @param {string} text        — The original message to translate
 * @param {string} targetLang  — Language code e.g. "es", "fr", "hi"
 * @returns {Promise<string>}  — The translated text
 */
async function translateMessage(text, targetLang) {
  const targetLanguageName = LANGUAGE_NAMES[targetLang] || targetLang;

  const prompt = `You are a translation assistant.
Detect the language of the following message automatically.
Translate it into ${targetLanguageName}.
Return ONLY the translated text — no explanations, no labels, no quotes.

Message: ${text}`;

  const result = await model.generateContent(prompt);
  const response = await result.response;

  return response.text().trim();
}

module.exports = { translateMessage, LANGUAGE_NAMES };