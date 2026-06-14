import { GitaVerse, SadhanaItem, PanchangInfo } from "./types";

// Standard preset Bhagavad Gita verses representing major existential, moral, and meditative aspects
export const PRESET_GITA_VERSES: GitaVerse[] = [
  {
    chapter: 2,
    verse: 47,
    theme: "Karma & Duty",
    sanskrit: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥",
    transliteration: "karmaṇy-evādhikāras te mā phaleṣu kadācana\nmā karma-phala-hetur bhūr mā te saṅgo 'stv akarmaṇi",
    translation: "You have a right to perform your prescribed duty, but you are not entitled to the fruits of action. Never consider yourself the cause of the results of your activities, and never be attached to not doing your duty.",
    purport: "Lord Krishna counsels Arjuna on the art of selfless action (Karma Yoga). Anxiety is born of concern over results. By focusing entire energy on pure execution in the present moment, we free ourselves from psychological burdens and live purely in devotion with utmost efficiency and clean conscience."
  },
  {
    chapter: 2,
    verse: 70,
    theme: "Inner Peace",
    sanskrit: "आपूर्यमाणमचलप्रतिष्ठं\nसमुद्रमापः प्रविशन्ति यद्वत्।\nतद्वत्कामा यं प्रविशन्ति सर्वे\nस शान्तिमाप्नोति न कामकामी॥",
    transliteration: "āpūryamāṇam acala-pratiṣṭhaṁ\nsamudram āpaḥ praviśanti yadvat\ntadvat kāmā yaṁ praviśanti sarve\nsa śāntim āpnoti na kāma-kāmī",
    translation: "A person who is not disturbed by the incessant flow of desires—that enter like rivers into the ocean, which is ever being filled but is always still—can alone achieve peace, and not the man who strives to satisfy such desires.",
    purport: "True contentment lies in becoming as vast and steady as the cosmic ocean. The objective is not to violently suppress desires but to expand our awareness so that they arise and dissolve naturally inside our vast peaceful self without disturbing our core state."
  },
  {
    chapter: 6,
    verse: 5,
    theme: "Self-Reliance",
    sanskrit: "उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥",
    transliteration: "uddhared ātmanātmānaṁ nātmānam avasādayet\nātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ",
    translation: "One must deliver oneself with the help of one's mind, and not degrade oneself. For the mind is the friend of the conditioned soul, and the mind is his enemy as well.",
    purport: "We are our own greatest ally or our own worst adversary. This verse highlights individual responsibility in Sanatan Dharma. Through spiritual exercises (Sadhana), we purify our intellect, turning our busy mind into an instrument of infinite freedom rather than a cell of self-restriction."
  },
  {
    chapter: 6,
    verse: 26,
    theme: "Mind Control",
    sanskrit: "यतो यतो निश्चरति मनश्चञ्चलमस्थिरम्।\nततस्ततो नियम्यैतदात्मन्येव वशं नयेत्॥",
    transliteration: "yato yato niścarati manaś cañcalam asthiram\ntatastato niyamyaitad ātmanyeva vaśaṁ nayet",
    translation: "From wherever the restless and unsteady mind wanders, one must surely withdraw it and bring it back under the control of the Self.",
    purport: "Quiet focus is not a fixed, static state but an active practice of gentle retrieval. Every time the attention wanders into regrets or projections, gently redirect those thoughts back to the breath, target mantra, or current duty without frustration."
  },
  {
    chapter: 9,
    verse: 22,
    theme: "Devotion & Grace",
    sanskrit: "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥",
    transliteration: "ananyāś cintayanto māṁ ye janāḥ paryupāsate\nteṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham",
    translation: "But those who always worship Me with exclusive devotion, meditating on My transcendental form—to them I carry what they lack, and I preserve what they have.",
    purport: "Complete surrender to the highest divine truth removes existential anxiety. Lord Krishna promises that when we align our objectives with cosmic welfare (Dharma), the universe provides what we truly need for our spiritual evolution and watches over our journey."
  },
  {
    chapter: 18,
    verse: 61,
    theme: "Consciousness",
    sanskrit: "ईश्वरः सर्वभूतानां हृद्देशेऽर्जुन तिष्ठति।\nभ्रामयन्सर्वभूतानि यन्त्रारूढानि मायया॥",
    transliteration: "īśvaraḥ sarva-bhūtānāṁ hṛd-deśe ’rjuna tiṣṭhati\nbhrāmayan sarva-bhūtāni yantrārūḍhāni māyayā",
    translation: "The Supreme Lord dwells in the heart of all living beings, O Arjuna, directing the wanderings of all living entities, who are seated as on a machine made of the material energy.",
    purport: "Each soul is a divine spark riding the temporary machine of physical form. Understanding this cosmic detachment allows us to witness life's transitions—joy, pain, loss, success—with equanimity and peace, recognizing the eternal witness within."
  }
];

// Presets for the Japa Mala beads meditation panel
export const MANTRA_PRESETS = [
  {
    name: "Maha Mantra",
    text: "Hare Krishna Hare Krishna Krishna Krishna Hare Hare, Hare Rama Hare Rama Rama Rama Hare Hare",
    translation: "Chant for peace, pure divine love, and cosmic liberation.",
    soundPitch: 220, // Low frequency grounding
  },
  {
    name: "Shiva Mantra",
    text: "Om Namah Shivaya",
    translation: "I bow to the Divine Self, the transformer and stillness within.",
    soundPitch: 261.63, // Middle C key
  },
  {
    name: "Gayatri Mantra",
    text: "Om Bhur Bhuvah Svah Tat Savitur Varenyam Bhargo Devasya Dheemahi Dhiyo Yo Nah Prachodayat",
    translation: "May the Divine Light illuminate our intellect and direct us to truth.",
    soundPitch: 293.66, // D key
  },
  {
    name: "Narayana Mantra",
    text: "Om Namo Narayanaya",
    translation: "Salutations to the Cosmic Sustainer, the refuge of all souls.",
    soundPitch: 329.63, // E key
  }
];

// Presets for Sadhana Tracker progress items
export const DEFAULT_SADHANA_ITEMS: SadhanaItem[] = [
  {
    id: "sadhana-1",
    name: "Pratahsandhya & Prarthana (Morning Prayer/Gratitude)",
    category: "Prarthana",
    progress: 0,
    target: 1,
    unit: "session",
    completed: false
  },
  {
    id: "sadhana-2",
    name: "Dhyana (Mental Meditation/Stillness)",
    category: "Dhyana",
    progress: 0,
    target: 20,
    unit: "minutes",
    completed: false
  },
  {
    id: "sadhana-3",
    name: "Japa Sadhana (Mantra Repetition)",
    category: "Japa",
    progress: 0,
    target: 108,
    unit: "beads",
    completed: false
  },
  {
    id: "sadhana-4",
    name: "Svadhyaya (Gita or Scriptural Contemplation)",
    category: "Svadhyaya",
    progress: 0,
    target: 15,
    unit: "minutes",
    completed: false
  },
  {
    id: "sadhana-5",
    name: "Nishkama Karma Seva (Act of Selfless service)",
    category: "Seva",
    progress: 0,
    target: 1,
    unit: "act",
    completed: false
  }
];

// Generates a local simulated Panchang based on calendar date factors
export function calculateVedicPanchang(dateString: string): PanchangInfo {
  const d = new Date(dateString);
  const days = ["Ravivara (Sunday)", "Somavara (Monday)", "Mangalavara (Tuesday)", "Budhavara (Wednesday)", "Guruvara (Thursday)", "Sukravara (Friday)", "Sanivara (Saturday)"];
  const tithis = ["Prathama", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shasthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima", "Amavasya"];
  const nakshatras = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Visakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
  const yogas = ["Vishkumbha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vridhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"];

  const dayOfWeek = days[d.getDay()];

  // Algorithmic but deterministic indices derived from milliseconds/days
  const dayOfYear = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 86400000);
  const tithiIndex = (dayOfYear + 5) % 15;
  const paksha = (dayOfYear % 30 < 15) ? "Shukla Paksha (Waxing Phase)" : "Krishna Paksha (Waning Phase)";
  const nakshatraIndex = (dayOfYear + 12) % 27;
  const yogaIndex = (dayOfYear + 3) % 27;

  // Vedic lunar calendar (Vikrami/Saka) year estimate logic
  const sakaYear = d.getFullYear() - 78;

  // Auspicious times (approximate sunrise centered around 05:40 AM depending on mock coordinates)
  const brahmaHour = "04:24 AM - 05:12 AM";
  const rahuHourStart = (d.getDay() * 1.5 + 7) % 12 + 1;
  const rahuHourEnd = rahuHourStart + 1.5;
  const formattedRahu = `${Math.floor(rahuHourStart).toString().padStart(2, "0")}:30 PM - ${Math.floor(rahuHourEnd).toString().padStart(2, "0")}:00 PM`;

  const favorableDirections = d.getDay() === 0 || d.getDay() === 3 || d.getDay() === 4 
    ? "East and Northeast (highly auspicious today)" 
    : "North and West (bring inner tranquility)";

  return {
    gregorianDate: d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    sakaDate: `Shravan, Vikrama Samvat ${sakaYear + 135} / Saka Samvat ${sakaYear}`,
    tithi: `${tithis[tithiIndex]} (${paksha})`,
    nakshatra: nakshatras[nakshatraIndex],
    yoga: yogas[yogaIndex],
    brahmaMuhurta: brahmaHour,
    rahuKaal: `${formattedRahu} (exercise calmness during this window)`,
    favorableDirections
  };
}
