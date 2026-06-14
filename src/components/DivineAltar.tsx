import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Bell, Flame, Wind, Heart, Volume2, Play, Pause, RotateCcw, Copy, Check, Info, Award } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface Flower {
  id: number;
  x: number; // horizontal percentage (0 - 100)
  y: number; // current vertical percentage
  rotation: number;
  scale: number;
  speed: number;
  type: "lotus" | "marigold" | "jasmine" | "bilvaputra";
}

interface AltarMantra {
  title: string;
  sanskrit: string;
  transliteration: string;
  translation: string;
  significance: string;
  audioTempoMs: number; // visual ticker speed
}

const PRESET_MANTRAS: AltarMantra[] = [
  {
    title: "Maha Mrityunjaya Mantra (Conqueror of Death)",
    sanskrit: "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।\nउर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥",
    transliteration: "Oṃ Tryambakaṃ Yajāmahe Sugandhiṃ Puṣṭi-Vardhanam\nUrārukam-Iva Bandhanān-Mṛtyor-Mukṣīya Mā'mṛtāt",
    translation: "We worship the Three-Eyed Lord who is fragrant and nurtures all beings. Just as a ripe cucumber is liberated from its bond with the vine, may we be liberated from death, and united with immortality.",
    significance: "Sourced from the Rigveda, this sovereign mantra is highly potent for psychological clarity, overcoming fears of transitions, and alignment with cellular rejuvenation.",
    audioTempoMs: 12000
  },
  {
    title: "Shiva Panchakshara (Five Syllables)",
    sanskrit: "ॐ नमः शिवाय॥",
    transliteration: "Om Namaḥ Śivāya",
    translation: "Adorations and homages to the supreme transcendent Reality (Śiva).",
    significance: "Consists of five seed elements (Na: Earth, Mah: Water, Shi: Fire, Va: Air, Ya: Ether) governing cosmic consciousness inside the human energy-plexus.",
    audioTempoMs: 4000
  },
  {
    title: "Shiva Yajur Mantra (Pure White Camphor)",
    sanskrit: "कर्पूरगौरं करुणावतारं संसारसारम् भुजगेन्द्रहारम्।\nसदावसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि॥",
    transliteration: "Karpūra-Gauram Karuṇā-Avatāram Saṃsāra-Sāram Bhujagendra-Hāram\nSadā-Vasantaṃ Hṛdaya-Aravinde Bhavaṃ Bhavānī-Sahitaṃ Namāmi",
    translation: "White as camphor, the very incarnation of divine compassion, the essence of worldly existence, adorned with the king of serpents. Who dwells forever inside the lotus of my heart, to Shiva and Shakti united, I bow.",
    significance: "Chanted during deep arati prayers to absorb cosmic bliss and dissolve the dark shadow aspect of egoistic pride.",
    audioTempoMs: 10000
  },
  {
    title: "Rudra Pranama (Sovereign of Creation)",
    sanskrit: "नमः शम्भवाय च मयोभवाय च नमः शंकराय च मयस्कराय च नमः शिवाय च शिवतराय च॥",
    transliteration: "Namaḥ Śambhavāya Ca Mayobhavāya Ca Namaḥ Śaṅkarāya Ca Mayaskarāya Ca Namaḥ Śivāya Ca Śivatarāya Ca",
    translation: "Salutations to the One who is the source of spiritual bliss, the bestower of material wellness, the creator of peace, and the absolute embodiment of pure goodness.",
    significance: "Sourced from the Krishna Yajurveda (Shri Rudram), invoking the dual aspects of Shiva as pure serene silence and explosive kinetic growth.",
    audioTempoMs: 8000
  }
];

export default function DivineAltar() {
  const { user, adjustSadhanaProgress, totalPoints } = useAuth();
  const [activeMantraIndex, setActiveMantraIndex] = useState(0);
  const [isChanting, setIsChanting] = useState(false);
  const [chantProgress, setChantProgress] = useState(0);
  const [isIncenseBurning, setIsIncenseBurning] = useState(false);
  const [isPouringAbhishek, setIsPouringAbhishek] = useState(false);
  const [bellRingsCount, setBellRingsCount] = useState(0);
  const [flowersList, setFlowersList] = useState<Flower[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [lastOfferedTime, setLastOfferedTime] = useState<string>("");
  const [punyaEarned, setPunyaEarned] = useState(0);

  const flowersSeedRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);

  // Sound Synth: Resonant Temple Bell using Web Audio API
  const playBellChime = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      const now = ctx.currentTime;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(0.5, now + 0.005);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0); // long resonance decay

      // Traditional hanging bronze temple bell spectral peak overtones
      const bellOvertones = [220, 275, 330, 440, 550, 660, 880, 1100, 1320, 1760];
      const gains = [0.4, 0.25, 0.3, 0.5, 0.25, 0.15, 0.1, 0.05, 0.03, 0.02];
      const decays = [2.8, 2.4, 2.2, 1.8, 1.4, 1.1, 0.8, 0.5, 0.3, 0.15];

      bellOvertones.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();

        // fundamental has sine tone, overtones bring metallic ring
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);

        oscGain.gain.setValueAtTime(gains[idx], now);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, now + decays[idx]);

        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + decays[idx] + 0.1);
      });

      // Spatialized simulated temple hall echo effect
      const delayNode = ctx.createDelay();
      delayNode.delayTime.setValueAtTime(0.22, now);
      
      const feedbackNode = ctx.createGain();
      feedbackNode.gain.setValueAtTime(0.35, now);

      masterGain.connect(ctx.destination);
      masterGain.connect(delayNode);
      delayNode.connect(feedbackNode);
      feedbackNode.connect(delayNode);
      delayNode.connect(ctx.destination);

      setBellRingsCount(prev => prev + 1);
      grantSpiritualBlessing(2);
    } catch (e) {
      console.warn("Audio synthesis bell block failed:", e);
    }
  };

  // Sound Synth: Holy Abhishek water cascading effect
  const playAbhishekSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      const now = ctx.currentTime;
      const duration = 2.8;

      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const channelData = buffer.getChannelData(0);

      // White-noise generator
      for (let i = 0; i < bufferSize; i++) {
        channelData[i] = Math.random() * 2 - 1;
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // Bandpass liquid filter mimicking running mountain spring water
      const filterNode = ctx.createBiquadFilter();
      filterNode.type = "bandpass";
      filterNode.frequency.setValueAtTime(650, now);
      filterNode.frequency.exponentialRampToValueAtTime(1450, now + duration);
      filterNode.Q.setValueAtTime(1.8, now);

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.22, now + 0.35); // smooth fade in
      gainNode.gain.setValueAtTime(0.22, now + duration - 0.6);
      gainNode.gain.linearRampToValueAtTime(0, now + duration); // smooth fade out

      noiseNode.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);

      noiseNode.start(now);
    } catch (e) {
      console.warn("Water audio synthesize failed:", e);
    }
  };

  // Sound Synth: Incense spark hiss
  const playIncenseSpark = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      const now = ctx.currentTime;
      
      const filterNode = ctx.createBiquadFilter();
      filterNode.type = "highpass";
      filterNode.frequency.setValueAtTime(7000, now);

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.04, now + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      const bufferSize = ctx.sampleRate * 0.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);

      noise.start(now);
    } catch (e) {}
  };

  // Visual & State: Trigger flowers shower (Pushpanjali)
  const handleOfferFlowers = (type: "lotus" | "marigold" | "jasmine" | "bilvaputra") => {
    const freshFlowers: Flower[] = Array.from({ length: 6 }).map((_, i) => ({
      id: flowersSeedRef.current++,
      x: 10 + Math.random() * 80,
      y: -10 - Math.random() * 15,
      rotation: Math.random() * 360,
      scale: 0.6 + Math.random() * 0.6,
      speed: 1.5 + Math.random() * 2,
      type
    }));

    setFlowersList(prev => [...prev, ...freshFlowers]);
    grantSpiritualBlessing(5);
    setLastOfferedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  };

  // Flow simulation physics update loop
  useEffect(() => {
    const updateFlowers = () => {
      setFlowersList(prev => {
        return prev
          .map(f => ({
            ...f,
            y: f.y + f.speed,
            rotation: f.rotation + 1.5
          }))
          .filter(f => f.y < 115); // filter out elements once fallen off-screen
      });
      animationFrameRef.current = requestAnimationFrame(updateFlowers);
    };

    animationFrameRef.current = requestAnimationFrame(updateFlowers);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // Incense Sticks Toggle
  const handleToggleIncense = () => {
    setIsIncenseBurning(prev => {
      const next = !prev;
      if (next) {
        playIncenseSpark();
        grantSpiritualBlessing(3);
      }
      return next;
    });
  };

  // Abhishek (Waterfall) Triggers
  const handleTriggerAbhishek = () => {
    if (isPouringAbhishek) return;
    setIsPouringAbhishek(true);
    playAbhishekSound();
    grantSpiritualBlessing(8);
    setLastOfferedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

    setTimeout(() => {
      setIsPouringAbhishek(false);
    }, 3000);
  };

  // Grant local Punya points, link with global "Sadhana Checklist" progress if applicable
  const grantSpiritualBlessing = (points: number) => {
    setPunyaEarned(prev => prev + points);
    
    // Look for matching Devotional/Prarthana chore in the sadhana goals and lift progress!
    try {
      adjustSadhanaProgress("sadhana_prayer", Math.ceil(points / 2.5));
    } catch (e) {
      // safe fallback if list isn't initialized or pre-populated in local Context
    }
  };

  // Copied toast action
  const handleCopyMantraText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  // Mantra Visual ticker ticker
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isChanting) {
      setChantProgress(0);
      const tempo = PRESET_MANTRAS[activeMantraIndex].audioTempoMs;
      const step = 40; // 40ms updates
      interval = setInterval(() => {
        setChantProgress(prev => {
          const next = prev + (step / tempo) * 100;
          if (next >= 100) {
            setTimeout(() => {
              grantSpiritualBlessing(10);
            }, 0);
            return 0; // loop back
          }
          return next;
        });
      }, step);
    } else {
      setChantProgress(0);
    }
    return () => clearInterval(interval);
  }, [isChanting, activeMantraIndex]);

  // Dynamic label translations for flower types
  const renderFlowerEmoji = (type: string) => {
    switch (type) {
      case "lotus": return "🌸";
      case "marigold": return "🌼";
      case "jasmine": return "🌻";
      case "bilvaputra": return "🍃";
      default: return "🌸";
    }
  };

  return (
    <div className="w-full bg-[#070403] border border-saffron-500/15 rounded-3xl p-6 md:p-8 space-y-8 relative overflow-hidden shadow-2xl">
      {/* Background celestial cosmic space noise (matches user theme request) */}
      <div className="absolute right-0 bottom-0 w-80 h-80 bg-purple-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute left-0 top-0 w-64 h-64 bg-saffron-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* HEADER ROW */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-mandir-border/60 pb-5 gap-4">
        <div>
          <span className="text-[10px] bg-purple-500/10 text-purple-300 font-mono py-1 px-3 rounded-full border border-purple-500/20 font-semibold uppercase tracking-wider">
            🔱 Supreme Cosmic Reality
          </span>
          <h2 className="font-serif text-xl md:text-2xl text-saffron-100 tracking-wide mt-2">
            Tejo-Darshan Virtual Mandir
          </h2>
          <p className="text-xs text-[#a8a29e] font-sans font-light mt-1">
            Perform daily virtual upachara (sacred offerings) & soak in cosmic contemplation.
          </p>
        </div>

        {/* Punya Points Tracker */}
        <div className="flex items-center gap-3 bg-[#130b06]/80 border border-saffron-500/15 py-2 px-4 rounded-2xl shadow-inner">
          <div className="w-8 h-8 rounded-xl bg-saffron-500/10 flex items-center justify-center text-md">🔱</div>
          <div>
            <div className="text-[9px] font-mono uppercase text-saffron-500">Divine Merit (Punya)</div>
            <div className="text-sm font-serif font-bold text-saffron-200">{punyaEarned} Karma Units</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ALTAR VIEWPORT AREA (Left column) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-between p-6 bg-gradient-to-b from-[#110714] to-[#0a050d] rounded-2xl border border-purple-500/15 relative overflow-hidden aspect-[4/3] sm:aspect-video lg:aspect-square">
          
          {/* Cosmic star particles */}
          <div className="absolute inset-0 pointer-events-none opacity-40">
            <div className="absolute w-1 h-1 bg-white rounded-full top-[10%] left-[20%] animate-pulse" />
            <div className="absolute w-1.5 h-1.5 bg-purple-400 rounded-full top-[30%] left-[80%] animate-pulse duration-700" />
            <div className="absolute w-1 h-1 bg-amber-200 rounded-full top-[75%] left-[15%] animate-pulse duration-1000" />
            <div className="absolute w-1 h-1 bg-white rounded-full top-[60%] left-[45%] animate-pulse duration-500" />
            {/* Swirling galactic ring background */}
            <div className="absolute top-[35%] left-[20%] w-64 h-12 border border-purple-500/10 rounded-full transform -rotate-12 scale-150 blur-[2px]" />
            <div className="absolute top-[40%] left-[25%] w-56 h-10 border border-saffron-500/5 rounded-full transform -rotate-12 scale-150 blur-[1px]" />
          </div>

          {/* Incense Smoke Particles rising up */}
          {isIncenseBurning && (
            <div className="absolute bottom-16 right-16 w-16 h-48 pointer-events-none flex flex-col justify-end items-center opacity-45">
              <div className="w-1.5 h-1.5 bg-stone-300/40 rounded-full blur-[1px] animate-pulse mb-8 translate-x-1.5 translate-y-[-10px]" />
              <div className="w-2.5 h-2.5 bg-stone-200/30 rounded-full blur-[2px] animate-ping duration-1000 mb-12 translate-x-[-2px] translate-y-[-30px]" />
              <div className="w-4 h-4 bg-purple-300/10 rounded-full blur-[3px] animate-pulse duration-700 mb-20 translate-x-4" />
              <div className="w-5 h-5 bg-stone-400/15 rounded-full blur-[4px] animate-pulse mb-32 translate-x-[-6px]" />
            </div>
          )}

          {/* Simulated Flower Shower Canvas overlay */}
          <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
            {flowersList.map(item => (
              <div
                key={item.id}
                className="absolute text-xl"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: `rotate(${item.rotation}deg) scale(${item.scale})`,
                  transition: "top 40ms linear, transform 40ms linear"
                }}
              >
                {renderFlowerEmoji(item.type)}
              </div>
            ))}
          </div>

          {/* Abhishek Water stream overlay */}
          {isPouringAbhishek && (
            <div className="absolute inset-x-0 top-0 bottom-16 pointer-events-none z-10 flex justify-center">
              <div className="w-1 bg-gradient-to-b from-cyan-400/80 via-blue-300/50 to-amber-200/80 animate-pulse h-full blur-[0.5px]" />
              <div className="w-3 bg-cyan-200/20 animate-pulse h-full blur-sm" />
            </div>
          )}

          {/* ACTIVE SHRINE - LORD SHIVA HIGH RESOLUTION GLOWING SVG SCENT */}
          <div className="w-full flex-1 flex flex-col items-center justify-center relative mt-6 select-none z-10">
            
            {/* Cosmic Halo Glow / Aura behind his head */}
            <div className="absolute w-44 h-44 rounded-full bg-gradient-to-tr from-purple-800/20 to-saffron-500/10 blur-2xl transform scale-125 animate-pulse duration-1000" />
            
            {/* High-fidelity Vector representation of Meditating Shiva (Cosmic Purple theme matches the user picture) */}
            <svg
              className="w-48 h-48 md:w-56 md:h-56 drop-shadow-[0_0_25px_rgba(168,85,247,0.4)]"
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="shivaSkin" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4f46e5" /> {/* royal purple indigo */}
                  <stop offset="60%" stopColor="#2e1065" /> {/* deep purple */}
                  <stop offset="100%" stopColor="#090514" />
                </linearGradient>
                <linearGradient id="moonGold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffe58f" />
                  <stop offset="100%" stopColor="#fff3cd" />
                </linearGradient>
                <linearGradient id="trishulGold" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#ffd700" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
              </defs>

              {/* Glowing Background Mandala Ring */}
              <circle cx="100" cy="100" r="92" stroke="#a855f7" strokeWidth="0.75" strokeDasharray="3 6" opacity="0.45" />
              <circle cx="100" cy="100" r="88" stroke="#f59e0b" strokeWidth="0.5" strokeDasharray="1 10" opacity="0.3" />

              {/* 1. JATA HAIR KNOT (Top of head) */}
              <path d="M75 55 C78 30, 122 30, 125 55 Z" fill="url(#shivaSkin)" />
              <path d="M85 40 C88 22, 112 22, 115 40 Z" fill="url(#shivaSkin)" />
              {/* Crescent Moon on Hair locks */}
              <path d="M112 30 A8 8 0 1 0 126 44 A6.5 6.5 0 1 1 112 30" fill="url(#moonGold)" filter="drop-shadow(0 0 4px #ffe58f)" />

              {/* Holy Ganges water sprout (Ganga-Dhara element) */}
              <path d="M100 20 Q106 5, 114 15 Q104 12, 100 28 Z" fill="#67e8f9" opacity="0.6" />

              {/* 2. CHIDAMBARAM COLD MEDITATIVE HEAD & FACE */}
              <path d="M70 55 C65 95, 135 95, 130 55 C125 50, 75 50, 70 55 Z" fill="url(#shivaSkin)" />

              {/* Serene Closed Eyes (Representing eternal self-contemplation) */}
              <path d="M80 68 Q88 71, 92 68" stroke="#a5b4fc" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
              <path d="M108 68 Q112 71, 120 68" stroke="#a5b4fc" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />

              {/* Serene Smiling Lips */}
              <path d="M93 83 Q100 86, 107 83" stroke="#f472b6" strokeWidth="1.2" strokeLinecap="round" />

              {/* Sacred Tripundra Vibhuti Lines (Sanskrit ash) */}
              <line x1="88" y1="58" x2="112" y2="58" stroke="#e0e7ff" strokeWidth="1.8" opacity="0.85" strokeLinecap="round" />
              <line x1="86" y1="61" x2="114" y2="61" stroke="#e0e7ff" strokeWidth="1.8" opacity="0.85" strokeLinecap="round" />
              <line x1="90" y1="64" x2="110" y2="64" stroke="#e0e7ff" strokeWidth="1.8" opacity="0.85" strokeLinecap="round" />
              
              {/* 3rd Eye (Trinetra) in the center of forehead */}
              <path d="M100 54 C97 59, 97 61, 100 66 C103 61, 103 59, 100 54 Z" fill="#fbbf24" filter="drop-shadow(0 0 6px #f59e0b)" />
              <circle cx="100" cy="60" r="1.5" fill="#f43f5e" /> {/* Crimson bindu index of extreme destruction */}

              {/* 3. SHOULDER & TORSO IN SILENT MEDITATION */}
              <path d="M45 130 C45 105, 70 95, 100 95 C130 95, 155 105, 155 130 C155 155, 45 155, 45 130 Z" fill="url(#shivaSkin)" />

              {/* Blue Throat (Neelakantha) - glow highlight */}
              <circle cx="100" cy="100" r="10" fill="#06b6d4" opacity="0.32" filter="blur(4px)" />
              <ellipse cx="100" cy="101" rx="6" ry="4" stroke="#22d3ee" strokeWidth="1" fill="#0e7490" />

              {/* Serpent Vasuki Coiled around his throat */}
              <path d="M85 102 C85 118, 120 118, 118 104 C116 94, 98 94, 95 100" stroke="#10b981" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" />
              <path d="M118 104 Q125 110, 126 120" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <circle cx="126" cy="118" r="1.5" fill="#f43f5e" /> {/* snake ruby eye */}

              {/* Rudraksha Beads garland around neck */}
              <circle cx="90" cy="112" r="3" fill="#b45309" stroke="#78350f" strokeWidth="0.5" />
              <circle cx="95" cy="116" r="3" fill="#b45309" stroke="#78350f" strokeWidth="0.5" />
              <circle cx="100" cy="118" r="3" fill="#b45309" stroke="#78350f" strokeWidth="0.5" />
              <circle cx="105" cy="116" r="3" fill="#b45309" stroke="#78350f" strokeWidth="0.5" />
              <circle cx="110" cy="112" r="3" fill="#b45309" stroke="#78350f" strokeWidth="0.5" />
              <circle cx="85" cy="118" r="3" fill="#b45309" stroke="#78350f" strokeWidth="0.5" />
              <circle cx="115" cy="118" r="3" fill="#b45309" stroke="#78350f" strokeWidth="0.5" />

              {/* 4. TRISHULA (Trident) on the right side */}
              <g transform="translate(-15, 60)">
                <line x1="50" y1="20" x2="50" y2="110" stroke="url(#trishulGold)" strokeWidth="2.5" />
                {/* Trident Head */}
                <path d="M43 25 Q50 35, 57 25" stroke="url(#trishulGold)" strokeWidth="2" fill="none" />
                <path d="M50 15 L50 25 M43 20 L43 25 M57 20 L57 25" stroke="url(#trishulGold)" strokeWidth="2" strokeLinecap="round" />
                {/* Visual Damaru (drum) tied on trident */}
                <path d="M46 55 L54 62 L46 62 L54 55 Z" fill="#d97706" stroke="#451a03" strokeWidth="0.75" />
                <circle cx="50" cy="58.5" r="1.5" fill="#fde047" />
              </g>
            </svg>
            
            {/* Visual incense and oil lamp below */}
            <div className="absolute bottom-[-15px] inset-x-0 flex justify-between px-10">
              {/* Burning Ghee Diya oil lamp */}
              <div className="flex flex-col items-center">
                <div className="w-10 h-3 bg-amber-800 rounded-b-full border border-amber-900 flex justify-center relative shadow-inner">
                  {/* Glowing flame */}
                  <div className="w-3.5 h-6 bg-gradient-to-t from-red-500 via-orange-400 to-amber-200 rounded-full absolute top-[-18px] animate-pulse blur-[0.5px]" />
                  <div className="w-5 h-5 bg-radial-gradient from-amber-500/20 to-transparent absolute top-[-15px] rounded-full filter blur-sm" />
                </div>
                <span className="text-[7.5px] text-saffron-500 font-mono mt-1">Akhanda Jyot</span>
              </div>

              {/* Active Incense stick */}
              <div className="flex flex-col items-center">
                <div className="relative">
                  {/* Ash tip glow */}
                  {isIncenseBurning && (
                    <div className="w-1 h-1 bg-red-400 rounded-full absolute top-[-2px] left-[-0.5px] animate-pulse shadow-[0_0_4px_#ef4444]" />
                  )}
                  {/* Stick line */}
                  <div className="w-[1.5px] h-12 bg-amber-900/80 transform rotate-12" />
                </div>
                <span className="text-[7.5px] text-purple-400 font-mono mt-1">Sugandh Dhoop</span>
              </div>
            </div>

          </div>

          {/* REALTIME UPADHI FOOTER NOTE */}
          <div className="w-full text-center z-10 border-t border-purple-500/10 pt-2.5 mt-2 flex justify-between items-center text-[10px] text-[#8c829e] font-mono">
            <span>🔴 {isIncenseBurning ? "Dhoop Aradhana Online" : "Incense is lit offline"}</span>
            <span className="italic text-[9.5px]">
              {lastOfferedTime ? `Offered Pushpanjali: ${lastOfferedTime}` : "Offer virtual prayers below"}
            </span>
          </div>

        </div>

        {/* DEVOTIONAL SECTIONS & UPCHARA ACTIONS (Right column) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          
          {/* Virtual Offering Upchara Dashboard Buttons */}
          <div className="space-y-4">
            <h3 className="font-serif text-xs uppercase tracking-widest text-saffron-500 font-bold border-b border-mandir-border/40 pb-1.5 flex items-center gap-1.5">
              <span>📿</span> Upachara offerings (Worship Guide)
            </h3>
            
            <div className="grid grid-cols-2 gap-3">
              {/* Offer Lotus Flower */}
              <button
                onClick={() => handleOfferFlowers("lotus")}
                className="p-3.5 rounded-xl bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/15 text-left transition-all duration-200 group cursor-pointer flex flex-col justify-between"
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xl group-hover:scale-125 transition-transform">🌸</span>
                  <span className="text-[8px] font-mono bg-purple-500/10 text-purple-300 px-1.5 py-0.5 rounded">Lotus</span>
                </div>
                <div className="mt-2">
                  <h4 className="text-[11px] font-serif font-bold text-stone-200">Kamala Patra</h4>
                  <p className="text-[8.5px] text-stone-500 font-mono mt-0.5">Offer pure lotus petal</p>
                </div>
              </button>

              {/* Offer Bilva Patra leaves */}
              <button
                onClick={() => handleOfferFlowers("bilvaputra")}
                className="p-3.5 rounded-xl bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/15 text-left transition-all duration-200 group cursor-pointer flex flex-col justify-between"
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xl group-hover:scale-125 transition-transform">🍃</span>
                  <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-300 px-1.5 py-0.5 rounded">Bilva</span>
                </div>
                <div className="mt-2">
                  <h4 className="text-[11px] font-serif font-bold text-stone-200">Bilvapatra Patram</h4>
                  <p className="text-[8.5px] text-stone-500 font-mono mt-0.5">Three-leafed offering</p>
                </div>
              </button>

              {/* Offer Marigold */}
              <button
                onClick={() => handleOfferFlowers("marigold")}
                className="p-3.5 rounded-xl bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/15 text-left transition-all duration-200 group cursor-pointer flex flex-col justify-between"
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xl group-hover:scale-125 transition-transform">🌼</span>
                  <span className="text-[8px] font-mono bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded">Marigold</span>
                </div>
                <div className="mt-2">
                  <h4 className="text-[11px] font-serif font-bold text-stone-200">Pushpanjali Arpan</h4>
                  <p className="text-[8.5px] text-stone-500 font-mono mt-0.5">Golden flowery cascade</p>
                </div>
              </button>

              {/* Incense Sticks Toggle button */}
              <button
                onClick={handleToggleIncense}
                className={`p-3.5 rounded-xl text-left transition-all duration-200 group cursor-pointer flex flex-col justify-between border ${
                  isIncenseBurning 
                  ? "bg-purple-500/15 border-purple-500 text-purple-300"
                  : "bg-[#140c08] border-mandir-border hover:bg-mandir-surface"
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <span className={`text-xl group-hover:scale-125 transition-transform ${isIncenseBurning ? "animate-bounce" : ""}`}>💨</span>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${isIncenseBurning ? "bg-purple-900/30 text-purple-200" : "bg-stone-500/10 text-stone-400"}`}>
                    {isIncenseBurning ? "Incense Lit" : "Dhoop Stick"}
                  </span>
                </div>
                <div className="mt-2">
                  <h4 className="text-[11px] font-serif font-bold">Incense Aradhana</h4>
                  <p className="text-[8.5px] text-stone-500 font-mono mt-0.5">Light aromatic smoke</p>
                </div>
              </button>
            </div>

            {/* Abhishek Water Pouring Action */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleTriggerAbhishek}
                disabled={isPouringAbhishek}
                className={`col-span-1 p-3.5 rounded-xl text-left transition-all duration-300 group cursor-pointer flex flex-col justify-between border ${
                  isPouringAbhishek
                  ? "bg-cyan-500/15 border-cyan-500 text-cyan-300 animate-pulse"
                  : "bg-cyan-500/5 border-cyan-500/10 hover:border-cyan-500/20 hover:bg-cyan-500/10"
                }`}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xl group-hover:rotate-45 transition-transform">🏺</span>
                  <span className="text-[8px] font-mono bg-cyan-500/10 text-cyan-300 px-1.5 py-0.5 rounded">Ganga Water</span>
                </div>
                <div className="mt-2">
                  <h4 className="text-[11px] font-serif font-bold text-stone-200">Holy Abhishek</h4>
                  <p className="text-[8.5px] text-stone-500 font-mono mt-0.5">Pour cooling moisture</p>
                </div>
              </button>

              {/* Ring Bell Action Button */}
              <button
                onClick={playBellChime}
                className="col-span-1 p-3.5 rounded-xl bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/15 text-left transition-all duration-200 group cursor-pointer flex flex-col justify-between"
              >
                <div className="flex justify-between items-start w-full">
                  <span className="text-xl group-hover:scale-125 transition-transform">🔔</span>
                  <span className="text-[8px] font-mono bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded">Bell</span>
                </div>
                <div className="mt-2">
                  <h4 className="text-[11px] font-serif font-bold text-stone-200">Ghanta Naad</h4>
                  <p className="text-[8.5px] text-stone-500 font-mono mt-0.5">Ring bell with echo synth ({bellRingsCount})</p>
                </div>
              </button>
            </div>

          </div>

          {/* DYNAMIC SHIVASHTAKAM MANTRA RECITATION GUIDE */}
          <div className="bg-[#0b0604] border border-mandir-border/80 rounded-xl p-4.5 space-y-4">
            <div className="flex justify-between items-center border-b border-mandir-border/40 pb-2">
              <h4 className="font-serif text-xs text-saffron-300 flex items-center gap-1.5">
                📖 Recite & Contemplate
              </h4>
              
              {/* Mantra Selector */}
              <select
                value={activeMantraIndex}
                onChange={(e) => {
                  setActiveMantraIndex(Number(e.target.value));
                  setIsChanting(false);
                }}
                className="text-[9.5px] font-mono bg-[#18110b] border border-mandir-border/60 text-saffron-400 rounded-lg px-2 py-1 outline-none max-w-44"
              >
                {PRESET_MANTRAS.map((m, idx) => (
                  <option key={idx} value={idx}>{m.title.split(" (")[0]}</option>
                ))}
              </select>
            </div>

            {/* Selected Mantra Text Cards */}
            <div className="space-y-3 font-sans relative">
              <div className="flex items-start justify-between">
                <span className="text-[9px] font-mono text-stone-500 uppercase">Chant Lesson {activeMantraIndex + 1}</span>
                <button
                  onClick={() => handleCopyMantraText(PRESET_MANTRAS[activeMantraIndex].sanskrit, activeMantraIndex)}
                  className="p-1 hover:bg-[#18110b] rounded transition"
                  title="Copy Mantra Devanagari text"
                >
                  {copiedIndex === activeMantraIndex ? (
                    <span className="text-[9px] text-emerald-500 font-mono flex items-center gap-0.5"><Check className="w-3 h-3" /> Copied!</span>
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-stone-500 hover:text-saffron-300" />
                  )}
                </button>
              </div>

              {/* Devnagari */}
              <div className="p-3.5 bg-[#140b06]/80 border border-mandir-border/40 rounded-lg select-all">
                <p className="font-serif text-sm text-saffron-100 text-center leading-relaxed whitespace-pre-wrap font-bold">
                  {PRESET_MANTRAS[activeMantraIndex].sanskrit}
                </p>
              </div>

              {/* Transliteration */}
              <p className="text-[10px] text-saffron-500/80 italic text-center font-mono font-medium leading-relaxed">
                {PRESET_MANTRAS[activeMantraIndex].transliteration}
              </p>

              {/* English translation */}
              <div className="space-y-1.5 border-t border-mandir-border/20 pt-2 text-[10px]">
                <p className="text-stone-300 font-light leading-relaxed">
                  <span className="text-saffron-500 font-serif font-semibold">Translation</span>: &ldquo;{PRESET_MANTRAS[activeMantraIndex].translation}&rdquo;
                </p>
                <p className="text-stone-500 font-light leading-relaxed">
                  <span className="text-purple-400 font-serif font-semibold">Spiritual Import</span>: {PRESET_MANTRAS[activeMantraIndex].significance}
                </p>
              </div>
            </div>

            {/* Chant Tracker Action button and Visual Progression Bar */}
            <div className="space-y-3 pt-1 border-t border-mandir-border/20">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setIsChanting(!isChanting)}
                  className={`flex-1 py-2 px-4 rounded-xl text-xs font-mono font-medium transition flex items-center justify-center gap-2 cursor-pointer ${
                    isChanting 
                    ? "bg-purple-500/15 border border-purple-500 text-purple-200 animate-pulse" 
                    : "bg-saffron-500 text-mandir-bg hover:bg-saffron-600 font-bold"
                  }`}
                >
                  {isChanting ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isChanting ? "Active Japa (Visualizing...)" : "Initiate Devotional Chant Loops"}</span>
                </button>
              </div>

              {/* Visual ticker showing rhythmic breath pace indicator for mantras */}
              {isChanting && (
                <div className="space-y-1 mt-2">
                  <div className="flex justify-between text-[8px] font-mono text-purple-400">
                    <span>Mantra Chanting resonance loop</span>
                    <span>{Math.round(chantProgress)}%</span>
                  </div>
                  <div className="w-full h-1 bg-stone-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 via-saffron-500 to-purple-500 transition-all duration-300"
                      style={{ width: `${chantProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
