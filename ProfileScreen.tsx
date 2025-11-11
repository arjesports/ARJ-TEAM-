import React from 'react';
import { auth } from '../lib/firebase';
import { UserCircle, Mail, Smartphone, Wallet, LogOut, ShieldCheck, Crown, Edit, ChevronRight } from 'lucide-react';
import type { User, Screen, Product } from '../App';

interface ProfileScreenProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  myListings: Product[];
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onNavigate, myListings }) => {
    
    const handleLogout = () => {
        auth.signOut().catch(error => console.error("Error signing out: ", error));
    };

    const isMembershipActive = user.membership && new Date(user.membership.endDate) > new Date();

    return (
        <div className="space-y-6 text-white pb-10">
            <div className="flex justify-between items-center">
                 <h1 className="text-2xl font-bold">My Profile</h1>
            </div>

            <div className="bg-[#2c2d55] p-5 rounded-xl space-y-4">
                <div className="flex items-start space-x-4">
                     <div className="relative w-20 h-20 flex-shrink-0">
                        <div className="w-full h-full rounded-full border-4 border-blue-500 overflow-hidden flex items-center justify-center bg-[#10101f]">
                            {user.photoURL ? (
                                <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <UserCircle size={80} className="text-gray-400" />
                            )}
                        </div>
                    </div>
                    <div className="flex-grow pt-1">
                        <h2 className="text-2xl font-bold">{user.username}</h2>
                         {auth.currentUser?.emailVerified && <div className="mt-1 flex items-center space-x-1 text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded-full w-fit"><ShieldCheck size={14} /><span>Verified</span></div>}
                    </div>
                    <button 
                        onClick={() => onNavigate('editProfile')}
                        className="bg-gray-600/50 hover:bg-gray-600 text-white font-bold p-2.5 rounded-full flex-shrink-0"
                        aria-label="Edit Profile"
                    >
                        <Edit size={18} />
                    </button>
                </div>
                
                <div className="border-t border-gray-700/50 pt-4 space-y-3">
                     <div className="flex items-center">
                        <UserCircle size={20} className="text-gray-400 mr-4 flex-shrink-0" />
                        <span className="text-gray-300 truncate">{user.username}</span>
                    </div>
                    <div className="flex items-center">
                        <Mail size={20} className="text-gray-400 mr-4 flex-shrink-0" />
                        <span className="text-gray-300 truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center">
                        <Smartphone size={20} className="text-gray-400 mr-4 flex-shrink-0" />
                        <span className="text-gray-300">{user.mobile || 'Not provided'}</span>
                    </div>
                </div>
            </div>

            {isMembershipActive && user.membership && (
                <button onClick={() => onNavigate('membershipStatus')} className="w-full text-left bg-[#2c2d55] p-5 rounded-xl space-y-2 border-l-4 border-yellow-400 hover:bg-white/5 transition-colors">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3"><Crown className="text-yellow-400" size={24} /><h3 className="text-lg font-bold text-white">Premium Member</h3></div>
                        <ChevronRight size={24} className="text-gray-400" />
                    </div>
                    <p className="text-gray-300">Your <span className="font-semibold text-white">{user.membership.planName}</span> plan is active.</p>
                    <p className="text-sm text-gray-400">Expires on: {new Date(user.membership.endDate).toLocaleDateString()}</p>
                </button>
            )}
            
             <div className="bg-[#2c2d55] p-5 rounded-xl">
                <div className="flex justify-between items-center">
                    <div className="flex items-center">
                         <Wallet size={20} className="text-green-400 mr-4" />
                         <div><p className="text-sm text-gray-400">Balance</p><p className="font-bold text-lg text-white">₹{user.balance.toFixed(2)}</p></div>
                    </div>
                    <button id="tutorial-add-funds-button" onClick={() => onNavigate('addFunds')} className="bg-green-500 hover:bg-green-600 text-black font-bold py-2 px-4 rounded-lg transition-colors text-sm">Add Funds</button>
                </div>
            </div>

             <button onClick={() => onNavigate('myListings')} className="w-full bg-[#2c2d55] p-5 rounded-xl space-y-4 text-left hover:bg-white/5 transition-colors">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-white">My Listings</h2>
                    <ChevronRight size={24} className="text-gray-400" />
                </div>
                {myListings.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-4">You haven't listed any products yet. Click 'Sell' to get started!</p>
                ) : (
                    <ul className="space-y-3 pt-2">
                        {myListings.slice(0, 3).map(product => (
                            <li key={product.id} className="flex items-center space-x-4 bg-[#202142] p-3 rounded-lg">
                                <img src={product.imageUrls[0]} alt={product.name} className="w-12 h-12 rounded-md object-cover flex-shrink-0" />
                                <div className="flex-grow overflow-hidden">
                                    <p className="font-semibold text-white truncate">{product.name}</p>
                                    <p className="font-bold text-green-400 mt-1">₹{product.price.toFixed(2)}</p>
                                </div>
                                <span className={`text-xs font-bold py-1 px-2.5 rounded-full ${product.status === 'published' ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                                    {product.status ? product.status.charAt(0).toUpperCase() + product.status.slice(1) : 'Published'}
                                </span>
                            </li>
                        ))}
                         {myListings.length > 3 && <p className="text-center text-sm text-gray-400 pt-2">...and {myListings.length - 3} more</p>}
                    </ul>
                )}
            </button>

            <button onClick={handleLogout} className="w-full bg-red-600/80 hover:bg-red-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-lg"><LogOut size={20} /><span>Log Out</span></button>
        </div>
    );
};

export default ProfileScreen;