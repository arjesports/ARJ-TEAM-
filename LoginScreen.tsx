import React, { useState } from 'react';
import { Store, Eye, EyeOff, User, Lock, Loader2 } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

interface LoginScreenProps {
  onSwitchToSignUp: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onSwitchToSignUp }) => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            let userEmail = '';
            
            // 1. Check if identifier is an email
            if (/\S+@\S+\.\S+/.test(identifier)) {
                userEmail = identifier;
            } else {
                // 2. If not an email, query for username or mobile
                const usersRef = collection(db, 'users');
                // Query for username
                const usernameQuery = query(usersRef, where("username", "==", identifier), limit(1));
                const usernameSnapshot = await getDocs(usernameQuery);
                
                if (!usernameSnapshot.empty) {
                    userEmail = usernameSnapshot.docs[0].data().email;
                } else {
                    // Query for mobile number
                    const mobileQuery = query(usersRef, where("mobile", "==", identifier), limit(1));
                    const mobileSnapshot = await getDocs(mobileQuery);
                    if (!mobileSnapshot.empty) {
                        userEmail = mobileSnapshot.docs[0].data().email;
                    } else {
                        // Throw a generic error that will be caught and displayed nicely
                        throw new Error("Invalid credentials");
                    }
                }
            }

            // 3. Sign in with the found email and password
            await signInWithEmailAndPassword(auth, userEmail, password);
            // onAuthStateChanged in App.tsx will handle redirection

        } catch (err: any) {
             // Handle common authentication errors with a user-friendly message
            if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.message === 'Invalid credentials') {
                setError('The details you entered do not match. Please check and try again.');
            } else {
                // For any other unexpected errors, show a generic message.
                setError('An unexpected error occurred. Please try again later.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#10101f] text-white min-h-screen flex flex-col justify-center items-center p-4 font-sans">
            <div className="w-full max-w-sm">
                <div className="text-left mb-8">
                    <h1 className="text-3xl font-bold">Welcome to,</h1>
                    <h2 className="text-4xl font-bold text-blue-400">Log In</h2>
                </div>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <input
                            type="text"
                            placeholder="Email, Username, or Mobile"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            required
                            className="w-full bg-[#1e1e3b] border-2 border-transparent focus:border-blue-500 text-white placeholder-gray-400 rounded-lg py-3 px-4 focus:outline-none transition-colors"
                        />
                    </div>
                    <div className="relative">
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full bg-[#1e1e3b] border-2 border-transparent focus:border-blue-500 text-white placeholder-gray-400 rounded-lg py-3 px-4 focus:outline-none transition-colors"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                           {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                    <div className="text-right">
                         <a href="#" className="text-sm text-blue-400 hover:underline">Forgot Password?</a>
                    </div>

                    {error && <p className="text-red-400 text-sm text-center bg-red-500/10 py-2 px-3 rounded-lg">{error}</p>}

                    <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed">
                        {loading ? <Loader2 className="animate-spin" /> : <span>Log In</span>}
                    </button>
                </form>
                <p className="text-center text-gray-400 text-sm mt-6">
                    Don't have an account?{' '}
                    <button onClick={onSwitchToSignUp} className="font-semibold text-blue-400 hover:underline">
                        Sign Up
                    </button>
                </p>
            </div>
        </div>
    );
};

export default LoginScreen;