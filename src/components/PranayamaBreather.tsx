import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, Activity, RefreshCw, Volume2, VolumeX, Moon, ShieldAlert } from "lucide-react";

type BreathPhase = "Inhale" | "Hold (Full)" | "Exhale" | "Hold (Empty)";

export default function PranayamaBreather() {
  const [isActive, setIsActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [phase, setPhase] = useState<BreathPhase>("Inhale");
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [pranayamaType, setPranayamaType] = useState<"sama" | "anulom">("sama");
  const [soundGuides, setSoundGuides] = useState(true);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sound Synth Helper for transition triggers
  const playBreathingChime = (type: "inhale" | "hold" | "exhale" | "empty") => {
    if (!soundGuides) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.type = "sine";
      
      if (type === "inhale") {
        osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4 pleasant high
        gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.start();
        osc.stop(ctx.currentTime + 1.3);
      } else if (type === "hold") {
        osc.frequency.setValueAtTime(440.00, ctx.currentTime); // A4 calming high
        gainNode.gain.setValueAtTime(0.06, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.6);
        osc.start();
        osc.stop(ctx.currentTime + 1.7);
      } else if (type === "exhale") {
        osc.frequency.setValueAtTime(261.63, ctx.currentTime); // C4 grounding low
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.start();
        osc.stop(ctx.currentTime + 1.3);
      } else {
        osc.frequency.setValueAtTime(220.00, ctx.currentTime); // A3 grounding bass
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.2);
        osc.start();
        osc.stop(ctx.currentTime + 1.3);
      }
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // Transfer to next breathing phase
            let nextPhase: BreathPhase = "Inhale";
            if (phase === "Inhale") {
              nextPhase = "Hold (Full)";
              playBreathingChime("hold");
            } else if (phase === "Hold (Full)") {
              nextPhase = "Exhale";
              playBreathingChime("exhale");
            } else if (phase === "Exhale") {
              // Box breathing includes hold empty, Samarvitti simple holds full
              if (pranayamaType === "sama") {
                nextPhase = "Hold (Empty)";
                playBreathingChime("empty");
              } else {
                nextPhase = "Inhale";
                setCyclesCompleted((c) => c + 1);
                playBreathingChime("inhale");
              }
            } else if (phase === "Hold (Empty)") {
              nextPhase = "Inhale";
              setCyclesCompleted((c) => c + 1);
              playBreathingChime("inhale");
            }

            setPhase(nextPhase);
            return 4; // Reset countdown seconds
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, phase, pranayamaType]);

  const handleStartStop = () => {
    if (!isActive) {
      // Start of meditation session
      playBreathingChime("inhale");
    }
    setIsActive(!isActive);
  };

  const handleResetSession = () => {
    setIsActive(false);
    setSecondsLeft(4);
    setPhase("Inhale");
    setCyclesCompleted(0);
  };

  const getPhaseInstruction = () => {
    switch (phase) {
      case "Inhale":
        return "Draw the prana deep into your abdomen...";
      case "Hold (Full)":
        return "Unify the spirit, feel still at absolute full...";
      case "Exhale":
        return "Release all impurities and cognitive tension...";
      default:
        return "Rest in total void before next breath cycle...";
    }
  };

  // Connects with standard Sadhana progress tracker increment
  const triggerMeditationStateSync = () => {
    const listStr = localStorage.getItem("sanatani_sadhana");
    if (listStr) {
      try {
        const list = JSON.parse(listStr);
        const updated = list.map((item: any) => {
          if (item.category === "Dhyana" || item.id === "sadhana-2") {
            const currentMin = item.progress || 0;
            const newMin = Math.min(item.target, currentMin + 1);
            return { ...item, progress: newMin, completed: newMin >= item.target };
          }
          return item;
        });
        localStorage.setItem("sanatani_sadhana", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("sadhana-sync"));
      } catch (e) {
        // ignore
      }
    }
  };

  // Log 1 minute of progress after every 3 full breathing cycles completed
  useEffect(() => {
    if (cyclesCompleted > 0 && cyclesCompleted % 3 === 0) {
      triggerMeditationStateSync();
    }
  }, [cyclesCompleted]);

  return (
    <div className="bg-mandir-surface rounded-2xl border border-mandir-border p-6 shadow-2xl relative" id="pranayama-breather-panel">
      <div className="flex flex-col md:flex-row gap-8 items-center">
        
        {/* Left Side Visualizer */}
        <div className="w-full md:w-1/2 flex flex-col items-center justify-center text-center">
          
          {/* Main animated expanding ring */}
          <div className="relative w-56 h-56 flex items-center justify-center">
            {/* Background aura ring */}
            <div className="absolute inset-0 bg-saffron-500/5 rounded-full blur-xl" />
            
            {/* Concentric rings mapped to phases of breath */}
            <AnimatePresence mode="popLayout">
              <motion.div
                key={phase}
                animate={{
                  scale: phase === "Inhale" ? 1.4 : phase === "Hold (Full)" ? 1.45 : phase === "Exhale" ? 0.9 : 0.85,
                  opacity: phase === "Inhale" ? 0.8 : phase === "Hold (Full)" ? 1.0 : phase === "Exhale" ? 0.5 : 0.35,
                }}
                transition={{ duration: 4, ease: "easeInOut" }}
                className="absolute w-36 h-36 border border-saffron-500/40 rounded-full flex items-center justify-center"
                style={{
                  boxShadow: phase === "Hold (Full)" 
                    ? "0 0 30px rgba(255, 153, 51, 0.45), inset 0 0 20px rgba(255, 153, 51, 0.2)"
                    : "0 0 15px rgba(255, 153, 51, 0.15)"
                }}
              />
            </AnimatePresence>

            {/* Core static text elements */}
            <div className="relative z-10 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] tracking-widest text-saffron-500 font-mono uppercase">Prana</span>
              <span className="text-xl font-serif text-saffron-100 font-bold mt-1.5 transition-all duration-300">
                {phase}
              </span>
              <span className="text-3xl font-mono text-saffron-200 mt-2 font-bold">{secondsLeft}s</span>
              
              {isActive && (
                <span className="text-[9px] text-[#22c55e] font-mono mt-2 animate-pulse flex items-center gap-1.5">
                  <Activity className="w-2.5 h-2.5" /> Breath cycle active
                </span>
              )}
            </div>
          </div>

          <p className="text-xs text-[#a8a29e] max-w-sm mt-4 min-h-[32px] italic leading-relaxed">
            &ldquo;{getPhaseInstruction()}&rdquo;
          </p>
        </div>

        {/* Right Side Configuration Controls */}
        <div className="w-full md:w-1/2 space-y-6">
          <div>
            <h3 className="font-serif text-lg text-saffron-100">Pranayama Breathing Aid</h3>
            <p className="text-xs text-saffron-500 font-mono mt-0.5">Control prana to optimize cognitive stability</p>
          </div>

          {/* Selector */}
          <div className="bg-[#0b0805] border border-mandir-border p-4 rounded-xl flex gap-3">
            <button
              onClick={() => {
                setPranayamaType("sama");
                handleResetSession();
              }}
              className={`flex-1 p-3 rounded-lg border text-left transition-all cursor-pointer ${
                pranayamaType === "sama"
                  ? "bg-saffron-500/5 border-saffron-500/40 text-saffron-100"
                  : "bg-transparent border-transparent text-saffron-500/60"
              }`}
            >
              <h4 className="text-xs font-mono tracking-wider font-semibold uppercase">Sama Vritti</h4>
              <p className="text-[10px] text-saffron-100/50 mt-1">Box Breathing: Inhale 4s, Hold 4s, Exhale 4s, Empty 4s.</p>
            </button>

            <button
              onClick={() => {
                setPranayamaType("anulom");
                handleResetSession();
              }}
              className={`flex-1 p-3 rounded-lg border text-left transition-all cursor-pointer ${
                pranayamaType === "anulom"
                  ? "bg-saffron-500/5 border-saffron-500/40 text-saffron-100"
                  : "bg-transparent border-transparent text-saffron-500/60"
              }`}
            >
              <h4 className="text-xs font-mono tracking-wider font-semibold uppercase">Yogic Cycle</h4>
              <p className="text-[10px] text-saffron-100/50 mt-1">Sustained lung capacity: Inhale 4s, Hold 4s, Exhale 4s.</p>
            </button>
          </div>

          {/* Controls Bar */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleStartStop}
              className={`py-3 rounded-xl font-mono text-xs font-bold leading-none cursor-pointer flex items-center justify-center gap-1.5 transition-all ${
                isActive
                  ? "bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/30"
                  : "bg-saffron-500 hover:bg-saffron-600 text-mandir-bg shadow-lg shadow-saffron-500/15"
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="w-4 h-4 fill-current" /> Pause Practice
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" /> Begin Practice
                </>
              )}
            </button>

            <button
              onClick={handleResetSession}
              className="py-3 border border-mandir-border hover:bg-mandir-border/50 text-xs font-mono text-saffron-500 hover:text-saffron-200 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset Session
            </button>
          </div>

          {/* Quick Informational Cards */}
          <div className="bg-[#0b0805] rounded-xl p-4 border border-mandir-border/50 space-y-3">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-saffron-500/70">Breath cycles completed:</span>
              <span className="text-saffron-200 font-bold">{cyclesCompleted}</span>
            </div>
            
            <div className="flex justify-between text-xs font-mono">
              <span className="text-saffron-500/70">Sadhana auto-sync mode:</span>
              <span className="text-[#22c55e] font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full text-[10px]">Active</span>
            </div>

            <p className="text-[10px] text-[#a8a29e]/80 leading-relaxed font-sans border-t border-mandir-border/40 pt-2.5">
              💡 **Technique Tip**: Keep your spine fully upright, shoulders loose, and eyes closed. Focus purely on the cool tactile sensation around your nasal tip. Every 3 completed breathing cycles automatically logs **+1 minute** to your daily Dhyana Sadhana progress!
            </p>
          </div>

          {/* Toggle sounds bell */}
          <div className="flex items-center justify-between text-xs font-mono text-saffron-500/70">
            <span>Acoustic bell guides on transitions</span>
            <button
              onClick={() => setSoundGuides(!soundGuides)}
              className={`p-1 px-3 border rounded-lg hover:text-saffron-200 cursor-pointer ${
                soundGuides 
                  ? "bg-saffron-505/5 border-saffron-500/35 text-saffron-300"
                  : "bg-transparent border-dashed border-mandir-border text-saffron-500/40"
              }`}
            >
              {soundGuides ? "Gongs Enabled" : "Silent Mode"}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
