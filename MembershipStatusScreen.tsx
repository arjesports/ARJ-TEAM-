import React from 'react';
import type { User } from '../App';
import { ArrowLeft, Crown, CheckCircle, Calendar, ShieldCheck } from 'lucide-react';

interface MembershipStatusScreenProps {
    user: User;
    onBack: () => void;
}

const MembershipStatusScreen: React.FC<MembershipStatusScreenProps> = ({ user, onBack }) => {
    if (!user.membership) {
        return (
            <div className="p-4 text-center">
                <h2 className="text-xl font-bold">No Active Membership</h2>
                <p className="text-gray-400">You do not have an active membership plan.</p>
                 <button onClick={onBack} className="mt-4 bg-blue-600 text-white font-bold py-2 px-4 rounded">Go Back</button>
            </div>
        );
    }
    
    const { planName, startDate, endDate } = user.membership;
    const endDateObj = new Date(endDate);
    const now = new Date();
    const daysRemaining = Math.max(0, Math.ceil((endDateObj.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const totalDuration = Math.ceil((endDateObj.getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));
    const progressPercentage = totalDuration > 0 ? ((totalDuration - daysRemaining) / totalDuration) * 100 : 0;
    
    const isLifetime = planName === 'Lifetime Admin';

    return (
        <div className="p-4 space-y-6 animate-fade-in-up">
            <div className="flex items-center space-x-4">
                <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold">Membership Status</h1>
            </div>

            <div className="bg-gradient-to-br from-[#3a3b6e] to-[#2c2d55] p-6 rounded-2xl shadow-2xl text-center space-y-4 border border-yellow-400/50">
                <Crown size={48} className="text-yellow-300 mx-auto" />
                <h2 className="text-2xl font-bold text-white">Congratulations, {user.username}!</h2>
                <p className="text-yellow-200 bg-yellow-500/10 px-4 py-1.5 rounded-full text-lg font-semibold inline-block">
                    You are a Premium Member
                </p>
            </div>

            <div className="bg-[#2c2d55] p-6 rounded-xl space-y-5">
                 <div className="flex items-center justify-between pb-4 border-b border-gray-700/50">
                    <span className="text-gray-400">Current Plan</span>
                    <span className="font-bold text-white text-lg">{planName}</span>
                </div>
                
                 <div className="flex items-center justify-between">
                    <span className="text-gray-400">Activated On</span>
                    <span className="font-semibold text-gray-200">{new Date(startDate).toLocaleDateString()}</span>
                </div>

                 <div className="flex items-center justify-between">
                    <span className="text-gray-400">Expires On</span>
                    <span className="font-semibold text-gray-200">{isLifetime ? 'Never' : new Date(endDate).toLocaleDateString()}</span>
                </div>

                {!isLifetime && (
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-gray-400">Time Remaining</span>
                            <span className="font-bold text-green-400">{daysRemaining} Days</span>
                        </div>
                        <div className="w-full bg-[#202142] rounded-full h-2.5">
                            <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${100 - progressPercentage}%` }}></div>
                        </div>
                    </div>
                )}
            </div>
            
            <button 
                onClick={onBack} 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-lg">
                Done
            </button>
            <style>{`
            @keyframes fade-in-up {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in-up {
                animation: fade-in-up 0.4s ease-out forwards;
            }
        `}</style>
        </div>
    );
};

export default MembershipStatusScreen;
