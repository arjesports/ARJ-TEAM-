import React, { useState } from 'react';
import { Crown, Loader2 } from 'lucide-react';
import type { User } from '../App';
import { useNotification } from '../App';

export interface MembershipPlan {
    id: string;
    name: string;
    durationDays: number;
    price: number;
    description: string;
    popular?: boolean;
    paymentId?: string;
}

interface MembershipScreenProps {
  user: User;
  onPurchaseMembership: (plan: MembershipPlan) => void;
}

const membershipPlans: MembershipPlan[] = [
  { id: '10d', name: '10 Days', durationDays: 10, price: 1, description: 'Short-term access for 10 days.' },
  { id: '30d', name: '30 Days', durationDays: 30, price: 99, description: 'Basic access for one month.' },
  { id: '90d', name: '90 Days', durationDays: 90, price: 199, description: 'Best value for quarterly access.', popular: true },
  { id: '180d', name: '180 Days', durationDays: 180, price: 299, description: 'Half-year uninterrupted access.' },
  { id: '365d', name: '1 Year', durationDays: 365, price: 399, description: 'Maximum savings for yearly access.' },
];

const MembershipCard: React.FC<{ plan: MembershipPlan, onSelect: () => void, loading: boolean }> = ({ plan, onSelect, loading }) => {
    return (
        <div className={`bg-[#2c2d55] rounded-xl p-6 border-2 transition-all relative overflow-hidden ${plan.popular ? 'border-yellow-400' : 'border-transparent hover:border-blue-500'}`}>
            {plan.popular && (
                <div className="absolute top-0 right-0 bg-yellow-400 text-black text-xs font-bold px-4 py-1 rounded-bl-lg">
                    POPULAR
                </div>
            )}
            <div className="flex items-center space-x-3">
                <Crown className={`w-8 h-8 ${plan.popular ? 'text-yellow-400' : 'text-blue-400'}`} />
                <div>
                    <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                    <p className="text-3xl font-extrabold text-green-400 mt-1">₹{plan.price}</p>
                </div>
            </div>
            <p className="text-gray-400 text-sm mt-4 h-10">{plan.description}</p>
            <button
                onClick={onSelect}
                disabled={loading}
                className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed"
            >
                {loading ? <Loader2 className="animate-spin" /> : <span>Choose Plan</span>}
            </button>
        </div>
    );
};

const MembershipScreen: React.FC<MembershipScreenProps> = ({ user, onPurchaseMembership }) => {
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const addNotification = useNotification();

  const isMembershipActive = user.membership && new Date(user.membership.endDate) > new Date();

  const handlePurchase = (plan: MembershipPlan) => {
    setLoadingPlan(plan.id);

    const options = {
      key: "rzp_live_offjHrfD3lmqDL", // Publicly available Razorpay LIVE key
      amount: plan.price * 100,
      currency: "INR",
      name: "Digital Store Membership",
      description: `Purchase ${plan.name} Plan`,
      image: "https://cdn-icons-png.flaticon.com/512/891/891406.png",
      handler: function (response: any) {
        onPurchaseMembership({ ...plan, paymentId: response.razorpay_payment_id });
        setLoadingPlan(null);
      },
      prefill: {
        name: user.username,
        email: user.email,
        contact: user.mobile || "9999999999"
      },
      notes: {
        address: "Digital Store Membership Purchase",
        userId: user.uid,
        planId: plan.id,
      },
      theme: {
        color: "#202142"
      },
      modal: {
        ondismiss: function() {
          console.log('Checkout form was closed');
          setLoadingPlan(null);
        }
      }
    };

    try {
        // @ts-ignore
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (response: any){
            addNotification(`Payment Failed: ${response.error.description}`, 'error');
            console.error("Payment Failed:", response.error);
            setLoadingPlan(null);
        });
        rzp.open();
    } catch (error) {
        console.error("Razorpay Error:", error);
        addNotification("Could not initialize payment. Please try again.", "error");
        setLoadingPlan(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-center text-white">Get Premium Membership</h1>
      
       {isMembershipActive && user.membership && (
        <div className="bg-[#202142] p-5 rounded-xl border border-green-500/50 text-center animate-fade-in-up">
            <h3 className="font-bold text-green-400">Your Membership is Active</h3>
            <p className="text-white mt-1">Plan: <span className="font-semibold">{user.membership.planName}</span></p>
            <p className="text-sm text-gray-400">Expires on: {new Date(user.membership.endDate).toLocaleDateString()}</p>
            <p className="text-xs text-gray-500 mt-2">Purchasing a new plan will extend your current membership duration.</p>
        </div>
      )}

      <p className="text-center text-gray-400 max-w-md mx-auto">
        {isMembershipActive 
            ? 'Extend your access or upgrade your plan below.' 
            : 'Unlock exclusive features, priority support, and more by becoming a member.'
         }
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {membershipPlans.map(plan => (
          <MembershipCard
            key={plan.id}
            plan={plan}
            onSelect={() => handlePurchase(plan)}
            loading={loadingPlan === plan.id}
          />
        ))}
      </div>
      <style>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default MembershipScreen;
