import React, { createContext, useContext, useState, useEffect } from "react";
import {
  User,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  TwitterAuthProvider,
  OAuthProvider,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  writeBatch
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "../firebase";
import { SadhanaItem } from "../types";
import { DEFAULT_SADHANA_ITEMS } from "../data";

interface JapaLog {
  date: string;
  mantra: string;
  rounds: number;
}

export interface SadhanaHistoryLog {
  date: string;
  percentage: number;
  completedCount: number;
  totalCount: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  streakCount: number;
  totalPoints: number;
  completedMalas: number;
  currentBeads: number;
  sadhanaList: SadhanaItem[];
  historyLogs: JapaLog[];
  sadhanaHistoryLogs: SadhanaHistoryLog[];
  signInWithProvider: (providerName: "google" | "microsoft" | "facebook" | "twitter") => Promise<void>;
  logOut: () => Promise<void>;
  adjustSadhanaProgress: (id: string, amount: number) => Promise<void>;
  toggleSadhanaComplete: (id: string) => Promise<void>;
  addCustomSadhana: (name: string, category: "Dhyana" | "Japa" | "Svadhyaya" | "Seva" | "Prarthana", target: number, unit: string) => Promise<void>;
  deleteSadhanaItem: (id: string) => Promise<void>;
  resetDailyRound: () => Promise<void>;
  incrementJapaBead: (soundPitch: number, mantraName: string) => Promise<void>;
  resetJapaCounter: () => Promise<void>;
  clearJapaHistoryLogs: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Synced state values
  const [streakCount, setStreakCount] = useState(3);
  const [totalPoints, setTotalPoints] = useState(120);
  const [completedMalas, setCompletedMalas] = useState(0);
  const [currentBeads, setCurrentBeads] = useState(0);
  const [sadhanaList, setSadhanaList] = useState<SadhanaItem[]>([]);
  const [historyLogs, setHistoryLogs] = useState<JapaLog[]>([]);
  const [sadhanaHistoryLogs, setSadhanaHistoryLogs] = useState<SadhanaHistoryLog[]>([]);

  // Sound Synth Helper for feedback chime in Japa module
  const playBeadChime = (pitch: number, isMajorGong = false) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      if (isMajorGong) {
        osc.type = "sine";
        osc.frequency.setValueAtTime(pitch / 2, ctx.currentTime);
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(pitch * 1.5, ctx.currentTime);
        
        gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.0);
        gain2.gain.setValueAtTime(0.15, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);

        osc.start(0);
        osc2.start(0);
        osc.stop(ctx.currentTime + 3.2);
        osc2.stop(ctx.currentTime + 2.2);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(pitch, ctx.currentTime);
        const subOsc = ctx.createOscillator();
        const subGain = ctx.createGain();
        subOsc.connect(subGain);
        subGain.connect(ctx.destination);
        subOsc.type = "triangle";
        subOsc.frequency.setValueAtTime(pitch * 2, ctx.currentTime);

        gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        subGain.gain.setValueAtTime(0.05, ctx.currentTime);
        subGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

        osc.start(0);
        subOsc.start(0);
        osc.stop(ctx.currentTime + 0.6);
        subOsc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      // Audio context ignore
    }
  };

  // 1. Initial State Resolution & Listeners
  useEffect(() => {
    let unsubStats: (() => void) | null = null;
    let unsubSadhana: (() => void) | null = null;
    let unsubHistory: (() => void) | null = null;
    let unsubSadhanaHistory: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      // Clean up existing remote listeners
      if (unsubStats) unsubStats();
      if (unsubSadhana) unsubSadhana();
      if (unsubHistory) unsubHistory();
      if (unsubSadhanaHistory) unsubSadhanaHistory();

      if (currentUser) {
        const userId = currentUser.uid;
        
        // Ensure private info and user seeds are in place
        const statsRef = doc(db, "users", userId, "public", "stats");
        const privateRef = doc(db, "users", userId, "private", "info");

        try {
          const statsSnap = await getDoc(statsRef);
          if (!statsSnap.exists()) {
            // Seed User Profile Records using either current local storage or defaults
            const localStreak = parseInt(localStorage.getItem("sanatani_streak") || "3", 10);
            const localPoints = parseInt(localStorage.getItem("sanatani_points") || "120", 10);
            const localMalas = parseInt(localStorage.getItem("sanatani_japa_malas") || "0", 10);
            const localBeads = parseInt(localStorage.getItem("sanatani_japa_bead") || "0", 10);

            // Fetch local sadhana items
            let localSadhana: SadhanaItem[] = DEFAULT_SADHANA_ITEMS;
            const savedSadhana = localStorage.getItem("sanatani_sadhana");
            if (savedSadhana) {
              try {
                localSadhana = JSON.parse(savedSadhana);
              } catch (e) {}
            }

            // Batch write seed profile
            const batch = writeBatch(db);
            const verified = currentUser.emailVerified || false;
            
            // 1. Save Private Info (verified email checks strictly requested in rules)
            batch.set(privateRef, {
              email: currentUser.email || `${userId}@unverified.com`,
              displayName: currentUser.displayName || "Sanatani Contemplator",
              photoURL: currentUser.photoURL || "",
              authProvider: currentUser.providerData[0]?.providerId || "google.com",
              userId
            });

            // 2. Save Public Stats
            batch.set(statsRef, {
              streakCount: localStreak,
              totalPoints: localPoints,
              completedMalas: localMalas,
              currentBeads: localBeads,
              userId,
              updatedAt: new Date().toISOString()
            });

            // 3. Save Sadhana Items inside subcollection
            localSadhana.forEach((item) => {
              const itemRef = doc(db, "users", userId, "sadhana", item.id);
              batch.set(itemRef, {
                ...item,
                userId,
                updatedAt: new Date().toISOString()
              });
            });

            await batch.commit();
          }

          // Setup dynamic subcollection listeners
          unsubStats = onSnapshot(statsRef, (docSnap) => {
            if (docSnap.exists()) {
              const d = docSnap.data();
              setStreakCount(d.streakCount || 0);
              setTotalPoints(d.totalPoints || 0);
              setCompletedMalas(d.completedMalas || 0);
              setCurrentBeads(d.currentBeads || 0);
            }
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${userId}/public/stats`);
          });

          unsubSadhana = onSnapshot(collection(db, "users", userId, "sadhana"), (colSnap) => {
            const list: SadhanaItem[] = [];
            colSnap.forEach((docSnap) => {
              list.push(docSnap.data() as SadhanaItem);
            });
            // Keep items consistent
            setSadhanaList(list.sort((a, b) => a.id.localeCompare(b.id)));
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${userId}/sadhana`);
          });

          unsubHistory = onSnapshot(collection(db, "users", userId, "japaHistory"), (colSnap) => {
            const logs: JapaLog[] = [];
            colSnap.forEach((docSnap) => {
              logs.push(docSnap.data() as JapaLog);
            });
            setHistoryLogs(logs.slice(0, 10)); // Keep premium recent history
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${userId}/japaHistory`);
          });

          unsubSadhanaHistory = onSnapshot(collection(db, "users", userId, "sadhanaHistory"), (colSnap) => {
            const logs: SadhanaHistoryLog[] = [];
            colSnap.forEach((docSnap) => {
              logs.push(docSnap.data() as SadhanaHistoryLog);
            });
            setSadhanaHistoryLogs(logs);
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${userId}/sadhanaHistory`);
          });

        } catch (error) {
          console.error("Firestore initialization fail gracefully:", error);
        }

      } else {
        // Fallback to localStorage if guest
        const savedSadhana = localStorage.getItem("sanatani_sadhana");
        setSadhanaList(savedSadhana ? JSON.parse(savedSadhana) : DEFAULT_SADHANA_ITEMS);

        const savedStreak = localStorage.getItem("sanatani_streak");
        setStreakCount(savedStreak ? parseInt(savedStreak, 10) : 3);

        const savedPoints = localStorage.getItem("sanatani_points");
        setTotalPoints(savedPoints ? parseInt(savedPoints, 10) : 120);

        const savedMalas = localStorage.getItem("sanatani_japa_malas");
        setCompletedMalas(savedMalas ? parseInt(savedMalas, 10) : 0);

        const savedBead = localStorage.getItem("sanatani_japa_bead");
        setCurrentBeads(savedBead ? parseInt(savedBead, 10) : 0);

        const savedHistory = localStorage.getItem("sanatani_japa_history");
        setHistoryLogs(savedHistory ? JSON.parse(savedHistory) : []);

        const savedSadhanaHistory = localStorage.getItem("sanatani_sadhana_history");
        setSadhanaHistoryLogs(savedSadhanaHistory ? JSON.parse(savedSadhanaHistory) : []);
      }

      setLoading(false);
    });

    return () => {
      unsubAuth();
      if (unsubStats) unsubStats();
      if (unsubSadhana) unsubSadhana();
      if (unsubHistory) unsubHistory();
      if (unsubSadhanaHistory) unsubSadhanaHistory();
    };
  }, []);

  // Sync state helpers to handle LocalStorage fallback
  const syncLocalSadhana = (updated: SadhanaItem[]) => {
    setSadhanaList(updated);
    localStorage.setItem("sanatani_sadhana", JSON.stringify(updated));

    // Recalculate guest points
    const completedItems = updated.filter(item => item.completed || item.progress >= item.target).length;
    const newPoints = 120 + completedItems * 15;
    setTotalPoints(newPoints);
    localStorage.setItem("sanatani_points", newPoints.toString());
    window.dispatchEvent(new CustomEvent("sadhana-sync"));
  };

  // Save today's Sadhana progress log
  const saveSadhanaHistoryEntry = async (percentage: number, completedCount: number, totalCount: number) => {
    const today = new Date();
    // Timezone safe local ISO date (e.g., "2026-06-14")
    const tzOffset = today.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(today.getTime() - tzOffset)).toISOString();
    const todayStr = localISOTime.split("T")[0];

    if (user) {
      try {
        const historyDocRef = doc(db, "users", user.uid, "sadhanaHistory", todayStr);
        await setDoc(historyDocRef, {
          date: todayStr,
          percentage,
          completedCount,
          totalCount,
          userId: user.uid,
          updatedAt: new Date().toISOString()
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/sadhanaHistory/${todayStr}`);
      }
    } else {
      const savedSadhanaHistory = localStorage.getItem("sanatani_sadhana_history");
      let currentHistory = savedSadhanaHistory ? JSON.parse(savedSadhanaHistory) : [];
      
      const newEntry = {
        date: todayStr,
        percentage,
        completedCount,
        totalCount,
        userId: "guest",
        updatedAt: new Date().toISOString()
      };

      const index = currentHistory.findIndex((x: any) => x.date === todayStr);
      if (index >= 0) {
        currentHistory[index] = newEntry;
      } else {
        currentHistory.push(newEntry);
      }
      setSadhanaHistoryLogs(currentHistory);
      localStorage.setItem("sanatani_sadhana_history", JSON.stringify(currentHistory));
    }
  };

  // Passive synchronization: watch current sadhana list changes and update today's log 
  useEffect(() => {
    if (loading || sadhanaList.length === 0) return;

    const completed = sadhanaList.filter(item => item.completed || item.progress >= item.target).length;
    const total = sadhanaList.length;
    const pct = Math.round((completed / total) * 100);

    const today = new Date();
    const tzOffset = today.getTimezoneOffset() * 60000;
    const todayStr = (new Date(today.getTime() - tzOffset)).toISOString().split("T")[0];

    const todayLog = sadhanaHistoryLogs.find(x => x.date === todayStr);
    if (!todayLog || todayLog.percentage !== pct || todayLog.completedCount !== completed || todayLog.totalCount !== total) {
      const timer = setTimeout(() => {
        saveSadhanaHistoryEntry(pct, completed, total);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [sadhanaList, user, loading]);

  // 2. Auth Actions: Social providers supported dynamically
  const signInWithProvider = async (providerName: "google" | "microsoft" | "facebook" | "twitter") => {
    try {
      let authProvider;
      if (providerName === "google") {
        authProvider = new GoogleAuthProvider();
      } else if (providerName === "microsoft") {
        authProvider = new OAuthProvider("microsoft.com");
      } else if (providerName === "facebook") {
        authProvider = new FacebookAuthProvider();
      } else {
        authProvider = new TwitterAuthProvider();
      }

      await signInWithPopup(auth, authProvider);
    } catch (error) {
      console.error(`Sign in with ${providerName} failed:`, error);
      throw error;
    }
  };

  const logOut = async () => {
    await signOut(auth);
  };

  // 3. Daily Sadhana Tracker Actions
  const adjustSadhanaProgress = async (id: string, amount: number) => {
    if (user) {
      try {
        const item = sadhanaList.find((x) => x.id === id);
        if (item) {
          const newProgress = Math.max(0, Math.min(item.target, item.progress + amount));
          const completed = newProgress >= item.target;
          
          await updateDoc(doc(db, "users", user.uid, "sadhana", id), {
            progress: newProgress,
            completed,
            updatedAt: new Date().toISOString()
          });

          // Trigger local state updates of points based on current list state
          const updatedList = sadhanaList.map((x) => x.id === id ? { ...x, progress: newProgress, completed } : x);
          const completedCount = updatedList.filter(x => x.completed).length;
          await updateDoc(doc(db, "users", user.uid, "public", "stats"), {
            totalPoints: 120 + completedCount * 15,
            updatedAt: new Date().toISOString()
          });
          window.dispatchEvent(new CustomEvent("sadhana-sync"));
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/sadhana/${id}`);
      }
    } else {
      const updated = sadhanaList.map(item => {
        if (item.id === id) {
          const newProgress = Math.max(0, Math.min(item.target, item.progress + amount));
          return { ...item, progress: newProgress, completed: newProgress >= item.target };
        }
        return item;
      });
      syncLocalSadhana(updated);
    }
  };

  const toggleSadhanaComplete = async (id: string) => {
    if (user) {
      try {
        const item = sadhanaList.find((x) => x.id === id);
        if (item) {
          const completed = !item.completed;
          const progress = completed ? item.target : 0;

          await updateDoc(doc(db, "users", user.uid, "sadhana", id), {
            completed,
            progress,
            updatedAt: new Date().toISOString()
          });

          const updatedList = sadhanaList.map((x) => x.id === id ? { ...x, completed, progress } : x);
          const completedCount = updatedList.filter(x => x.completed).length;
          await updateDoc(doc(db, "users", user.uid, "public", "stats"), {
            totalPoints: 120 + completedCount * 15,
            updatedAt: new Date().toISOString()
          });
          window.dispatchEvent(new CustomEvent("sadhana-sync"));
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/sadhana/${id}`);
      }
    } else {
      const updated = sadhanaList.map(item => {
        if (item.id === id) {
          const completed = !item.completed;
          return { ...item, completed, progress: completed ? item.target : 0 };
        }
        return item;
      });
      syncLocalSadhana(updated);
    }
  };

  const addCustomSadhana = async (name: string, category: "Dhyana" | "Japa" | "Svadhyaya" | "Seva" | "Prarthana", target: number, unit: string) => {
    const id = `custom-${Date.now()}`;
    const newItem: SadhanaItem = {
      id,
      name,
      category,
      progress: 0,
      target,
      unit,
      completed: false
    };

    if (user) {
      try {
        await setDoc(doc(db, "users", user.uid, "sadhana", id), {
          ...newItem,
          userId: user.uid,
          updatedAt: new Date().toISOString()
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}/sadhana/${id}`);
      }
    } else {
      syncLocalSadhana([...sadhanaList, newItem]);
    }
  };

  const deleteSadhanaItem = async (id: string) => {
    if (user) {
      try {
        await deleteDoc(doc(db, "users", user.uid, "sadhana", id));
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, `users/${user.uid}/sadhana/${id}`);
      }
    } else {
      syncLocalSadhana(sadhanaList.filter(item => item.id !== id));
    }
  };

  const resetDailyRound = async () => {
    if (user) {
      try {
        const batch = writeBatch(db);
        sadhanaList.forEach((item) => {
          batch.update(doc(db, "users", user.uid, "sadhana", item.id), {
            progress: 0,
            completed: false,
            updatedAt: new Date().toISOString()
          });
        });
        
        batch.update(doc(db, "users", user.uid, "public", "stats"), {
          streakCount: streakCount + 1,
          totalPoints: 120,
          updatedAt: new Date().toISOString()
        });

        await batch.commit();
        window.dispatchEvent(new CustomEvent("sadhana-sync"));
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/sadhana`);
      }
    } else {
      const updated = sadhanaList.map(item => ({ ...item, progress: 0, completed: false }));
      syncLocalSadhana(updated);
      const newStreak = streakCount + 1;
      setStreakCount(newStreak);
      localStorage.setItem("sanatani_streak", newStreak.toString());
    }
  };

  // 4. Japa Mala Beads Actions
  const incrementJapaBead = async (soundPitch: number, mantraName: string) => {
    const nextBeads = currentBeads + 1;
    playBeadChime(soundPitch);

    // Sync sadhana tracker automatically for the "Japa" category
    const targetId = sadhanaList.find(x => x.category === "Japa" || x.id === "sadhana-3")?.id;
    if (targetId) {
      await adjustSadhanaProgress(targetId, 1);
    }

    if (nextBeads >= 108) {
      // Completed one loop
      const nextMalas = completedMalas + 1;
      playBeadChime(soundPitch, true);

      const logId = `log-${Date.now()}`;
      const newLogObj = {
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
        mantra: mantraName,
        rounds: 1,
        userId: user?.uid || "guest",
        createdAt: new Date().toISOString()
      };

      if (user) {
        try {
          const batch = writeBatch(db);
          batch.update(doc(db, "users", user.uid, "public", "stats"), {
            currentBeads: 0,
            completedMalas: nextMalas,
            updatedAt: new Date().toISOString()
          });
          batch.set(doc(db, "users", user.uid, "japaHistory", logId), newLogObj);
          await batch.commit();
        } catch (e) {
          handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/public/stats`);
        }
      } else {
        setCurrentBeads(0);
        setCompletedMalas(nextMalas);
        localStorage.setItem("sanatani_japa_bead", "0");
        localStorage.setItem("sanatani_japa_malas", nextMalas.toString());

        const updatedHistory = [newLogObj, ...historyLogs].slice(0, 10);
        setHistoryLogs(updatedHistory);
        localStorage.setItem("sanatani_japa_history", JSON.stringify(updatedHistory));
      }
    } else {
      if (user) {
        try {
          await updateDoc(doc(db, "users", user.uid, "public", "stats"), {
            currentBeads: nextBeads,
            updatedAt: new Date().toISOString()
          });
        } catch (e) {
          handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/public/stats`);
        }
      } else {
        setCurrentBeads(nextBeads);
        localStorage.setItem("sanatani_japa_bead", nextBeads.toString());
      }
    }
  };

  const resetJapaBeads = async () => {
    if (user) {
      try {
        await updateDoc(doc(db, "users", user.uid, "public", "stats"), {
          currentBeads: 0,
          updatedAt: new Date().toISOString()
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/public/stats`);
      }
    } else {
      setCurrentBeads(0);
      localStorage.setItem("sanatani_japa_bead", "0");
    }
  };

  const clearJapaHistoryLogs = async () => {
    if (user) {
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, "users", user.uid, "public", "stats"), {
          completedMalas: 0,
          updatedAt: new Date().toISOString()
        });
        
        // Deleting logs
        const colRef = collection(db, "users", user.uid, "japaHistory");
        const snaps = await getDocs(colRef);
        snaps.forEach((docSnap) => {
          batch.delete(docSnap.ref);
        });

        await batch.commit();
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/japaHistory`);
      }
    } else {
      setHistoryLogs([]);
      setCompletedMalas(0);
      localStorage.removeItem("sanatani_japa_history");
      localStorage.setItem("sanatani_japa_malas", "0");
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      streakCount,
      totalPoints,
      completedMalas,
      currentBeads,
      sadhanaList,
      historyLogs,
      sadhanaHistoryLogs,
      signInWithProvider,
      logOut,
      adjustSadhanaProgress,
      toggleSadhanaComplete,
      addCustomSadhana,
      deleteSadhanaItem,
      resetDailyRound,
      incrementJapaBead,
      resetJapaCounter: resetJapaBeads,
      clearJapaHistoryLogs
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
