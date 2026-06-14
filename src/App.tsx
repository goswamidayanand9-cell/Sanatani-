import React, { useState, useEffect } from "react";
import { calculateVedicPanchang, PRESET_GITA_VERSES } from "./data";
import { PanchangInfo } from "./types";
import { Volume2, VolumeX, Moon, Sun, AlertTriangle, Radio, Play, Pause, Bookmark, Sparkles, BookOpen, Clock, Heart, HelpCircle } from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import UserAuthPanel from "./components/UserAuthPanel";

// Lazy-load component modules
import GuruSatsang from "./components/GuruSatsang";
import SadhanaTracker from "./components/SadhanaTracker";
import JapaMala from "./components/JapaMala";
import GitaGuide from "./components/GitaGuide";
import PranayamaBreather from "./components/PranayamaBreather";
import DivineAltar from "./components/DivineAltar";

function MainApp() {
  const { user, streakCount, sadhanaList } = useAuth();
  const [activeTab, setActiveTab] = useState<"home" | "guru" | "sadhana" | "mala" | "gita" | "pranayama">("home");
  const [panchang, setPanchang] = useState<PanchangInfo | null>(null);
  const [isPlayingOmDrone, setIsPlayingOmDrone] = useState(false);
  const [omOscillators, setOmOscillators] = useState<any[]>([]);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);

  const [verseOfTheDay, setVerseOfTheDay] = useState(PRESET_GITA_VERSES[0]);

  // Derive completion score reactively
  const completedCount = sadhanaList.filter((item) => item.completed || item.progress >= item.target).length;
  const completionScore = sadhanaList.length > 0 ? Math.round((completedCount / sadhanaList.length) * 100) : 0;

  useEffect(() => {
    // Generate Panchang based on current browser time
    const todayStr = new Date().toISOString().split("T")[0];
    const computedPanchang = calculateVedicPanchang(todayStr);
    setPanchang(computedPanchang);

    // Pick a verse of the day based on day of month
    const day = new Date().getDate();
    const verseIndex = day % PRESET_GITA_VERSES.length;
    setVerseOfTheDay(PRESET_GITA_VERSES[verseIndex]);
  }, []);

  // Web Audio Synthesizer: Continuous Deep 'Om' Cosmic Meditation Space Resonance
  const handleToggleOmDrone = () => {
    if (isPlayingOmDrone) {
      // Stop all active audio oscillators safely
      omOscillators.forEach((osc) => {
        try {
          osc.stop();
        } catch (e) {}
      });
      setOmOscillators([]);
      setIsPlayingOmDrone(false);
    } else {
      try {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtxClass();
        setAudioCtx(ctx);

        // Core fundamental frequencies corresponding to standard solfeggio cosmic frequency chimes (e.g. 136.1 Hz corresponding to Cosmic Om sound scale)
        const fundamental = 136.1; // Om Frequency (Siddha pitch)
        const harm1 = fundamental * 1.5; // perfect fifth
        const harm2 = fundamental * 2.0; // octave

        // Create oscillators
        const oscBase = ctx.createOscillator();
        const oscFifth = ctx.createOscillator();
        const oscOctave = ctx.createOscillator();
        
        // Low LFO modulator to simulate rhythmic organic wave movement (breathing effect)
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();

        // Target master gain node
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.0, ctx.currentTime);
        // Soft ramp up to avoid clicks
        masterGain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 3.0);

        oscBase.type = "sine";
        oscBase.frequency.setValueAtTime(fundamental, ctx.currentTime);

        oscFifth.type = "sine";
        oscFifth.frequency.setValueAtTime(harm1, ctx.currentTime);

        oscOctave.type = "triangle";
        oscOctave.frequency.setValueAtTime(harm2, ctx.currentTime);

        lfo.frequency.setValueAtTime(0.18, ctx.currentTime); // very slow oscillation (approx 5.5s)
        lfoGain.gain.setValueAtTime(3, ctx.currentTime); // micro tuning movement

        // connect LFO to create a chorusing shift
        lfo.connect(lfoGain);
        lfoGain.connect(oscBase.detune);
        lfoGain.connect(oscFifth.detune);

        // Create individual gain damping to optimize acoustic luxury
        const gBase = ctx.createGain();
        const gFifth = ctx.createGain();
        const gOctave = ctx.createGain();

        gBase.gain.setValueAtTime(0.4, ctx.currentTime);
        gFifth.gain.setValueAtTime(0.2, ctx.currentTime);
        gOctave.gain.setValueAtTime(0.08, ctx.currentTime);

        oscBase.connect(gBase);
        oscFifth.connect(gFifth);
        oscOctave.connect(gOctave);

        gBase.connect(masterGain);
        gFifth.connect(masterGain);
        gOctave.connect(masterGain);

        masterGain.connect(ctx.destination);

        // Start playing
        oscBase.start(0);
        oscFifth.start(0);
        oscOctave.start(0);
        lfo.start(0);

        setOmOscillators([oscBase, oscFifth, oscOctave, lfo, masterGain]);
        setIsPlayingOmDrone(true);
      } catch (err) {
        console.warn("Continuous sound synthesize failed:", err);
      }
    }
  };

  const handleSpeakVOD = async () => {
    try {
      const cleanText = `Verse of the day. Chapter ${verseOfTheDay.chapter}, Verse ${verseOfTheDay.verse}. ${verseOfTheDay.translation}. Modern life application: ${verseOfTheDay.purport}`;
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleanText, voice: "Kore" })
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      if (data.audio) {
        const binaryString = window.atob(data.audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        const int16 = new Int16Array(bytes.buffer);

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass({ sampleRate: 24000 });
        const buffer = ctx.createBuffer(1, int16.length, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < int16.length; i++) {
          channelData[i] = int16[i] / 32768.2;
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      }
    } catch (e) {
      console.warn("Failed to vocalize verse of the day.");
    }
  };

  return (
    <div className="min-h-screen bg-mandir-bg text-saffron-100/90 font-sans selection:bg-saffron-500 selection:text-mandir-bg pb-12 flex flex-col items-center">
      
      {/* HEADER BANNER */}
      <header className="w-full max-w-6xl px-6 pt-8 pb-4 flex flex-col md:flex-row md:items-center justify-between border-b border-mandir-border/60 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-saffron-500 rounded-2xl flex items-center justify-center text-2xl shadow-xl shadow-saffron-500/25 border-t border-gold-200">
            🕉️
          </div>
          <div>
            <h1 id="main-app-title" className="font-serif text-2xl bg-gradient-to-r from-saffron-100 via-amber-100 to-saffron-300 bg-clip-text text-transparent tracking-wide font-bold flex items-center gap-2 drop-shadow-[0_2px_8px_rgba(245,158,11,0.25)]">
              Sanatani AI <span className="text-[10px] bg-saffron-500/10 text-saffron-500 font-mono py-1 px-2.5 rounded-full border border-saffron-500/25 font-medium tracking-normal">Spiritual Assistant V1.0</span>
            </h1>
            <p id="main-app-subtitle" className="text-xs text-saffron-500/80 font-mono mt-0.5">
              Explore Vedic lore, Bhagavad Gita lessons, and track sadhana {user ? `(Connected: ${user.displayName || "User"})` : "(Offline Profile)"}
            </p>
          </div>
        </div>

        {/* Ambient Space Sound Player */}
        <button
          onClick={handleToggleOmDrone}
          className={`px-4 py-2.5 rounded-xl border font-mono text-xs cursor-pointer transition-all flex items-center gap-2 ${
            isPlayingOmDrone 
            ? "bg-saffron-500/15 border-saffron-500 text-saffron-300 animate-pulse" 
            : "bg-mandir-surface border-mandir-border text-saffron-500/60 hover:text-saffron-300"
          }`}
        >
          {isPlayingOmDrone ? <Volume2 className="w-4 h-4 text-saffron-500" /> : <VolumeX className="w-4 h-4" />}
          <span>{isPlayingOmDrone ? "hari om Meditation Sound: Active" : "Meditative Drone Sound"}</span>
        </button>
      </header>

      {/* DYNAMIC VEDIC PANCHANG BAR */}
      {panchang && (
        <div className="w-full max-w-6xl px-6 py-3.5 bg-gradient-to-r from-mandir-surface/40 to-[#120a06]/40 border-b border-mandir-border/40 text-[10px] md:text-xs text-saffron-500 font-mono flex flex-col md:flex-row flex-wrap items-start md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-saffron-600" /> <b>Tithi</b>: {panchang.tithi}</span>
            <span className="text-mandir-border">|</span>
            <span><b>Nakshatra</b>: {panchang.nakshatra}</span>
            <span className="text-mandir-border">|</span>
            <span><b>Saka Samvat</b>: {panchang.sakaDate}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">🌅 Brahma Muhurta: {panchang.brahmaMuhurta}</span>
            <span className="text-red-400 bg-red-400/5 px-2 py-0.5 rounded border border-red-500/10">🌘 Rahu Kaal: {panchang.rahuKaal}</span>
          </div>
        </div>
      )}

      {/* TABS CONTROLS */}
      <nav className="w-full max-w-6xl px-6 py-5 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none border-b border-mandir-border/20">
        <button
          onClick={() => setActiveTab("home")}
          className={`px-4.5 py-2.5 rounded-xl font-serif text-xs md:text-sm tracking-wide transition-all cursor-pointer ${
            activeTab === "home"
              ? "bg-saffron-500 text-mandir-bg font-bold shadow-md shadow-saffron-500/15"
              : "bg-mandir-surface hover:bg-[#1a1410] text-saffron-500/85"
          }`}
        >
          🛡️ Home Sanctuary
        </button>

        <button
          onClick={() => setActiveTab("guru")}
          className={`px-4.5 py-2.5 rounded-xl font-serif text-xs md:text-sm tracking-wide transition-all cursor-pointer ${
            activeTab === "guru"
              ? "bg-saffron-500 text-mandir-bg font-bold shadow-md shadow-saffron-500/15"
              : "bg-mandir-surface hover:bg-[#1a1410] text-saffron-500/85"
          }`}
        >
          🔱 Divine Satsang (Guru Chat)
        </button>

        <button
          onClick={() => setActiveTab("sadhana")}
          className={`px-4.5 py-2.5 rounded-xl font-serif text-xs md:text-sm tracking-wide transition-all cursor-pointer ${
            activeTab === "sadhana"
              ? "bg-saffron-500 text-mandir-bg font-bold shadow-md shadow-saffron-500/15"
              : "bg-mandir-surface hover:bg-[#1a1410] text-saffron-500/85"
          }`}
        >
          🧘 Sadhana Routine
        </button>

        <button
          onClick={() => setActiveTab("mala")}
          className={`px-4.5 py-2.5 rounded-xl font-serif text-xs md:text-sm tracking-wide transition-all cursor-pointer ${
            activeTab === "mala"
              ? "bg-saffron-500 text-mandir-bg font-bold shadow-md shadow-saffron-500/15"
              : "bg-mandir-surface hover:bg-[#1a1410] text-saffron-500/85"
          }`}
        >
          📿 Japa Mala Beads
        </button>

        <button
          onClick={() => setActiveTab("gita")}
          className={`px-4.5 py-2.5 rounded-xl font-serif text-xs md:text-sm tracking-wide transition-all cursor-pointer ${
            activeTab === "gita"
              ? "bg-saffron-500 text-mandir-bg font-bold shadow-md shadow-saffron-500/15"
              : "bg-mandir-surface hover:bg-[#1a1410] text-saffron-500/85"
          }`}
        >
          📖 Gita Wisdom Library
        </button>

        <button
          onClick={() => setActiveTab("pranayama")}
          className={`px-4.5 py-2.5 rounded-xl font-serif text-xs md:text-sm tracking-wide transition-all cursor-pointer ${
            activeTab === "pranayama"
              ? "bg-saffron-500 text-mandir-bg font-bold shadow-md shadow-saffron-500/15"
              : "bg-mandir-surface hover:bg-[#1a1410] text-saffron-500/85"
          }`}
        >
          💨 Pranayama Breather
        </button>
      </nav>

      {/* MAIN VIEW CONTENT AREA */}
      <main className="w-full max-w-6xl px-6 pt-6">
        
        {activeTab === "home" && (
          <div className="space-y-8 animate-fade-in">
            {/* INSPIRATIONAL GREETING & GENERAL STATS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Daily Progress summary */}
              <div className="lg:col-span-2 p-6 rounded-2xl bg-mandir-surface border border-mandir-border relative overflow-hidden flex flex-col justify-between shadow-xl">
                <div className="absolute right-0 top-0 w-24 h-24 bg-saffron-500/5 rounded-full blur-xl" />
                
                <div>
                  <h3 className="font-serif text-lg text-saffron-100 flex items-center gap-1.5">
                    Welcome to your Spiritual Center 🌿
                  </h3>
                  <p className="text-xs text-[#a8a29e] leading-relaxed mt-2.5">
                    &ldquo;Concentrating your mind on the highest reality brings absolute fearlessness.&rdquo; Pursue today's spiritual tasks with equanimity. Japa recitation beads and conscious breathing cycles automatically record directly toward daily targets.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-mandir-border/40 pt-4.5">
                  <div>
                    <div className="text-[10px] text-saffron-500/60 font-mono uppercase">Meditation Streak</div>
                    <div className="text-xl font-serif text-saffron-100 font-semibold">{streakCount} Days</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-saffron-500/60 font-mono uppercase">Sadhana Performance</div>
                    <div className="text-xl font-serif text-saffron-100 font-semibold">{completionScore}% Completed</div>
                  </div>
                </div>
              </div>

              {/* Dynamic Profiles & Authorization Actions */}
              <UserAuthPanel />

            </div>

            {/* CELESTIAL DARSHAN ALTAR */}
            <DivineAltar />

            {/* DEVOTIONAL ADVICE CARD & FEATURED SHLOKA OF THE DAY */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Devotional Advice Card */}
              <div className="p-6 rounded-2xl bg-[#0c0805] md:col-span-1 border border-mandir-border/60 flex flex-col justify-between shadow-lg">
                <div>
                  <span className="text-[9px] font-mono tracking-widest text-saffron-500 uppercase font-bold">🔱 Nitya Shastra Advice</span>
                  <h4 className="font-serif text-md text-saffron-100 mt-2.5">Developing Ekagra Chitta (Single focus)</h4>
                  <p className="text-[11px] text-[#a8a29e] leading-relaxed mt-2 font-sans font-light">
                    The restless mind must not lead your behavior. Ground yourself with alternate nostril breathing (Pranayama) or silent chant repetitions before addressing difficult conversations or work items today.
                  </p>
                </div>
                
                <button
                  onClick={() => setActiveTab("pranayama")}
                  className="mt-4 text-xs font-mono font-bold text-saffron-500 hover:text-saffron-300 text-left cursor-pointer flex items-center gap-1"
                >
                  Start Breathing Guide →
                </button>
              </div>

              {/* FEATURED SHLOKA OF THE DAY */}
              {verseOfTheDay && (
                <div className="p-6 md:p-8 rounded-2xl bg-[#080503] md:col-span-2 border border-saffron-500/15 relative space-y-6 shadow-2xl overflow-hidden">
                  <div className="absolute right-0 bottom-0 w-32 h-32 bg-saffron-500/5 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex items-center justify-between border-b border-mandir-border/45 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🕉️</span>
                      <h3 className="font-serif text-md text-saffron-100">Featured Verse of the Day</h3>
                    </div>
                    <span className="text-xs font-mono text-saffron-500 bg-saffron-500/10 px-2.5 py-1 rounded-full border border-saffron-500/20 font-semibold">
                      Bhagavad Gita {verseOfTheDay.chapter}.{verseOfTheDay.verse}
                    </span>
                  </div>

                  {/* Sanskrit Devanagari */}
                  <div className="text-center py-6 bg-[#120a06]/80 border border-mandir-border rounded-xl shadow-inner px-4">
                    <p className="font-serif text-base sm:text-lg text-saffron-200 leading-relaxed font-bold whitespace-pre-wrap">
                      {verseOfTheDay.sanskrit}
                    </p>
                  </div>

                  <p className="text-xs text-saffron-500/85 italic font-mono text-center tracking-wide leading-relaxed">
                    {verseOfTheDay.transliteration}
                  </p>

                  {/* English Content Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 font-sans">
                    <div>
                      <h5 className="font-serif text-xs font-bold uppercase tracking-wider text-saffron-500">Divine Translation:</h5>
                      <p className="text-xs text-saffron-100/80 mt-1.5 leading-relaxed font-light">
                        &ldquo;{verseOfTheDay.translation}&rdquo;
                      </p>
                    </div>
                    <div>
                      <h5 className="font-serif text-xs font-bold uppercase tracking-wider text-saffron-500">Living the wisdom:</h5>
                      <p className="text-xs text-[#a8a29e] mt-1.5 leading-relaxed font-light">
                        {verseOfTheDay.purport}
                      </p>
                    </div>
                  </div>

                  {/* TTS Speak Action */}
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleSpeakVOD}
                      className="flex items-center gap-2 px-4 py-2 border border-saffron-500/35 hover:bg-saffron-500/10 rounded-xl text-xs font-mono text-saffron-400 hover:text-saffron-200 transition-all cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" /> Listen Verse Commentary
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* SECTIONS QUICK NAV TILES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
              <button
                onClick={() => setActiveTab("guru")}
                className="p-5 rounded-2xl bg-mandir-surface border border-mandir-border/80 hover:border-saffron-500/20 text-center flex flex-col items-center justify-between gap-3 group transition-all duration-300 cursor-pointer shadow-md"
              >
                <div className="w-10 h-10 rounded-xl bg-saffron-500/10 group-hover:bg-saffron-500/20 flex items-center justify-center text-lg text-saffron-500 transition-all border border-saffron-500/10">🔱</div>
                <div>
                  <h4 className="font-serif text-xs font-medium text-saffron-100 group-hover:text-saffron-200">Divine Guru</h4>
                  <p className="text-[9px] text-[#8e8a86] font-mono mt-0.5">Satsang Chat</p>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("sadhana")}
                className="p-5 rounded-2xl bg-mandir-surface border border-mandir-border/80 hover:border-saffron-500/20 text-center flex flex-col items-center justify-between gap-3 group transition-all duration-300 cursor-pointer shadow-md"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 group-hover:bg-emerald-500/20 flex items-center justify-center text-lg text-emerald-400 transition-all border border-emerald-500/10">🧘</div>
                <div>
                  <h4 className="font-serif text-xs font-medium text-saffron-100 group-hover:text-saffron-200">Sadhana Check</h4>
                  <p className="text-[9px] text-[#8e8a86] font-mono mt-0.5">Track Habits</p>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("mala")}
                className="p-5 rounded-2xl bg-mandir-surface border border-mandir-border/80 hover:border-saffron-500/20 text-center flex flex-col items-center justify-between gap-3 group transition-all duration-300 cursor-pointer shadow-md"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 group-hover:bg-purple-500/20 flex items-center justify-center text-lg text-purple-400 transition-all border border-purple-500/10">📿</div>
                <div>
                  <h4 className="font-serif text-xs font-medium text-saffron-100 group-hover:text-saffron-200">Japa Mala</h4>
                  <p className="text-[9px] text-[#8e8a86] font-mono mt-0.5">Bead Counter</p>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("gita")}
                className="p-5 rounded-2xl bg-mandir-surface border border-mandir-border/80 hover:border-saffron-500/20 text-center flex flex-col items-center justify-between gap-3 group transition-all duration-300 cursor-pointer shadow-md"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 group-hover:bg-cyan-500/20 flex items-center justify-center text-lg text-cyan-400 transition-all border border-cyan-500/10">📖</div>
                <div>
                  <h4 className="font-serif text-xs font-medium text-saffron-100 group-hover:text-saffron-200">Gita Library</h4>
                  <p className="text-[9px] text-[#8e8a86] font-mono mt-0.5">Browse Verses</p>
                </div>
              </button>

              <button
                onClick={() => setActiveTab("pranayama")}
                className="p-5 rounded-2xl bg-mandir-surface border border-mandir-border/80 hover:border-saffron-500/20 text-center flex flex-col items-center justify-between gap-3 group transition-all duration-300 cursor-pointer shadow-md"
              >
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 group-hover:bg-rose-500/20 flex items-center justify-center text-lg text-rose-400 transition-all border border-rose-500/10">💨</div>
                <div>
                  <h4 className="font-serif text-xs font-medium text-saffron-100 group-hover:text-saffron-200">Pranayama</h4>
                  <p className="text-[9px] text-[#8e8a86] font-mono mt-0.5">Yogic Breathing</p>
                </div>
              </button>
            </div>

          </div>
        )}

        {activeTab === "guru" && <GuruSatsang />}
        
        {activeTab === "sadhana" && <SadhanaTracker />}
        
        {activeTab === "mala" && <JapaMala />}
        
        {activeTab === "gita" && <GitaGuide />}
        
        {activeTab === "pranayama" && <PranayamaBreather />}

      </main>

      {/* FOOTER ACKNOWLEDGEMENT */}
      <footer className="w-full max-w-6xl mt-16 pt-6 border-t border-mandir-border/20 text-center space-y-2 text-[#a8a29e]/50 font-mono text-[9px] md:text-xs">
        <p>&copy; {new Date().getFullYear()} Sanatani AI Assistant. Offered with deepest reverence for personal contemplation, focus, and spiritual development.</p>
        <p className="text-saffron-500/30">Vasudhaiva Kutumbakam — The World is One Family.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
