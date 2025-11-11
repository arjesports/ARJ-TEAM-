import React, { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { User, Lock, Mail, Smartphone, Loader2, Eye, EyeOff } from 'lucide-react';

interface SignUpScreenProps {
  onSwitchToLogin: () => void;
}

const SignUpScreen: React.FC<SignUpScreenProps> = ({ onSwitchToLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [mobile, setMobile] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            setLoading(false);
            return;
        }

        const finalUsername = username.toLowerCase();

        try {
            // Check for unique username and mobile number
            const usersRef = collection(db, 'users');
            const usernameQuery = query(usersRef, where("username", "==", finalUsername));
            const mobileQuery = query(usersRef, where("mobile", "==", mobile));

            const [usernameSnapshot, mobileSnapshot] = await Promise.all([
                getDocs(usernameQuery),
                getDocs(mobileQuery)
            ]);

            if (!usernameSnapshot.empty) {
                throw new Error("Username is already taken.");
            }
            if (!mobileSnapshot.empty) {
                throw new Error("This mobile number is already in use.");
            }

            // Create user with email and password
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Create a user document in Firestore
            await setDoc(doc(db, 'users', user.uid), {
                uid: user.uid,
                username: finalUsername,
                email,
                mobile,
                balance: 0,
                createdAt: serverTimestamp(),
                photoURL: null,
                followersCount: 0,
                followingCount: 0,
                hasCompletedTutorial: false, // Set tutorial flag for new users
            });

            // onAuthStateChanged in App.tsx will handle user state
        } catch (err: any) {
            if (err.code === 'auth/email-already-in-use') {
                setError('This email address is already in use.');
            } else if (err.message === 'Username is already taken.' || err.message === 'This mobile number is already in use.') {
                setError(err.message);
            } else {
                setError('Failed to create an account. Please try again.');
                console.error(err);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#10101f] text-white min-h-screen flex flex-col justify-center items-center p-4 font-sans">
            <div className="w-full max-w-sm">
                 <div className="text-left mb-8">
                    <h1 className="text-3xl font-bold">Create Account,</h1>
                    <h2 className="text-4xl font-bold text-blue-400">Sign Up</h2>
                </div>
                <form onSubmit={handleSignUp} className="space-y-5">
                     <div>
                        <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required className="w-full bg-[#1e1e3b] border-2 border-transparent focus:border-blue-500 text-white placeholder-gray-400 rounded-lg py-3 px-4 focus:outline-none transition-colors" />
                    </div>
                     <div>
                        <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-[#1e1e3b] border-2 border-transparent focus:border-blue-500 text-white placeholder-gray-400 rounded-lg py-3 px-4 focus:outline-none transition-colors" />
                    </div>
                     <div>
                        <input type="tel" placeholder="Mobile Number" value={mobile} onChange={(e) => setMobile(e.target.value)} required className="w-full bg-[#1e1e3b] border-2 border-transparent focus:border-blue-500 text-white placeholder-gray-400 rounded-lg py-3 px-4 focus:outline-none transition-colors" />
                    </div>
                    <div className="relative">
                        <input type={showPassword ? "text" : "password"} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-[#1e1e3b] border-2 border-transparent focus:border-blue-500 text-white placeholder-gray-400 rounded-lg py-3 px-4 focus:outline-none transition-colors" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                           {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                    
                    {error && <p className="text-red-400 text-sm text-center bg-red-500/10 py-2 px-3 rounded-lg">{error}</p>}

                    <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed">
                        {loading ? <Loader2 className="animate-spin" /> : <span>Sign Up</span>}
                    </button>
                </form>
                <p className="text-center text-gray-400 text-sm mt-6">
                    Already have an account?{' '}
                    <button onClick={onSwitchToLogin} className="font-semibold text-blue-400 hover:underline">
                        Log In
                    </button>
                </p>
            </div>
        </div>
    );
};

export default SignUpScreen;