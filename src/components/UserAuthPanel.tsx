import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { LogOut, ShieldAlert, Sparkles, UserCheck, Loader2 } from "lucide-react";

export default function UserAuthPanel() {
  const { user, signInWithProvider, logOut, loading } = useAuth();
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<string | null>(null);

  const handleProviderLogin = async (provider: "google" | "microsoft" | "facebook" | "twitter") => {
    setAuthError(null);
    setAuthLoading(provider);
    try {
      await signInWithProvider(provider);
    } catch (err: any) {
      console.error(err);
      // Give readable, helpful context for unresolved providers on developers' consoles
      let readableMsg = "Authentication cancelled or timed out.";
      if (err.code === "auth/operation-not-allowed") {
        readableMsg = `The ${provider} auth provider is not yet enabled in the Firebase Console. Go to Authentication > Sign-in method and enable it.`;
      } else if (err.message) {
        readableMsg = err.message;
      }
      setAuthError(readableMsg);
    } finally {
      setAuthLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4 bg-mandir-surface border border-mandir-border/60 rounded-2xl">
        <Loader2 className="w-5 h-5 text-saffron-500 animate-spin mr-2" />
        <span className="text-xs font-mono text-saffron-500/80">Refining cloud spiritual connection...</span>
      </div>
    );
  }

  return (
    <div className="bg-mandir-surface rounded-2xl border border-mandir-border p-5 shadow-xl relative overflow-hidden" id="auth-panel-container">
      {/* Background radial accent */}
      <div className="absolute right-0 top-0 w-24 h-24 bg-saffron-500/5 rounded-full blur-xl pointer-events-none" />

      {user ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || "Avatar"}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-xl object-cover border border-saffron-500/35"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-saffron-500/10 border border-saffron-500/35 flex items-center justify-center text-lg text-saffron-400">
                👤
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-[9px] bg-emerald-500/10 text-[#22c55e] border border-emerald-500/20 rounded-full px-2 py-0.5 font-mono uppercase tracking-wider font-semibold flex items-center gap-1">
                  <UserCheck className="w-2.5 h-2.5" /> Synced
                </span>
              </div>
              <h4 className="font-serif text-sm font-semibold text-saffron-100 truncate mt-1">
                {user.displayName || "Spiritual Contemplator"}
              </h4>
              <p className="text-[10px] text-saffron-500/70 font-mono truncate">
                {user.email || "No email verified"}
              </p>
            </div>
          </div>

          <p className="text-[11px] text-[#a8a29e] leading-relaxed">
            Your continuous daily streak metrics, points, and Japa history are linked to your profile and backed up instantly.
          </p>

          <button
            onClick={logOut}
            className="w-full py-2.5 bg-[#140e0b] hover:bg-red-950/10 border border-mandir-border hover:border-red-500/20 text-xs font-mono text-saffron-500 hover:text-red-400 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Disconnect Spiritual Sync
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <h3 className="font-serif text-md text-saffron-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-saffron-500 animate-pulse" /> Secure Your Devotion
            </h3>
            <p className="text-xs text-[#a8a29e] mt-1.5 leading-relaxed font-light">
              Connect your unified credential to backup and synchronize your Sadhana habits, daily streak cycles, and Japa counts permanently in our cloud sanctuary database.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Google Authentication */}
            <button
              onClick={() => handleProviderLogin("google")}
              disabled={authLoading !== null}
              className="flex items-center justify-center gap-2 p-2.5 bg-[#120a06] hover:bg-[#1a100a] text-saffron-300 border border-mandir-border/80 hover:border-saffron-500/30 rounded-xl transition-all cursor-pointer text-xs font-mono font-medium disabled:opacity-50"
            >
              {authLoading === "google" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-saffron-500" />
              ) : (
                <span className="text-sm">🌐</span>
              )}
              Google
            </button>

            {/* Microsoft Authentication */}
            <button
              onClick={() => handleProviderLogin("microsoft")}
              disabled={authLoading !== null}
              className="flex items-center justify-center gap-2 p-2.5 bg-[#120a06] hover:bg-[#1a100a] text-saffron-300 border border-mandir-border/80 hover:border-saffron-500/30 rounded-xl transition-all cursor-pointer text-xs font-mono font-medium disabled:opacity-50"
            >
              {authLoading === "microsoft" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-saffron-500" />
              ) : (
                <span className="text-sm">❖</span>
              )}
              Microsoft
            </button>

            {/* Facebook Authentication */}
            <button
              onClick={() => handleProviderLogin("facebook")}
              disabled={authLoading !== null}
              className="flex items-center justify-center gap-2 p-2.5 bg-[#120a06] hover:bg-[#1a100a] text-saffron-300 border border-mandir-border/80 hover:border-saffron-500/30 rounded-xl transition-all cursor-pointer text-xs font-mono font-medium disabled:opacity-50"
            >
              {authLoading === "facebook" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-saffron-500" />
              ) : (
                <span className="text-sm">📘</span>
              )}
              Facebook
            </button>

            {/* Twitter Authentication */}
            <button
              onClick={() => handleProviderLogin("twitter")}
              disabled={authLoading !== null}
              className="flex items-center justify-center gap-2 p-2.5 bg-[#120a06] hover:bg-[#1a100a] text-saffron-300 border border-mandir-border/80 hover:border-saffron-500/30 rounded-xl transition-all cursor-pointer text-xs font-mono font-medium disabled:opacity-50"
            >
              {authLoading === "twitter" ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-saffron-500" />
              ) : (
                <span className="text-sm">🐦</span>
              )}
              Twitter
            </button>
          </div>

          {authError && (
            <div className="p-3 bg-red-950/10 border border-red-500/20 text-[10px] text-red-400 rounded-xl font-mono leading-relaxed flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-xs mb-0.5">Firebase Provider Notice</p>
                {authError}
              </div>
            </div>
          )}

          <p className="text-[10px] text-saffron-500/50 text-center font-mono italic">
            No password required. Connects securely via official popup dialogs.
          </p>
        </div>
      )}
    </div>
  );
}
