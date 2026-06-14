import React, { useState } from "react";
import { PRESET_GITA_VERSES } from "../data";
import { GitaVerse } from "../types";
import { BookOpen, Volume2, VolumeX, Sparkles, Heart, Search, HelpCircle, ArrowRight } from "lucide-react";

export default function GitaGuide() {
  const [selectedTheme, setSelectedTheme] = useState<string>("All");
  const [isPlayingId, setIsPlayingId] = useState<string | null>(null);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);
  const [customSearchQuery, setCustomSearchQuery] = useState("");
  const [searchOutput, setSearchOutput] = useState<{ sanskrit?: string; english?: string; explanation?: string } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Derive all unique themes
  const themes = ["All", ...Array.from(new Set(PRESET_GITA_VERSES.map(v => v.theme)))];

  const filteredVerses = selectedTheme === "All"
    ? PRESET_GITA_VERSES
    : PRESET_GITA_VERSES.filter(v => v.theme === selectedTheme);

  const stopActiveAudio = () => {
    if (audioSource) {
      audioSource.stop();
      setAudioSource(null);
    }
    setIsPlayingId(null);
  };

  const playTTSAudio = async (text: string, id: string) => {
    if (isPlayingId === id) {
      stopActiveAudio();
      return;
    }

    try {
      stopActiveAudio();
      setIsPlayingId(id);

      // Clean the verse text so it sounds natural when synthesized
      const speakerText = text
        .substring(0, 350); // Guardrails length

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: speakerText, voice: "Kore" })
      });

      if (!res.ok) {
        throw new Error("TTS generation failed");
      }

      const data = await res.json();
      if (data.audio) {
        const binaryString = window.atob(data.audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const int16 = new Int16Array(bytes.buffer);

        let ctx = audioCtx;
        if (!ctx) {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          ctx = new AudioContextClass({ sampleRate: 24000 });
          setAudioCtx(ctx);
        }

        const buffer = ctx.createBuffer(1, int16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < int16.length; i++) {
          channelData[i] = int16[i] / 32768.1;
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => {
          setIsPlayingId(null);
        };
        
        setAudioSource(source);
        source.start(0);
      } else {
        setIsPlayingId(null);
      }
    } catch (e) {
      console.error(e);
      setIsPlayingId(null);
    }
  };

  const handleDivineSeekQuery = async () => {
    if (!customSearchQuery.trim()) return;
    setIsSearching(true);
    setSearchOutput(null);

    const fullMessage = `Find a specific instruction or scripture commentary related to the dilemma: "${customSearchQuery}". Provide:
1. Devanagari Sanskrit text of any related sloka.
2. Direct english translation.
3. Concise daily life applications (Aura guidance) for stress relief.`;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: fullMessage })
      });

      if (!res.ok) {
        throw new Error("Failed connecting to divine books cache.");
      }

      const data = await res.json();
      
      // Parse or simply render text cleanly
      setSearchOutput({
        explanation: data.text || "No commentary returned by AI Guru."
      });
    } catch (err) {
      setSearchOutput({
        explanation: "⚠️ Scripture cache took too long to answer. Look into default verses below."
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="bg-mandir-surface rounded-2xl border border-mandir-border p-6 shadow-2xl space-y-8" id="gita-guide-panel">
      
      {/* Top Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-mandir-border/80">
        <div>
          <h2 className="font-serif text-xl text-saffron-100 tracking-wide flex items-center gap-2">
            📖 Bhagavad Gita Wisdom Library
          </h2>
          <p className="text-xs text-saffron-500 font-mono mt-0.5">Explore the eternal shlokas of Lord Krishna</p>
        </div>
      </div>

      {/* Interactive Scriptural Query Area */}
      <div className="bg-[#0b0805] rounded-xl border border-mandir-border/60 p-5">
        <h3 className="text-sm font-serif text-saffron-200 mb-2 font-medium flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-saffron-500 animate-pulse" /> Custom Dilemma Search (AI Swadhyaya)
        </h3>
        <p className="text-xs text-saffron-500/70 mb-4 font-mono">Input any challenge you are fighting (e.g., &quot;finding my purpose&quot; or &quot;grief/loss&quot;) to draw dynamic Vedic wisdom</p>
        
        <div className="flex gap-2.5">
          <input
            type="text"
            value={customSearchQuery}
            onChange={(e) => setCustomSearchQuery(e.target.value)}
            disabled={isSearching}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleDivineSeekQuery();
            }}
            placeholder="Search e.g. 'Duty without expecting results', 'Control anger', peace..."
            className="flex-1 text-xs font-sans text-saffron-100 bg-mandir-surface border border-mandir-border rounded-xl px-4 py-3 placeholder-saffron-500/40 focus:outline-none focus:border-saffron-500/80 transition-colors"
          />
          <button
            onClick={handleDivineSeekQuery}
            disabled={isSearching || !customSearchQuery.trim()}
            className="px-5 bg-saffron-500 hover:bg-saffron-600 disabled:bg-[#1a1411] disabled:text-saffron-500/35 text-mandir-bg rounded-xl font-bold font-mono text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-all"
          >
            {isSearching ? "Searching..." : "Contemplate"} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* AI Seek Output */}
        {searchOutput && (
          <div className="mt-5 p-5 rounded-xl border border-saffron-500/10 bg-[#140f0c] text-sm text-saffron-100 relative max-h-64 overflow-y-auto leading-relaxed whitespace-pre-wrap font-serif">
            <div className="absolute top-2 right-2 flex gap-1">
              <button
                onClick={() => playTTSAudio(searchOutput.explanation || "", "ai_search")}
                className="p-1 px-3 bg-saffron-500/15 hover:bg-saffron-500/25 text-saffron-400 font-mono text-[10px] rounded flex items-center gap-1 cursor-pointer transition-all"
              >
                {isPlayingId === "ai_search" ? <VolumeX className="w-3 h-3 text-red-400" /> : <Volume2 className="w-3 h-3" />}
                Listen Commentary
              </button>
            </div>
            {searchOutput.explanation}
          </div>
        )}
      </div>

      {/* Theme Filters */}
      <div className="space-y-3">
        <h4 className="font-serif text-xs text-saffron-500 tracking-wider uppercase">Filter Verses by Dilemma</h4>
        <div className="flex flex-wrap gap-2">
          {themes.map((theme) => (
            <button
              key={theme}
              onClick={() => {
                stopActiveAudio();
                setSelectedTheme(theme);
              }}
              className={`px-3.5 py-1.5 text-xs font-mono rounded-full border transition-all cursor-pointer ${
                selectedTheme === theme
                  ? "bg-saffron-500 text-mandir-bg border-saffron-500 font-semibold"
                  : "bg-mandir-surface border-mandir-border text-saffron-500/80 hover:text-saffron-200 hover:border-saffron-500/40"
              }`}
            >
              • {theme}
            </button>
          ))}
        </div>
      </div>

      {/* Gita Card List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredVerses.map((verse) => (
          <div
            key={`${verse.chapter}-${verse.verse}`}
            className="p-6 rounded-2xl bg-[#0c0805] hover:bg-[#120c08] border border-mandir-border/80 hover:border-saffron-500/25 transition-all flex flex-col justify-between group shadow-lg"
          >
            <div>
              {/* Card Header metadata */}
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-mandir-border/45">
                <span className="text-[10px] font-mono font-medium text-saffron-500 bg-saffron-500/5 px-2.5 py-0.5 border border-saffron-500/10 rounded-full">
                  Chapter {verse.chapter}, Verse {verse.verse}
                </span>

                <span className="text-[10px] font-mono tracking-widest uppercase text-saffron-400 opacity-85">
                  ✦ {verse.theme}
                </span>
              </div>

              {/* Shloka Text Devanagari */}
              <div className="text-center py-4 bg-[#140e0a]/50 rounded-xl px-4 border border-mandir-border/20 mb-4 shadow-inner">
                <p className="font-serif text-[15px] sm:text-base text-saffron-200/95 leading-relaxed whitespace-pre-wrap font-medium">
                  {verse.sanskrit}
                </p>
              </div>

              {/* Shloka Transliteration */}
              <p className="text-xs text-saffron-500/70 italic font-mono leading-relaxed mb-4 tracking-wide text-center">
                {verse.transliteration}
              </p>

              {/* Translation heading */}
              <div className="space-y-4">
                <div>
                  <h5 className="font-serif text-sm font-semibold text-saffron-100 flex items-center gap-1.5">
                    Translation:
                  </h5>
                  <p className="text-xs text-saffron-100/75 mt-1 leading-relaxed font-sans">
                    {verse.translation}
                  </p>
                </div>

                <div>
                  <h5 className="font-serif text-sm font-semibold text-saffron-400 flex items-center gap-1.5">
                    Philosophical Purport:
                  </h5>
                  <p className="text-xs text-[#a8a29e] mt-1 leading-relaxed font-sans">
                    {verse.purport}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Panel TTS Reader Action */}
            <div className="mt-6 pt-4 border-t border-mandir-border/40 flex justify-end">
              <button
                onClick={() => playTTSAudio(`${verse.translation} Purport application: ${verse.purport}`, `${verse.chapter}-${verse.verse}`)}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-mono rounded-lg transition-all cursor-pointer ${
                  isPlayingId === `${verse.chapter}-${verse.verse}`
                    ? "bg-saffron-500 text-mandir-bg animate-pulse font-bold"
                    : "bg-mandir-border/40 hover:bg-mandir-border text-saffron-400 hover:text-saffron-100"
                }`}
              >
                {isPlayingId === `${verse.chapter}-${verse.verse}` ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" /> Stop Reading
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                  </>
                )}
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
