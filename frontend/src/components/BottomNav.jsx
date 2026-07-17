import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ClipboardList, CheckCircle2, User } from 'lucide-react';

export const BottomNav = () => {
  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/tasks', label: 'Tasks', icon: ClipboardList },
    { path: '/completed', label: 'Completed', icon: CheckCircle2 },
    { path: '/portfolio', label: 'Portfolio', icon: User }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/80 dark:bg-darkCard/80 backdrop-blur-lg border-t border-gray-200 dark:border-darkBorder md:max-w-2xl md:mx-auto md:bottom-4 md:rounded-2xl md:border shadow-2xl transition-all duration-300">
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center flex-1 h-full py-1 text-xs font-semibold gap-1 transition-all duration-300 relative ${
                  isActive
                    ? 'text-brandBlue dark:text-brandBlue scale-105'
                    : 'text-gray-500 dark:text-gray-400 hover:text-brandBlue dark:hover:text-gray-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-5.5 h-5.5 transition-transform duration-300 ${isActive ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-brandBlue animate-pulse"></span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
export default BottomNav;
