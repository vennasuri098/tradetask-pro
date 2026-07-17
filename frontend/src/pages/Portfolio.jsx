import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { User, Mail, Phone, Calendar, ShieldCheck, KeyRound, Settings, Info, LogOut, Loader2, Moon, Sun, ArrowRight } from 'lucide-react';

export const Portfolio = () => {
  const { user, updateProfile, changeUserPassword, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const { showToast } = useToast();

  // Settings view toggle states
  const [activeTab, setActiveTab] = useState('settings'); // settings, edit_profile, change_pass, about_contact
  
  // Edit Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Notifications toggle placeholder
  const [notifyOnNewTask, setNotifyOnNewTask] = useState(true);
  const [notifyOnStatusChange, setNotifyOnStatusChange] = useState(true);

  if (!user) return null;

  // Handle Edit Profile
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name) {
      showToast('Name is required', 'warning');
      return;
    }

    setIsUpdatingProfile(true);
    try {
      await updateProfile({ name, mobile, profilePicture });
      showToast('Profile updated successfully!', 'success');
      setActiveTab('settings');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Handle Change Password
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('All fields are required', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'warning');
      return;
    }
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters long', 'warning');
      return;
    }

    setIsChangingPassword(true);
    try {
      await changeUserPassword(currentPassword, newPassword);
      showToast('Password changed successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setActiveTab('settings');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Calculate completion percentage
  const completionPercentage = user.totalAssigned > 0 
    ? Math.round((user.tasksCompleted / user.totalAssigned) * 100) 
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24 space-y-6">
      
      {/* Portfolio Card Header */}
      <section className="p-6 rounded-3xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-md flex flex-col md:flex-row items-center gap-6 justify-between transition-card">
        <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
          {/* Avatar Picture */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brandBlue to-emerald-400 flex items-center justify-center text-white font-extrabold text-3xl border-4 border-gray-100 dark:border-darkBorder shadow-lg overflow-hidden shrink-0">
            {profilePicture ? (
              <img src={profilePicture} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center justify-center md:justify-start gap-1.5">
              {user.name}
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-brandBlue bg-brandBlue/10 px-2 py-0.5 rounded">
                {user.role}
              </span>
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 shrink-0" /> {user.email}
            </p>
            <p className="text-[10px] text-gray-400 font-semibold flex items-center justify-center md:justify-start gap-1">
              <Calendar className="w-3.5 h-3.5 shrink-0" /> Joined {new Date(user.createdAt).toLocaleDateString()}
            </p>
            <p className="text-[9px] text-gray-400 font-mono">ID: {user.id}</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-500/30 text-red-500 font-bold text-xs hover:bg-red-500/10 active:scale-95 transition-all shadow-sm"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </section>

      {/* Stats Cards Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Total Assigned */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center transition-card">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Total Assigned</span>
          <span className="text-xl font-extrabold text-gray-800 dark:text-white">{user.totalAssigned || 0}</span>
        </div>

        {/* Tasks Completed */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center transition-card">
          <span className="text-[10px] font-bold text-brandGreen uppercase tracking-wider block mb-1">Completed</span>
          <span className="text-xl font-extrabold text-brandGreen">{user.tasksCompleted || 0}</span>
        </div>

        {/* Completion Rate */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center transition-card">
          <span className="text-[10px] font-bold text-brandBlue uppercase tracking-wider block mb-1">Completion %</span>
          <span className="text-xl font-extrabold text-brandBlue">{completionPercentage}%</span>
        </div>

        {/* Reward Points */}
        <div className="p-4 rounded-2xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-sm text-center transition-card">
          <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider block mb-1">Reward Points</span>
          <span className="text-xl font-extrabold text-amber-500 flex items-center justify-center gap-0.5">
            🪙 {user.rewards || 0}
          </span>
        </div>

      </section>

      {/* Tabs Navigation */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 text-xs font-bold">
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-1.5 px-4 py-3 border-b-2 transition-all ${
            activeTab === 'settings'
              ? 'border-brandBlue text-brandBlue'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Settings className="w-4 h-4" /> Settings
        </button>
        <button
          onClick={() => {
            setActiveTab('edit_profile');
            setName(user.name);
            setMobile(user.mobile);
            setProfilePicture(user.profilePicture);
          }}
          className={`flex items-center gap-1.5 px-4 py-3 border-b-2 transition-all ${
            activeTab === 'edit_profile'
              ? 'border-brandBlue text-brandBlue'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <User className="w-4 h-4" /> Edit Profile
        </button>
        <button
          onClick={() => setActiveTab('change_pass')}
          className={`flex items-center gap-1.5 px-4 py-3 border-b-2 transition-all ${
            activeTab === 'change_pass'
              ? 'border-brandBlue text-brandBlue'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <KeyRound className="w-4 h-4" /> Password
        </button>
        <button
          onClick={() => setActiveTab('about_contact')}
          className={`flex items-center gap-1.5 px-4 py-3 border-b-2 transition-all ${
            activeTab === 'about_contact'
              ? 'border-brandBlue text-brandBlue'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Info className="w-4 h-4" /> About & Contact
        </button>
      </div>

      {/* Tab Panels */}
      <div className="p-6 rounded-3xl bg-white dark:bg-darkCard border border-gray-100 dark:border-darkBorder shadow-md">
        
        {/* Tab 1: Settings */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">General Settings</h3>
            
            <div className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
              {/* Dark mode toggle */}
              <div className="flex items-center justify-between py-3">
                <div>
                  <span className="font-bold text-gray-800 dark:text-gray-100">Dark Mode Theme</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Toggle between dark and light dashboards.</p>
                </div>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-xl bg-gray-50 dark:bg-darkBg text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-800 hover:scale-105 transition-all"
                >
                  {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>

              {/* Notification Toggles */}
              <div className="flex items-center justify-between py-3">
                <div>
                  <span className="font-bold text-gray-800 dark:text-gray-100">New Task Notifications</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Alert me when the administrator assigns new tasks.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifyOnNewTask}
                  onChange={(e) => setNotifyOnNewTask(e.target.checked)}
                  className="w-4 h-4 text-brandBlue focus:ring-brandBlue border-gray-300 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <span className="font-bold text-gray-800 dark:text-gray-100">Review Status Updates</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Notify me when my proofs are approved or rejected.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifyOnStatusChange}
                  onChange={(e) => setNotifyOnStatusChange(e.target.checked)}
                  className="w-4 h-4 text-brandBlue focus:ring-brandBlue border-gray-300 rounded cursor-pointer"
                />
              </div>

              {/* Privacy/Language */}
              <div className="flex items-center justify-between py-3">
                <div>
                  <span className="font-bold text-gray-800 dark:text-gray-100">System Language</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">Standard displaying language.</p>
                </div>
                <span className="text-gray-400 font-semibold">English (US)</span>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <span className="font-bold text-gray-800 dark:text-gray-100">Two-Factor Authentication (2FA)</span>
                  <p className="text-[10px] text-gray-400 mt-0.5">OTP verification will be enforced on login.</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  <ShieldCheck className="w-3.5 h-3.5" /> Enforced (OTP)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Edit Profile Form */}
        {activeTab === 'edit_profile' && (
          <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white mb-4">Edit Profile Details</h3>
            
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue"
              />
            </div>

            {/* Mobile */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Mobile Number</label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue"
                placeholder="+1 (555) 000-0000"
              />
            </div>

            {/* Profile Picture Link */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Profile Image Link</label>
              <input
                type="url"
                value={profilePicture}
                onChange={(e) => setProfilePicture(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue"
                placeholder="https://example.com/image.png"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="inline-flex items-center justify-center py-2.5 px-6 rounded-xl text-xs font-bold text-white bg-brandBlue hover:bg-brandBlue/90 disabled:opacity-50 transition-all cursor-pointer shadow transform active:scale-95"
            >
              {isUpdatingProfile ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : 'Save Profile Changes'}
            </button>
          </form>
        )}

        {/* Tab 3: Change Password Form */}
        {activeTab === 'change_pass' && (
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white mb-4">Change Password</h3>
            
            {/* Current Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue"
                placeholder="••••••••"
              />
            </div>

            {/* New Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">New Password (Min 6 characters)</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue"
                placeholder="••••••••"
              />
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-darkBg text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brandBlue"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="inline-flex items-center justify-center py-2.5 px-6 rounded-xl text-xs font-bold text-white bg-brandBlue hover:bg-brandBlue/90 disabled:opacity-50 transition-all cursor-pointer shadow transform active:scale-95"
            >
              {isChangingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : 'Update Password'}
            </button>
          </form>
        )}

        {/* Tab 4: About Us and Contact Details */}
        {activeTab === 'about_contact' && (
          <div className="space-y-6 text-xs leading-relaxed">
            
            {/* About */}
            <div className="space-y-2">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">About TradeTask Pro</h3>
              <p className="text-gray-500 dark:text-gray-400 font-medium">
                Our Trading Task Management Platform helps users complete trading-related learning activities while tracking their performance through a secure and user-friendly dashboard.
              </p>
            </div>

            {/* Contact */}
            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Support & Contact Info</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                <div>
                  <strong className="text-gray-700 dark:text-gray-200 block mb-0.5">Email Support</strong>
                  <span>support@tradetaskpro.com</span>
                </div>
                <div>
                  <strong className="text-gray-700 dark:text-gray-200 block mb-0.5">Mobile Support</strong>
                  <span>+1 (800) 555-TRADE (8723)</span>
                </div>
                <div>
                  <strong className="text-gray-700 dark:text-gray-200 block mb-0.5">Main Website</strong>
                  <span>https://www.tradetaskpro.com</span>
                </div>
                <div>
                  <strong className="text-gray-700 dark:text-gray-200 block mb-0.5">Operating Hours</strong>
                  <span>Monday - Friday, 09:00 - 17:00 EST</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
export default Portfolio;
