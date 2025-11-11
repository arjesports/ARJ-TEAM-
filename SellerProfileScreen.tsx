
import React, { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { User } from '../App';
import { ArrowLeft, UserCircle, Loader2 } from 'lucide-react';

interface SellerProfileScreenProps {
  sellerId: string;
  currentUserId: string;
  onBack: () => void;
  onFollowToggle: (sellerId: string) => void;
  isFollowing: boolean;
}

const SellerProfileScreen: React.FC<SellerProfileScreenProps> = ({ sellerId, currentUserId, onBack, onFollowToggle, isFollowing }) => {
  const [seller, setSeller] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSeller = async () => {
      if (!sellerId) {
        setError("Seller ID is missing.");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const userDocRef = doc(db, "users", sellerId);
        const docSnap = await getDoc(userDocRef);

        if (docSnap.exists()) {
          setSeller(docSnap.data() as User);
        } else {
          setError("Seller profile not found.");
        }
      } catch (e) {
        console.error("Error fetching seller:", e);
        setError("Could not load seller profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchSeller();
  }, [sellerId]);

  return (
    <div className="text-white p-4">
      <div className="flex items-center space-x-4 mb-6">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold">Seller Profile</h1>
      </div>
      
      {loading && (
        <div className="flex justify-center items-center h-64">
          <Loader2 size={48} className="animate-spin text-blue-500" />
        </div>
      )}

      {error && (
         <div className="text-center py-16 text-red-400 bg-red-500/10 rounded-lg">
            <p>{error}</p>
        </div>
      )}

      {seller && (
        <div className="space-y-6">
           <div className="bg-[#2c2d55] p-6 rounded-xl flex flex-col items-center text-center">
                <div className="relative w-24 h-24">
                     <div className="w-full h-full rounded-full border-4 border-blue-500 overflow-hidden flex items-center justify-center bg-[#10101f]">
                        {seller.photoURL ? (
                            <img src={seller.photoURL} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <UserCircle size={96} className="text-gray-400" />
                        )}
                    </div>
                </div>
                <h2 className="text-2xl font-bold mt-4">{seller.username}</h2>

                <div className="flex space-x-8 mt-5 border-t border-gray-700/50 pt-4">
                    <div className="text-center">
                        <p className="font-bold text-lg">{seller.followersCount || 0}</p>
                        <p className="text-xs text-gray-400">Followers</p>
                    </div>
                    <div className="text-center">
                        <p className="font-bold text-lg">{seller.followingCount || 0}</p>
                        <p className="text-xs text-gray-400">Following</p>
                    </div>
                </div>

                {currentUserId !== sellerId && (
                    <button 
                        onClick={() => onFollowToggle(sellerId)}
                        className={`w-full mt-5 font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors ${
                            isFollowing
                            ? 'bg-transparent border-2 border-gray-500 text-gray-300 hover:bg-white/10'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                    >
                        <span>{isFollowing ? 'Following' : 'Follow'}</span>
                    </button>
                )}
           </div>
            <p className="text-center text-gray-400 text-sm">More seller details and their listings will be shown here.</p>
        </div>
      )}
    </div>
  );
};

export default SellerProfileScreen;
