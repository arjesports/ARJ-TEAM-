import React, { useState, useRef, useEffect } from 'react';
import { auth, db, storage } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc, collection, query, where, getDocs, writeBatch, documentId } from 'firebase/firestore';
import { updatePassword, User as FirebaseUser } from 'firebase/auth';
import { UserCircle, Mail, Loader2, X, Lock, ArrowLeft, Save, Camera } from 'lucide-react';
import type { User } from '../App';
import { useNotification } from '../App';

const ChangePasswordModal: React.FC<{ onClose: () => void; onChange: (password: string) => Promise<void>; addNotification: (message: string, type: 'success' | 'error' | 'info') => void; }> = ({ onClose, onChange, addNotification }) => {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleChangePassword = async () => {
        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        setError('');
        setIsSaving(true);
        try {
            await onChange(newPassword);
            addNotification("Password updated successfully!", "success");
            onClose();
        } catch (err: any) {
             if (err.code === 'auth/requires-recent-login') {
                setError("This is a sensitive action. Please log out and log back in before changing your password.");
            } else {
                setError("Failed to change password. Please try again.");
            }
        } finally {
            setIsSaving(false);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-[#2c2d55] rounded-xl shadow-lg w-full max-w-sm p-6 animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <h2 className="text-xl font-bold text-white mb-4">Change Password</h2>
                <div className="space-y-4">
                     <div>
                        <label htmlFor="newPassword" className="text-sm font-semibold text-gray-300 mb-1 block">New Password</label>
                        <input type="password" id="newPassword" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full bg-[#202142] border border-gray-600 rounded-lg py-2 px-3 focus:outline-none focus:border-blue-500" />
                    </div>
                     <div>
                        <label htmlFor="confirmPassword" className="text-sm font-semibold text-gray-300 mb-1 block">Confirm New Password</label>
                        <input type="password" id="confirmPassword" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-[#202142] border border-gray-600 rounded-lg py-2 px-3 focus:outline-none focus:border-blue-500" />
                    </div>
                </div>
                {error && <p className="text-red-400 text-xs mt-3 text-center">{error}</p>}
                <div className="flex justify-end space-x-3 mt-6">
                    <button onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">Cancel</button>
                    <button onClick={handleChangePassword} disabled={isSaving} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-blue-800 flex items-center">
                         {isSaving && <Loader2 className="animate-spin mr-2" size={16} />}
                        Change
                    </button>
                </div>
            </div>
             <style>{`.animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; } @keyframes fade-in-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </div>
    );
};


interface EditProfileScreenProps {
  user: User;
  firebaseUser: FirebaseUser | null;
  onBack: () => void;
}

const EditProfileScreen: React.FC<EditProfileScreenProps> = ({ user, firebaseUser, onBack }) => {
    const [username, setUsername] = useState(user.username);
    const [mobile, setMobile] = useState(user.mobile || '');
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const addNotification = useNotification();
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Cleanup function to revoke object URL
        return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
    }, [previewUrl]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            setSelectedImage(file);
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleCancelPhotoUpdate = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setSelectedImage(null);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };
    
    const updateProductsInFirestore = async (updateData: { sellerPhotoURL?: string; sellerName?: string; }) => {
        if (Object.keys(updateData).length === 0) return;

        const productsRef = collection(db, "products");
        const q = query(productsRef, where("sellerId", "==", user.uid));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            const batch = writeBatch(db);
            querySnapshot.forEach(productDoc => {
                batch.update(productDoc.ref, updateData);
            });
            await batch.commit();
        }
    };
    
    const handleUpdateProfilePicture = async () => {
        if (!selectedImage || !user) return;
        setIsUploading(true);
        try {
            const storageRef = ref(storage, `profile_pictures/${user.uid}`);
            const snapshot = await uploadBytes(storageRef, selectedImage);
            const downloadURL = await getDownloadURL(snapshot.ref);
            
            await updateDoc(doc(db, "users", user.uid), { photoURL: downloadURL });
            await updateProductsInFirestore({ sellerPhotoURL: downloadURL });

            addNotification('Profile picture updated!', 'success');
            handleCancelPhotoUpdate();
        } catch (error: any) {
            console.error("Error updating profile picture: ", error);
            addNotification(`Upload Failed. Details: ${error.message}`, 'error');
        } finally {
            setIsUploading(false);
        }
    };

    const handleSaveProfile = async () => {
        if (isSaving) return;
        setIsSaving(true);

        const finalUsername = username.toLowerCase();

        try {
            const usersRef = collection(db, 'users');
            const updateData: { username?: string; mobile?: string; } = {};
            const productUpdateData: { sellerName?: string } = {};

            // Check username uniqueness if changed
            if (finalUsername !== user.username) {
                const usernameQuery = query(usersRef, where("username", "==", finalUsername), where(documentId(), "!=", user.uid));
                const usernameSnapshot = await getDocs(usernameQuery);
                if (!usernameSnapshot.empty) {
                    throw new Error("Username is already taken.");
                }
                updateData.username = finalUsername;
                productUpdateData.sellerName = finalUsername;
            }

            // Check mobile uniqueness if changed
            if (mobile !== user.mobile) {
                 const mobileQuery = query(usersRef, where("mobile", "==", mobile), where(documentId(), "!=", user.uid));
                const mobileSnapshot = await getDocs(mobileQuery);
                if (!mobileSnapshot.empty) {
                    throw new Error("This mobile number is already in use.");
                }
                updateData.mobile = mobile;
            }

            if (Object.keys(updateData).length > 0) {
                await updateDoc(doc(db, "users", user.uid), updateData);
                await updateProductsInFirestore(productUpdateData);
            }
            addNotification("Profile saved successfully!", "success");
            onBack();
        } catch (error: any) {
            console.error("Failed to save profile:", error);
            addNotification(`Could not save changes: ${error.message}`, "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleChangePassword = async (newPassword: string) => {
        if (!firebaseUser) throw new Error("User not authenticated.");
        await updatePassword(firebaseUser, newPassword);
    };

    return (
        <div className="p-4 space-y-6">
            {isPasswordModalOpen && <ChangePasswordModal onClose={() => setIsPasswordModalOpen(false)} onChange={handleChangePassword} addNotification={addNotification} />}
            
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                    <button onClick={onBack} disabled={isSaving || isUploading} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-2xl font-bold">Edit Profile</h1>
                </div>
                 <button onClick={handleSaveProfile} disabled={isSaving || isUploading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm disabled:bg-blue-800">
                    {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                    <span>Save</span>
                </button>
            </div>
            
            <div className="flex flex-col items-center text-center">
                <div className="relative group w-28 h-28">
                    <div className="w-full h-full rounded-full border-4 border-blue-500 overflow-hidden flex items-center justify-center bg-[#10101f]">
                        {isUploading ? (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-full"><Loader2 size={32} className="animate-spin text-white" /></div>
                        ) : previewUrl || user.photoURL ? (
                            <img src={previewUrl || user.photoURL!} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <UserCircle size={112} className="text-gray-400" />
                        )}
                    </div>
                    {!isUploading && !selectedImage && (
                        <button onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Change profile picture"><Camera size={32} className="text-white" /></button>
                    )}
                </div>
                 <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/png, image/jpeg, image/gif" className="hidden" />
                
                 {selectedImage && !isUploading && (
                    <div className="flex items-center space-x-4 mt-4">
                        <button onClick={handleCancelPhotoUpdate} className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors text-sm flex items-center space-x-2"><X size={16} /><span>Cancel</span></button>
                        <button onClick={handleUpdateProfilePicture} className="bg-green-500 hover:bg-green-600 text-black font-bold py-2 px-4 rounded-lg transition-colors text-sm">Save Photo</button>
                    </div>
                )}
            </div>

            <div className="bg-[#2c2d55] p-5 rounded-xl space-y-5">
                 <div>
                    <label htmlFor="username" className="text-sm font-semibold text-gray-300 mb-1 block">Username</label>
                    <input type="text" id="username" value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-[#202142] border border-gray-600 rounded-lg py-2.5 px-3 focus:outline-none focus:border-blue-500" />
                </div>
                 <div>
                    <label htmlFor="mobile" className="text-sm font-semibold text-gray-300 mb-1 block">Mobile</label>
                    <input type="tel" id="mobile" value={mobile} onChange={e => setMobile(e.target.value)} className="w-full bg-[#202142] border border-gray-600 rounded-lg py-2.5 px-3 focus:outline-none focus:border-blue-500" />
                </div>
                 <div className="flex items-center pt-2">
                    <Mail size={20} className="text-gray-400 mr-4" />
                    <span className="text-gray-300 bg-[#202142] py-2.5 px-3 rounded-lg w-full">{user.email} (cannot be changed)</span>
                </div>
            </div>

            <button onClick={() => setIsPasswordModalOpen(true)} className="w-full bg-[#2c2d55] p-3 rounded-lg hover:bg-white/5 flex items-center justify-center space-x-3 transition-colors text-lg font-semibold">
                <Lock size={20} className="text-gray-400" />
                <span>Change Password</span>
            </button>
        </div>
    );
};

export default EditProfileScreen;
