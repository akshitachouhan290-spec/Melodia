import React, { useState } from "react";
import { Disc, Mail, Lock, User, Sparkles, AlertCircle, Eye, EyeOff } from "lucide-react";

interface LoginViewProps {
  onLogin: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  onGoToSignup: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, onGoToSignup }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsSubmitting(true);
    setError(null);

    const res = await onLogin(email, password);
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error || "Invalid credentials.");
    }
  };

  const handleDemoLogin = async () => {
    setEmail("demo@melodia.fm");
    setPassword("melodia2026");
    setIsSubmitting(true);
    setError(null);
    
    // Attempt automatic registration + login for demo to guarantee immediate entry!
    const res = await onLogin("demo@melodia.fm", "melodia2026");
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error || "Failed demo login.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-white">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2 relative z-10">
          <div className="inline-flex p-3 bg-violet-600 rounded-2xl text-white shadow-xl shadow-violet-600/20">
            <Disc className="w-8 h-8 animate-spin-slow" />
          </div>
          <h1 className="text-2xl font-black tracking-wider text-white">MELODIA</h1>
          <p className="text-xs text-slate-400">Stream Cloud Music. Curated by Gemini AI.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {/* Email / Username */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Email or Username
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="login-email"
                type="text"
                required
                placeholder="e.g. demomelodia or demo@melodia.fm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-violet-600 transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-violet-600 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              id="login-error-banner"
              className="flex items-start space-x-2.5 bg-red-950/30 border border-red-900/30 p-3.5 rounded-xl text-red-400 text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            id="login-submit-btn"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-500 rounded-xl font-bold text-sm shadow-lg shadow-violet-600/20 active:scale-98 transition-all"
          >
            {isSubmitting ? "Authenticating..." : "Log In to Melodia"}
          </button>
        </form>

        <div className="relative flex items-center justify-center py-1">
          <div className="border-t border-slate-800 w-full" />
          <span className="absolute bg-slate-900 px-3 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
            OR
          </span>
        </div>

        {/* Demo Fast Entry */}
        <button
          id="login-demo-btn"
          type="button"
          onClick={handleDemoLogin}
          className="w-full flex items-center justify-center space-x-2 py-3 bg-slate-800 hover:bg-slate-750 rounded-xl text-xs font-semibold text-violet-400 hover:text-white border border-slate-750 transition-all active:scale-98"
        >
          <Sparkles className="w-4 h-4 text-violet-400 shrink-0" />
          <span>Bypass Auth via Demo Account</span>
        </button>

        {/* Footer Redirect */}
        <p className="text-center text-xs text-slate-500">
          Don't have an account?{" "}
          <button
            onClick={onGoToSignup}
            className="font-semibold text-violet-400 hover:text-violet-300 hover:underline"
          >
            Create free account
          </button>
        </p>

        {/* Ambient Glow Graphics */}
        <div className="absolute right-0 bottom-0 w-32 h-32 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-0 top-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>
    </div>
  );
};

interface SignupViewProps {
  onSignup: (username: string, email: string, pass: string, name: string) => Promise<{ success: boolean; error?: string }>;
  onGoToLogin: () => void;
}

export const SignupView: React.FC<SignupViewProps> = ({ onSignup, onGoToLogin }) => {
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password) return;

    setIsSubmitting(true);
    setError(null);

    const res = await onSignup(username, email, password, displayName);
    setIsSubmitting(false);

    if (!res.success) {
      setError(res.error || "Signup failed. Try different values.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-white">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 relative z-10">
          <div className="inline-flex p-3 bg-violet-600 rounded-2xl text-white shadow-xl shadow-violet-600/20">
            <Disc className="w-8 h-8 animate-spin-slow" />
          </div>
          <h1 className="text-2xl font-black tracking-wider text-white">CREATE ACCOUNT</h1>
          <p className="text-xs text-slate-400">Join Melodia and unlock AI smart features</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {/* Username */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Pick a Username *
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="signup-username"
                type="text"
                required
                placeholder="e.g. melody_finder"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-violet-600 transition-colors"
              />
            </div>
          </div>

          {/* Display Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Display Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="signup-displayname"
                type="text"
                placeholder="e.g. Clara Wood"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-violet-600 transition-colors"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="signup-email"
                type="email"
                required
                placeholder="e.g. user@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-violet-600 transition-colors"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Choose a Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="signup-password"
                type="password"
                required
                placeholder="At least 4 characters..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-violet-600 transition-colors"
              />
            </div>
          </div>

          {error && (
            <div
              id="signup-error-banner"
              className="flex items-start space-x-2.5 bg-red-950/30 border border-red-900/30 p-3.5 rounded-xl text-red-400 text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            id="signup-submit-btn"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 rounded-xl font-bold text-sm shadow-lg shadow-violet-600/20 active:scale-98 transition-all"
          >
            {isSubmitting ? "Generating Account..." : "Create Free Account"}
          </button>
        </form>

        {/* Footer Redirect */}
        <p className="text-center text-xs text-slate-500">
          Already registered?{" "}
          <button
            onClick={onGoToLogin}
            className="font-semibold text-violet-400 hover:text-violet-300 hover:underline"
          >
            Log in to account
          </button>
        </p>

        {/* Ambient Glows */}
        <div className="absolute right-0 top-0 w-32 h-32 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-0 bottom-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      </div>
    </div>
  );
};
