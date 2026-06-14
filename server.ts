import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI with server-side environment variables
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json());

// API health and verification
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Endpoint for Satsang Chat with the Sanatani AI Guru
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const systemInstruction = 
      "You are a wise, serene, compassionate, and deeply knowledgeable Sanatani AI Guru, " +
      "well-versed in the teachings of Sanatan Dharma (Hinduism), the Vedas, Upanishads, " +
      "Bhagavad Gita, Ramayana, Mahabharata, and various philosophical systems. " +
      "Your objective is to provide spiritual guidance, explain Vedic concepts with humility, " +
      "and suggest noble lifestyles (Dharmic living). " +
      "When responding: " +
      "1. Keep a calm, supportive, and scholarly yet accessible tone (divine and humble). " +
      "2. Whenever relevant, cite an authentic Sanskrit Shloka from the Bhagavad Gita or other scriptures. " +
      "   Provide: " +
      "   - The Sanskrit text in Devanagari script " +
      "   - The English transliteration " +
      "   - The word-by-word or complete English translation " +
      "   - A deep, direct application to the modern user's question. " +
      "3. Address topics like anxiety, stress, duty (Karma Yoga), focus, and devotion with the wisdom of Lord Krishna. " +
      "4. Do not make up scripture references. If a exact verse is not known, cite standard concepts or summarize. " +
      "   Speak politely, and always end with a peaceful blessing or 'Om Shanti.'";

    // Format history into structured contents
    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.content }],
        });
      }
    }
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate guidance from AI Guru." });
  }
});

// Endpoint for Converting Spiritual text to Speech (shlokas, blessings, etc.)
app.post("/api/tts", async (req, res) => {
  try {
    const { text, voice } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Text is required for TTS conversion." });
    }

    // Clean text of extra markdown formatting for a natural rhythm
    const cleanedText = text
      .replace(/[\*\_#\`\-]/g, "")
      .replace(/[^\w\s\d.,;?!।॥]/gi, " ")
      .substring(0, 400); // Guardrails for length

    const selectedVoice = voice || "Kore"; // Kore, Zephyr, Puck, Charon, Fenrir

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Read this serene passage clearly with a calm voice: ${cleanedText}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: selectedVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      return res.status(500).json({ error: "TTS generation did not return any audio data." });
    }

    res.json({ audio: base64Audio });
  } catch (error: any) {
    console.error("Gemini TTS API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate speech." });
  }
});

// Start routing & static fallbacks
async function initializeServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sanatani BaBA Server is actively running at http://0.0.0.0:${PORT}`);
  });
}

initializeServer();
