

import React from 'react';
import { Construction } from 'lucide-react';

interface PlaceholderScreenProps {
  title: string;
}

const PlaceholderScreen: React.FC<PlaceholderScreenProps> = ({ title }) => {
  return (
    // Fix: Removed padding and updated text colors for dark theme
    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
      <Construction size={64} className="mb-4 text-yellow-500" />
      <h1 className="text-2xl font-bold text-gray-200">{title}</h1>
      <p className="mt-2">This feature is currently under construction.</p>
      <p>Check back later for updates!</p>
    </div>
  );
};

export default PlaceholderScreen;
