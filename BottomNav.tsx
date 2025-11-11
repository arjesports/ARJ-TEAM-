
import React from 'react';
import { Home, History, Crown, UserCircle, Film } from 'lucide-react';
// Fix: Updated App import to follow common module resolution practices.
import type { Screen } from '../App';

interface BottomNavProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'history', label: 'History', icon: History },
  { id: 'shots', label: 'Shots', icon: Film },
  { id: 'membership', label: 'Membership', icon: Crown },
  { id: 'profile', label: 'Profile', icon: UserCircle },
];

const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, onNavigate }) => {
  return (
    // Fix: Apply dark theme styles to match the application
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#2c2d55]/95 backdrop-blur-sm border-t border-gray-700 h-20 flex justify-around items-center z-40">
      {navItems.map((item) => {
        const isActive = activeScreen === item.id;
        return (
          <button
            key={item.id}
            id={`tutorial-nav-${item.id}`}
            onClick={() => onNavigate(item.id as Screen)}
            className={`flex flex-col items-center justify-center transition-colors duration-200 w-1/5 ${isActive ? 'text-green-400' : 'text-gray-400'}`}
          >
            <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className={`text-xs font-semibold mt-1 ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
