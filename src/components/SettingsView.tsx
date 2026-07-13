import React, { useState } from "react";
import { Settings, ShieldAlert, Sparkles, User, Key, Check, Info } from "lucide-react";
import { User as UserType } from "../types";

interface SettingsViewProps {
  user: UserType;
  onUpdateProfile: (updates: Partial<UserType>) => Promise<boolean>;
  onChangePassword: (oldPw: string, newPw: string) => Promise<{ success: boolean; error?: string }>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  onUpdateProfile,
  onChangePassword
}) => {
  // Profile edits
  const [displayName, setDisplayName] = useState(user.displayName);
  const [avatarSeed, setAvatarSeed] = useState(user.username);
  const [playbackQuality, setPlaybackQuality] = useState(user.playbackQuality);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password change
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(false);
    setProfileError(null);

    const avatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}`;
    const success = await onUpdateProfile({
      displayName,
      avatarUrl,
      playbackQuality
    });

    if (success) {
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } else {
      setProfileError("Could not update profile details.");
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSuccess(false);
    setPwError(null);

    if (newPassword !== confirmPassword) {
      setPwError("New password and confirmation do not match.");
      return;
    }

    if (newPassword.length < 4) {
      setPwError("Password must be at least 4 characters long.");
      return;
    }

    const res = await onChangePassword(oldPassword, newPassword);
    if (res.success) {
      setPwSuccess(true);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPwSuccess(false), 3000);
    } else {
      setPwError(res.error || "Failed to change password.");
    }
  };

  const liveAvatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}`;

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in text-white pb-12 pt-4">
      {/* Title Header */}
      <div className="flex items-center space-x-3 pb-3 border-b border-slate-800">
        <div className="p-2.5 bg-violet-600/20 text-violet-400 rounded-xl">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Account Settings & Preferences</h2>
          <p className="text-xs text-slate-500 mt-0.5">Configure your music streaming quality, security, and profile identity</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Column 1: Profile Customizer */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold flex items-center space-x-2 mb-4">
              <User className="w-4 h-4 text-violet-500" />
              <span>Identity & Playback</span>
            </h3>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              {/* Avatar Live Preview */}
              <div className="flex items-center space-x-4 p-3 bg-slate-950 rounded-xl border border-slate-850">
                <img
                  id="settings-avatar-preview"
                  src={liveAvatarUrl}
                  alt="Live Avatar"
                  className="w-14 h-14 rounded-xl bg-slate-800 border border-slate-800 object-cover shrink-0"
                />
                <div className="flex-1 space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    Avatar Seed Preview
                  </label>
                  <input
                    id="settings-avatar-seed"
                    type="text"
                    value={avatarSeed}
                    onChange={(e) => setAvatarSeed(e.target.value)}
                    placeholder="Enter seed to swap avatar..."
                    className="w-full bg-slate-900 border border-slate-800 focus:border-violet-600 rounded-lg px-2.5 py-1 text-xs focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Display Name
                </label>
                <input
                  id="settings-display-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-lg px-3 py-2 text-sm focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Streaming Quality
                </label>
                <select
                  id="settings-quality-select"
                  value={playbackQuality}
                  onChange={(e) => setPlaybackQuality(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-lg px-3 py-2 text-sm focus:outline-none transition-colors"
                >
                  <option value="high">High Fidelity (320kbps Atmos)</option>
                  <option value="medium">Medium Fidelity (192kbps Standard)</option>
                  <option value="low">Data Saver (96kbps Low Bandwidth)</option>
                </select>
              </div>

              {profileSuccess && (
                <div id="settings-profile-success" className="flex items-center space-x-2 text-emerald-400 text-xs bg-emerald-950/20 border border-emerald-900/30 p-3 rounded-lg">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Profile settings updated successfully.</span>
                </div>
              )}

              {profileError && (
                <div className="flex items-center space-x-2 text-red-400 text-xs bg-red-950/20 border border-red-900/30 p-3 rounded-lg">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}

              <button
                id="settings-profile-save-btn"
                type="submit"
                className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 rounded-xl text-sm font-bold shadow-md shadow-violet-600/10 active:scale-98 transition-all"
              >
                Save Profile Changes
              </button>
            </form>
          </div>
        </div>

        {/* Column 2: Password Security Form */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold flex items-center space-x-2 mb-4">
              <Key className="w-4 h-4 text-violet-500" />
              <span>Security & Password</span>
            </h3>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Current Password
                </label>
                <input
                  id="settings-old-password"
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter current password..."
                  className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-lg px-3 py-2 text-sm focus:outline-none transition-colors placeholder-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <input
                  id="settings-new-password"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 4 characters..."
                  className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-lg px-3 py-2 text-sm focus:outline-none transition-colors placeholder-slate-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <input
                  id="settings-confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password..."
                  className="w-full bg-slate-950 border border-slate-850 focus:border-violet-600 rounded-lg px-3 py-2 text-sm focus:outline-none transition-colors placeholder-slate-700"
                />
              </div>

              {pwSuccess && (
                <div id="settings-pw-success" className="flex items-center space-x-2 text-emerald-400 text-xs bg-emerald-950/20 border border-emerald-900/30 p-3 rounded-lg">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Password updated successfully.</span>
                </div>
              )}

              {pwError && (
                <div id="settings-pw-error" className="flex items-center space-x-2 text-red-400 text-xs bg-red-950/20 border border-red-900/30 p-3 rounded-lg">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{pwError}</span>
                </div>
              )}

              <button
                id="settings-pw-save-btn"
                type="submit"
                className="w-full py-2.5 bg-slate-850 hover:bg-slate-800 rounded-xl text-sm font-bold border border-slate-750 hover:text-white active:scale-98 transition-all"
              >
                Change Secure Password
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* System info details card */}
      <div className="bg-slate-900/40 rounded-2xl border border-slate-800/40 p-4 flex items-start space-x-3">
        <Info className="w-5 h-5 text-violet-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs text-slate-500 leading-relaxed">
          <p className="font-semibold text-slate-400">System Information</p>
          <p>
            Connected to Melodia AI Gateway on Port 3000. Under the hood, this application uses a full-stack Node/Express container with dynamic client routing, local JSON DB-caching, and Google’s state-of-the-art <strong>Gemini 3.5 Flash</strong> model for smart cloud metadata parsing.
          </p>
        </div>
      </div>
    </div>
  );
};
export default SettingsView;
