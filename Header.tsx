
import React from 'react';
import { Store, Wallet, PlusCircle } from 'lucide-react';
// Fix: Corrected import path for a file in the root directory
// Fix: Updated App import to follow common module resolution practices.
import type { User } from './App';

interface HeaderProps {
  user: User;
  onSellClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onSellClick }) => {
  return (
    <header className="flex justify-between items-center">
      <div className="flex items-center space-x-2">
        <Store className="text-gray-300" size={28} />
        <h1 className="text-xl font-bold">Digital Store</h1>
      </div>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 bg-[#2c2d55] px-3 py-1.5 rounded-lg">
          <Wallet className="text-green-400" size={24} />
          <span className="font-bold text-white text-sm">₹{user.balance.toFixed(2)}</span>
        </div>
        <button 
          onClick={onSellClick}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center space-x-2 transition-colors">
          <PlusCircle size={20} />
          <span>Sell</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
