
import React, { useState, useEffect, useMemo } from 'react';
import type { Screen } from '../App';
import { X } from 'lucide-react';

interface TutorialProps {
  onComplete: () => void;
  setActiveScreen: (screen: Screen) => void;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TutorialStep {
  title: string;
  content: string;
  targetId?: string;
  screen: Screen;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

const tutorialSteps: TutorialStep[] = [
  {
    screen: 'home',
    title: 'Welcome to the Digital Store!',
    content: "This is the home screen. You can browse all available items here. Let's look at a product.",
    placement: 'center',
  },
  {
    screen: 'home',
    targetId: 'tutorial-product-card',
    title: 'Browse Products',
    content: 'You can click "Buy Now" to purchase an account or "Details" to see more information.',
    placement: 'bottom',
  },
   {
    screen: 'home',
    targetId: 'tutorial-sell-button',
    title: 'List Your Own Items',
    content: 'Got an account to sell? Click here to create a listing and start earning.',
    placement: 'bottom',
  },
  {
    screen: 'home', // Stay on home screen to show the nav button
    targetId: 'tutorial-nav-shots',
    title: 'Discover Shots',
    content: 'Check out "Shots" for short video previews of accounts for sale. It\'s a fun way to discover new items!',
    placement: 'top',
  },
  {
    screen: 'profile',
    targetId: 'tutorial-add-funds-button',
    title: 'Your Profile & Wallet',
    content: "This is your profile page. Here you can see your balance, add funds, and manage your account settings.",
    placement: 'top',
  },
  {
    screen: 'home', // Go back to home at the end
    title: "You're all set!",
    content: 'That covers the basics. Feel free to explore and enjoy your new marketplace!',
    placement: 'center',
  },
];


const Tutorial: React.FC<TutorialProps> = ({ onComplete, setActiveScreen }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [highlightRect, setHighlightRect] = useState<Rect | null>(null);

  const currentStep = useMemo(() => tutorialSteps[stepIndex], [stepIndex]);

  useEffect(() => {
    // Navigate to the correct screen for the current step
    setActiveScreen(currentStep.screen);

    // After navigation, find the target element and set its position
    const timeoutId = setTimeout(() => {
      if (currentStep.targetId) {
        const element = document.getElementById(currentStep.targetId);
        if (element) {
          const rect = element.getBoundingClientRect();
          setHighlightRect({
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          });
        } else {
            console.warn(`Tutorial target not found: #${currentStep.targetId}`);
            setHighlightRect(null); // Fallback to centered if element not found
        }
      } else {
        setHighlightRect(null); // No target, so it's a centered modal
      }
    }, 150); // Delay to allow screen to render

    return () => clearTimeout(timeoutId);
  }, [stepIndex, setActiveScreen, currentStep]);

  const handleNext = () => {
    if (stepIndex < tutorialSteps.length - 1) {
      setStepIndex(stepIndex + 1);
    } else {
      onComplete(); // End of tutorial
    }
  };

  const calculateModalPosition = (): React.CSSProperties => {
    if (!highlightRect || currentStep.placement === 'center') {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    }
    
    const offset = 16; // 1rem
    switch (currentStep.placement) {
      case 'top':
        return { bottom: `calc(100vh - ${highlightRect.top - offset}px)`, left: '50%', transform: 'translateX(-50%)' };
      case 'bottom':
        return { top: `${highlightRect.bottom + offset}px`, left: '50%', transform: 'translateX(-50%)' };
      case 'left':
        return { top: `${highlightRect.top}px`, right: `calc(100vw - ${highlightRect.left - offset}px)` };
      case 'right':
        return { top: `${highlightRect.top}px`, left: `${highlightRect.right + offset}px` };
      default:
        return { top: `${highlightRect.bottom + offset}px`, left: '50%', transform: 'translateX(-50%)' };
    }
  };

  const highlightStyle: React.CSSProperties = highlightRect
    ? {
        position: 'fixed',
        top: `${highlightRect.top - 4}px`,
        left: `${highlightRect.left - 4}px`,
        width: `${highlightRect.width + 8}px`,
        height: `${highlightRect.height + 8}px`,
        boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.7)',
        border: '2px solid #3b82f6', // blue-500
        borderRadius: '8px',
        zIndex: 999,
        transition: 'all 0.3s ease-in-out',
        pointerEvents: 'none',
      }
    : {};

  return (
    <div className="fixed inset-0 z-[1000]">
      {/* Overlay */}
      {!highlightRect && <div className="fixed inset-0 bg-black/70 backdrop-blur-sm"></div>}
      
      {/* Highlight box */}
      {highlightRect && <div style={highlightStyle}></div>}

      {/* Modal */}
      <div
        style={calculateModalPosition()}
        className="fixed bg-[#2c2d55] rounded-xl shadow-2xl p-6 w-[calc(100%-2rem)] max-w-sm z-[1001] transition-all duration-300 ease-in-out"
      >
        <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-bold text-white">{currentStep.title}</h3>
            <button onClick={onComplete} className="text-gray-400 hover:text-white transition-colors">
                <X size={20} />
            </button>
        </div>
        <p className="text-gray-300 text-sm mb-5">{currentStep.content}</p>
        
        <div className="flex justify-between items-center">
            <span className="text-xs text-gray-400">
                Step {stepIndex + 1} of {tutorialSteps.length}
            </span>
            <div className="flex items-center space-x-2">
                <button 
                    onClick={onComplete}
                    className="text-sm font-semibold text-gray-300 hover:text-white px-3 py-1.5 rounded-md"
                >
                    Skip
                </button>
                <button
                    onClick={handleNext}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-5 rounded-lg transition-colors text-sm"
                >
                    {stepIndex === tutorialSteps.length - 1 ? 'Finish' : 'Next'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Tutorial;
