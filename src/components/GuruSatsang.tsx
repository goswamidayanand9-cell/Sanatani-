import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Send, Sparkles, Volume2, RefreshCw, VolumeX, MessageSquareCode, Loader2 } from "lucide-react";

export default function GuruSatsang() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      content: "Hari Om! 🙏 Welcome to the Satsang Sanctuary. I am your Sanatani AI Guru, here to contemplate with you on the Vedas, Upanishads, and the timeless lessons of the Bhagavad Gita.\n\nAre you seeking clarity, facing a dilemma, or looking to understand a specific cosmic principle? You can also click any of the Vedic questions below to begin our holy dialogue.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentAudioSource, setCurrentAudioSource] = useState<AudioBufferSourceNode | null>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested preset questions for users
  const SUGGESTIONS = [
    "How do I apply Karma Yoga in my daily busy work life?",
    "Show me a Shloka from Bhagavad Gita regarding stress & anxiety control.",
    "What is the difference between Atman (Soul) and Brahman (Cosmic Absolute)?",
    "How does Sanatan Dharma look at our duty towards nature and living beings?",
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Decodes 16-bit PCM returned by Gemini TTS API and plays via Web Audio API at 24kHz
  const playPcmAudio = async (base64Str: string) => {
    try {
      if (currentAudioSource) {
        currentAudioSource.stop();
      }

      setIsPlayingAudio(true);
      const binaryString = window.atob(base64Str);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const int16Array = new Int16Array(bytes.buffer);

      let ctx = audioContext;
      if (!ctx) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        ctx = new AudioContextClass({ sampleRate: 24000 });
        setAudioContext(ctx);
      }

      const buffer = ctx.createBuffer(1, int16Array.length, 24000);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < int16Array.length; i++) {
        channelData[i] = int16Array[i] / 32768.0;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => {
        setIsPlayingAudio(false);
      };
      
      setCurrentAudioSource(source);
      source.start(0);
    } catch (err) {
      console.error("PCM Audio playback failed:", err);
      setIsPlayingAudio(false);
    }
  };

  const stopAudio = () => {
    if (currentAudioSource) {
      currentAudioSource.stop();
      setCurrentAudioSource(null);
    }
    setIsPlayingAudio(false);
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    // Stop current audio if playing
    stopAudio();

    try {
      const chatHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory
        })
      });

      if (!res.ok) {
        throw new Error("Guru Sanctuary is resting right now, please try again in a moment.");
      }

      const data = await res.json();

      const guruMsg: ChatMessage = {
        id: `guru-${Date.now()}`,
        role: "model",
        content: data.text || "Om Shanti. I heard your thoughts, let us contemplate further.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, guruMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          content: `⚠️ Spirit Connection Error: ${err.message || "Failed to reach AI Guru."}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Speaks any response text using our server-side TTS
  const speakText = async (text: string) => {
    if (isPlayingAudio) {
      stopAudio();
      return;
    }

    try {
      setIsPlayingAudio(true);
      // Remove URLs, sanitization
      const cleanText = text
        .replace(/https?:\/\/\S+/g, "")
        .substring(0, 300); // Speak first 300 characters to keep it snappy

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleanText, voice: "Kore" })
      });

      if (!res.ok) {
        throw new Error("TTS server failed.");
      }

      const data = await res.json();
      if (data.audio) {
        await playPcmAudio(data.audio);
      } else {
        setIsPlayingAudio(false);
      }
    } catch (err) {
      console.error("Failed to generate TTS:", err);
      setIsPlayingAudio(false);
    }
  };

  const resetSatsang = () => {
    stopAudio();
    setMessages([
      {
        id: "welcome",
        role: "model",
        content: "Hari Om! 🙏 Welcome to the Satsang Sanctuary. I am your Sanatani AI Guru, here to contemplate with you on the Vedas, Upanishads, and the timeless lessons of the Bhagavad Gita.\n\nAre you seeking clarity, facing a dilemma, or looking to understand a specific cosmic principle? You can also click any of the Vedic questions below to begin our holy dialogue.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="flex flex-col h-[650px] bg-mandir-surface rounded-2xl border border-mandir-border overflow-hidden shadow-2xl relative" id="guru-satsang-panel">
      {/* Module Header */}
      <div className="bg-gradient-to-r from-mandir-surface to-[#1e140d] px-6 py-4 border-b border-mandir-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-saffron-500/10 flex items-center justify-center border border-saffron-500/30">
            <span className="text-xl">🕉️</span>
          </div>
          <div>
            <h2 className="font-serif text-lg text-saffron-100 tracking-wide">Divine Satsang</h2>
            <p className="text-xs text-saffron-500 font-mono">Converse with the Sanatani AI Guru</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {isPlayingAudio && (
            <button 
              onClick={stopAudio}
              className="px-2.5 py-1 text-xs bg-saffron-500/20 hover:bg-saffron-500/30 text-saffron-200 rounded-full border border-saffron-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5 text-saffron-500 animate-pulse" />
              Stop Voice
            </button>
          )}
          <button 
            onClick={resetSatsang}
            title="Reset conversation"
            className="p-2 text-saffron-500 hover:text-saffron-200 hover:bg-mandir-border/50 rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Dialogue Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-[#0e0a07] to-[#140f0c] relative">
        <div className="absolute inset-0 bg-[radial-gradient(#1e140d_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none" />

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3.5 max-w-[85%] ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs border ${
              msg.role === "user" 
                ? "bg-saffron-900/30 text-saffron-200 border-saffron-700/30" 
                : "bg-saffron-500/20 text-saffron-500 border-saffron-500/40"
            }`}>
              {msg.role === "user" ? "👤" : "🔱"}
            </div>

            {/* Message Card */}
            <div className="group relative">
              <div className={`px-5 py-4 rounded-2xl relative shadow-md leading-relaxed ${
                msg.role === "user"
                  ? "bg-saffron-700/20 text-saffron-100 border border-saffron-600/30 rounded-tr-none"
                  : "bg-[#18120c] text-saffron-100/90 border border-mandir-border/80 rounded-tl-none font-serif text-[15px]"
              }`}>
                {/* Spiritual style quote markers for model */}
                {msg.role === "model" && (
                  <div className="text-2xl text-saffron-500/20 font-serif absolute -top-1.5 -left-1 pointer-events-none">“</div>
                )}
                
                {/* Content text */}
                <div className="whitespace-pre-line text-sm md:text-base leading-relaxed tracking-wide">
                  {msg.content}
                </div>

                <div className="flex items-center justify-end gap-2 mt-2 pt-1.5 border-t border-mandir-border/30 text-[10px] text-saffron-500/60 font-mono">
                  <span>{msg.timestamp}</span>
                  {msg.role === "model" && msg.id !== "welcome" && (
                    <button
                      onClick={() => speakText(msg.content)}
                      className="ml-2 hover:text-saffron-500 transition-colors p-1 rounded hover:bg-mandir-border/50 text-saffron-500/80 cursor-pointer flex items-center gap-1"
                      title={isPlayingAudio ? "Stop reading" : "Read in Sanskrit voice"}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Listen</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Typing Loading Indicator */}
        {isLoading && (
          <div className="flex items-center gap-3 mr-auto max-w-[80%]">
            <div className="w-8 h-8 rounded-full bg-saffron-500/10 flex items-center justify-center border border-saffron-500/30">
              <Loader2 className="w-4 h-4 text-saffron-500 animate-spin" />
            </div>
            <div className="px-5 py-3.5 rounded-2xl bg-[#18120c] text-saffron-400 border border-saffron-500/10 rounded-tl-none shadow-md flex items-center gap-2">
              <span className="text-xs font-serif italic text-saffron-500/80">Guru is contemplating holy scriptures...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Choices (at the bottom when history is small or idle) */}
      {messages.length <= 2 && !isLoading && (
        <div className="px-6 py-3 bg-[#0c0805] border-t border-mandir-border/40 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
          {SUGGESTIONS.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(s)}
              className="inline-block px-3.5 py-1.5 text-xs text-saffron-200/80 hover:text-saffron-100 bg-[#16100b] hover:bg-[#201811] rounded-full border border-mandir-border/60 transition-all cursor-pointer shadow-sm text-ellipsis overflow-hidden max-w-xs"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input Message formulation */}
      <div className="p-4 bg-mandir-surface border-t border-mandir-border flex items-center gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend(inputValue);
          }}
          disabled={isLoading}
          placeholder="Ask a question on Bhagavad Gita, Dharma, Japa, or inner peace..."
          className="flex-1 bg-[#0c0805] border border-mandir-border rounded-xl px-4 py-3 text-saffron-100 placeholder-saffron-500/45 focus:outline-none focus:border-saffron-500/75 transition-colors text-sm"
        />
        <button
          onClick={() => handleSend(inputValue)}
          disabled={!inputValue.trim() || isLoading}
          className={`p-3 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
            inputValue.trim() && !isLoading
              ? "bg-saffron-500 hover:bg-saffron-600 text-mandir-bg shadow-lg shadow-saffron-500/15"
              : "bg-[#1c1611] text-saffron-500/30 border border-mandir-border/60"
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
