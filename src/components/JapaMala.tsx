import React, { useState } from "react";
import { MANTRA_PRESETS } from "../data";
import { useAuth } from "../context/AuthContext";
import { Play, RotateCcw, Volume2, VolumeX, ListRestart, HelpCircle, Save, Sparkles } from "lucide-react";

export default function JapaMala() {
  const {
    currentBeads: beadCount,
    completedMalas,
    historyLogs,
    incrementJapaBead,
    resetJapaCounter,
    clearJapaHistoryLogs
  } = useAuth();

  const [selectedMantraIdx, setSelectedMantraIdx] = useState(0);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);

  const activeMantra = MANTRA_PRESETS[selectedMantraIdx];

  // Web Audio Synthesizer to output pristine, soothing temple bell/chime tones
  const playSynthsBeadTone = (pitch: number, isMajorGong = false) => {
    if (!isAudioEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      if (isMajorGong) {
        // Deep resonant Tibetan temple bell sound
        osc.type = "sine";
        osc.frequency.setValueAtTime(pitch / 2, ctx.currentTime); // lower pitch
        
        // Add a second harmonic oscillator for rich bell color
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(pitch * 1.5, ctx.currentTime);
        
        gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.0); // long decay
        
        gain2.gain.setValueAtTime(0.15, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);
        
        osc.start(0);
        osc2.start(0);
        osc.stop(ctx.currentTime + 3.2);
        osc2.stop(ctx.currentTime + 2.2);
      } else {
        // Lightweight, crystal-clean tiny ceramic bead chime sound
        osc.type = "sine";
        osc.frequency.setValueAtTime(pitch, ctx.currentTime);
        
        // Add subtle triangle harmonic
        const subOsc = ctx.createOscillator();
        const subGain = ctx.createGain();
        subOsc.connect(subGain);
        subGain.connect(ctx.destination);
        subOsc.type = "triangle";
        subOsc.frequency.setValueAtTime(pitch * 2, ctx.currentTime);
        
        gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5); // short decay
        
        subGain.gain.setValueAtTime(0.05, ctx.currentTime);
        subGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        
        osc.start(0);
        subOsc.start(0);
        osc.stop(ctx.currentTime + 0.6);
        subOsc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn("Client sound synthesis ignored on some browsers:", e);
    }
  };

  const handleIncrementBead = () => {
    // Play sound from the component UI context
    const isMajorGong = (beadCount + 1) >= 108;
    playSynthsBeadTone(activeMantra.soundPitch, isMajorGong);
    incrementJapaBead(activeMantra.soundPitch, activeMantra.name);
  };

  const handleResetCounter = () => {
    if (window.confirm("Do you wish to reset your current bead circle count?")) {
      resetJapaCounter();
    }
  };

  const handleClearHistory = () => {
    if (window.confirm("Do you want to reset your Japa loops history?")) {
      clearJapaHistoryLogs();
    }
  };

  // Coordinates formulation to position 18 reference beads in a visual ring
  const numVisualBeads = 18; // An elegant subset representing 108 divided into segments
  const visualBeads = Array.from({ length: numVisualBeads }).map((_, i) => {
    const angle = (i * 2 * Math.PI) / numVisualBeads;
    const r = 70; // radius of circle
    const cx = r * Math.cos(angle) + 90; // offset centering
    const cy = r * Math.sin(angle) + 90;
    // Which segment of count does this represent
    const segmentIndex = Math.floor((beadCount / 108) * numVisualBeads);
    const isActive = i === segmentIndex;
    const isCompleted = i < segmentIndex;
    return { cx, cy, isActive, isCompleted, index: i };
  });

  return (
    <div className="bg-mandir-surface rounded-2xl border border-mandir-border p-6 shadow-2xl relative" id="japa-mala-panel">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Grid: Interaction and Bead Ring */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center text-center">
          <div className="w-full flex items-center justify-between pb-4 border-b border-mandir-border/80 mb-6">
            <div className="text-left">
              <h3 className="font-serif text-lg text-saffron-100">Sacred Japa Mala Counter</h3>
              <p className="text-xs text-saffron-500 font-mono mt-0.5">Focus your breath, quiet your thoughts, repeat the holy word</p>
            </div>
            
            <button
              onClick={() => setIsAudioEnabled(!isAudioEnabled)}
              title={isAudioEnabled ? "Mute Bell" : "Unmute Bell"}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isAudioEnabled 
                  ? "bg-saffron-500/10 border-saffron-500/30 text-saffron-400" 
                  : "bg-[#1c1611]/50 border-mandir-border text-saffron-500/50"
              }`}
            >
              {isAudioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          {/* Core Bead Circle Visual */}
          <div className="relative w-48 h-48 my-4 flex items-center justify-center bg-[#0c0805] rounded-full border border-mandir-border/40 p-4 shadow-inner">
            <svg className="w-full h-full" viewBox="0 0 180 180">
              {/* Outer string line */}
              <circle cx="90" cy="90" r="70" fill="none" stroke="#2c2018" strokeWidth="1.5" />
              
              {/* Sumeru Bead (The cosmic guru bead at the top, center) */}
              <g transform="translate(90, 14)">
                <circle cx="0" cy="0" r="6" className="fill-saffron-500 stroke-gold-400" strokeWidth="1" />
                <path d="M-2,6 L2,6 L0,10 Z" fill="#ff9933" />
              </g>

              {/* Normal Beads positioned in circle */}
              {visualBeads.map((b) => (
                <circle
                  key={b.index}
                  cx={b.cx}
                  cy={b.cy}
                  r={b.isActive ? "7.5" : "5.5"}
                  className={`transition-all duration-300 ${
                    b.isActive
                      ? "fill-saffron-500 stroke-gold-400 animate-pulse outline-none"
                      : b.isCompleted
                      ? "fill-saffron-900/90 stroke-saffron-700/60"
                      : "fill-[#241a13] stroke-[#3a2a1f]"
                  }`}
                  strokeWidth={b.isActive ? "1.5" : "0.5"}
                />
              ))}
            </svg>

            {/* Central Meter text */}
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-serif text-saffron-100 font-bold leading-none">{beadCount}</span>
              <span className="text-[10px] text-saffron-500/60 font-mono tracking-widest uppercase mt-1">/ 108</span>
              <span className="text-[9px] text-[#22c55e] font-mono mt-1 px-2 py-0.5 bg-emerald-500/10 rounded-full">
                {completedMalas} Loops Completed
              </span>
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="w-full mt-6 space-y-3">
            <button
              onClick={handleIncrementBead}
              className="w-full py-4 bg-gradient-to-r from-saffron-600 to-saffron-500 hover:from-saffron-500 hover:to-saffron-600 font-serif text-md text-mandir-bg font-bold rounded-2xl shadow-xl shadow-saffron-500/15 cursor-pointer transform active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              🕉️ Chant & Swipe Bead
            </button>

            <div className="flex gap-2">
              <button
                onClick={handleResetCounter}
                className="w-full py-2.5 border border-mandir-border hover:bg-mandir-border/50 text-xs font-mono text-saffron-500 hover:text-saffron-200 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Circle Reset
              </button>
            </div>
          </div>
        </div>

        {/* Right Grid: Mantra Selector and HistoryLogs */}
        <div className="lg:col-span-5 space-y-6">
          {/* Mantra Presets Selector */}
          <div className="bg-[#0c0805] border border-mandir-border/60 p-5 rounded-2xl">
            <h4 className="font-serif text-xs text-saffron-500 tracking-wider uppercase mb-3">Select Active Mantra</h4>
            <div className="space-y-2.5">
              {MANTRA_PRESETS.map((m, idx) => (
                <button
                  key={m.name}
                  onClick={() => setSelectedMantraIdx(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedMantraIdx === idx
                      ? "bg-saffron-950/15 border-saffron-500/40 text-saffron-100"
                      : "bg-[#140e0b]/60 border-mandir-border/40 text-saffron-500/80 hover:border-mandir-border/80"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm font-semibold">{m.name}</span>
                    {selectedMantraIdx === idx && (
                      <span className="text-[10px] font-mono text-saffron-500 bg-saffron-500/10 px-2 py-0.5 rounded-full">Active</span>
                    )}
                  </div>
                  <p className="text-xs text-saffron-100/60 mt-1.5 font-sans leading-relaxed tracking-wide italic font-light truncate">
                    &ldquo;{m.text}&rdquo;
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Mantra Translation Purport */}
          <div className="p-4 rounded-xl bg-saffron-500/5 border border-saffron-500/10 text-xs text-saffron-100/70 leading-relaxed font-sans italic">
            <p className="font-medium text-[10px] uppercase font-mono text-saffron-500 tracking-wider not-italic mb-1">Mantra Essence</p>
            {activeMantra.translation}
          </div>

          {/* Minimal Japa Completed History Roll */}
          <div className="bg-[#0c0805] border border-mandir-border/60 p-5 rounded-2xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-mandir-border/40">
              <h4 className="font-serif text-xs text-saffron-500 tracking-wider uppercase">Japa Sadhana History</h4>
              {historyLogs.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="text-[10px] text-red-400/70 hover:text-red-400 cursor-pointer p-1"
                >
                  Clear logs
                </button>
              )}
            </div>

            {historyLogs.length === 0 ? (
              <div className="text-center py-6 text-xs text-saffron-500/40 font-mono">
                No loops completed on this device yet. Begin Japa above!
              </div>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {historyLogs.map((log, idx) => (
                  <div key={idx} className="flex justify-between text-xs bg-[#140e0b]/40 border border-mandir-border/30 p-2.5 rounded-lg">
                    <div className="font-mono">
                      <span className="text-saffron-400 font-medium">{log.mantra}</span>
                      <span className="text-saffron-500/50 block text-[9px] mt-0.5">{log.date}</span>
                    </div>
                    <div className="font-serif text-saffron-200 text-sm font-bold flex items-center">
                      +{log.rounds} Mala Round
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
