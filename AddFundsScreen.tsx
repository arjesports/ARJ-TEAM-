import React, { useState } from 'react';
import { ArrowLeft, CreditCard, Loader2 } from 'lucide-react';
import { useNotification } from '../App';

interface AddFundsScreenProps {
  onBack: () => void;
  onInitiateAddFunds: (amount: number) => void;
  currentBalance: number;
}

const predefinedAmounts = [50, 100, 200, 500, 1000, 2000];

const AddFundsScreen: React.FC<AddFundsScreenProps> = ({ onBack, onInitiateAddFunds, currentBalance }) => {
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const addNotification = useNotification();

    const handleAddFundsClick = () => {
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            addNotification("Please enter a valid amount.", "error");
            return;
        }
        setLoading(true);
        // This now just starts the process. App.tsx handles the rest.
        onInitiateAddFunds(numericAmount);
        // We expect to navigate away or for the payment modal to cover the screen,
        // so we don't necessarily need to set loading to false here.
        // It will be reset if the user cancels the payment modal.
        setTimeout(() => setLoading(false), 3000); // Failsafe to re-enable button
    };
    
    const handlePredefinedClick = (predefinedAmount: number) => {
        setAmount(String(predefinedAmount));
    };

    return (
        <div className="text-white">
            <div className="flex items-center space-x-4 mb-6">
                <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold">Add Funds</h1>
            </div>

            <div className="space-y-6">
                <div className="bg-[#2c2d55] p-5 rounded-xl text-center">
                    <p className="text-sm text-gray-400">Current Wallet Balance</p>
                    <p className="text-4xl font-bold text-green-400 mt-1">₹{currentBalance.toFixed(2)}</p>
                </div>
                
                <div className="bg-[#2c2d55] p-5 rounded-xl">
                    <h2 className="text-lg font-semibold text-white mb-4">Choose an amount to add</h2>
                    
                    <div className="grid grid-cols-3 gap-3 mb-4">
                        {predefinedAmounts.map(val => (
                            <button 
                                key={val}
                                onClick={() => handlePredefinedClick(val)}
                                className={`py-3 px-2 rounded-lg font-bold transition-colors ${amount === String(val) ? 'bg-blue-600 text-white' : 'bg-[#202142] text-gray-200 hover:bg-[#25264a]'}`}
                            >
                                ₹{val}
                            </button>
                        ))}
                    </div>

                    <div className="relative mt-6">
                         <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-lg">₹</span>
                        <input
                            type="number"
                            placeholder="Or enter custom amount"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full bg-[#202142] border border-gray-600 rounded-lg py-3 pl-10 pr-4 text-white text-lg font-semibold focus:outline-none focus:border-blue-500"
                        />
                    </div>
                </div>

                <button 
                    onClick={handleAddFundsClick}
                    disabled={!amount || parseFloat(amount) <= 0 || loading}
                    className="w-full bg-green-500 hover:bg-green-600 text-black font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-lg disabled:bg-gray-500 disabled:cursor-not-allowed"
                >
                    {loading ? <Loader2 size={24} className="animate-spin" /> : <CreditCard size={20} />}
                    <span>{loading ? 'Processing...' : `Add ₹${amount || '0'} to Wallet`}</span>
                </button>
            </div>
        </div>
    );
};

export default AddFundsScreen;
