import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { Bell, Sun, Moon, ShieldAlert, Award, Check } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const Header = () => {
  const { user, apiFetch, isAdmin, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const unreadCount = notifications.filter(n => !n.read).length;

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await apiFetch('/api/notifications');
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err.message);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds for live updates
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Click outside to close notification dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async () => {
    try {
      const data = await apiFetch('/api/notifications/read', { method: 'PUT' });
      if (data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        showToast('All notifications marked as read', 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/80 dark:bg-darkBg/80 backdrop-blur-md border-b border-gray-200 dark:border-darkBorder transition-all duration-300">
      <div className="max-w-6xl mx-auto flex items-center justify-between h-16 px-4">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brandBlue to-emerald-400 flex items-center justify-center text-white font-extrabold text-xl shadow-lg transition-transform group-hover:scale-105">
            T
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
            TradeTask<span className="text-emerald-500 font-semibold text-lg ml-0.5">Pro</span>
          </span>
        </Link>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          
          {/* User Reward Points badge */}
          {user && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-yellow-500/30 text-amber-600 dark:text-yellow-400 font-bold text-xs shadow-sm">
              <Award className="w-4 h-4 text-amber-500" />
              <span>{user.rewards || 0} pts</span>
            </div>
          )}

          {/* Admin Dashboard Quick Access */}
          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 font-bold text-xs transition-colors"
              title="Admin Panel"
            >
              <ShieldAlert className="w-4 h-4" />
              <span className="hidden sm:inline">Admin Panel</span>
            </Link>
          )}

          {/* Light/Dark mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-darkCard transition-colors"
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Notifications Panel */}
          {user && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  fetchNotifications();
                }}
                className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-darkCard transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-5 h-5 bg-brandRed text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce shadow">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Dropdown Card */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-darkCard rounded-2xl border border-gray-200 dark:border-darkBorder shadow-2xl overflow-hidden animate-fade-in z-50">
                  <div className="p-3 bg-gray-50 dark:bg-darkBg/50 border-b border-gray-100 dark:border-darkBorder flex items-center justify-between">
                    <span className="font-bold text-sm text-gray-700 dark:text-gray-300">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAsRead}
                        className="text-xs text-brandBlue hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Check className="w-3.5 h-3.5" /> Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto no-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-xs text-gray-400">
                        No notifications yet
                      </div>
                    ) : (
                      notifications.map((notif) => {
                        let dotColor = 'bg-brandBlue';
                        if (notif.type === 'success') dotColor = 'bg-brandGreen';
                        if (notif.type === 'danger') dotColor = 'bg-brandRed';
                        if (notif.type === 'warning') dotColor = 'bg-amber-500';

                        return (
                          <div
                            key={notif._id}
                            className={`p-3 border-b border-gray-100 dark:border-darkBorder flex items-start gap-2.5 transition-colors ${
                              !notif.read ? 'bg-brandBlue/5 dark:bg-brandBlue/5' : ''
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor}`}></span>
                            <div className="flex-1">
                              <p className="text-xs text-gray-700 dark:text-gray-200 font-medium leading-relaxed">
                                {notif.message}
                              </p>
                              <span className="text-[10px] text-gray-400 mt-1 block">
                                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </header>
  );
};
export default Header;
