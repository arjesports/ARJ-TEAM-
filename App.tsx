import React, { useState, useEffect, useMemo, createContext, useContext, useCallback } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, Unsubscribe, runTransaction, increment, deleteDoc } from 'firebase/firestore';
import { auth, db, storage } from './lib/firebase';
import { ref, uploadBytesResumable, getDownloadURL, UploadTaskSnapshot, deleteObject, getBytes, getMetadata } from 'firebase/storage';
import { CheckCircle, XCircle, Info, X as XIcon, Loader2 } from 'lucide-react';


// Components
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import Tutorial from './components/Tutorial';
import GlobalUploadIndicator, { UploadTask } from './components/GlobalUploadIndicator';


// Screens
import HomeScreen from './screens/HomeScreen';
import HistoryScreen from './screens/HistoryScreen';
import ProfileScreen from './screens/ProfileScreen';
import SellScreen from './screens/SellScreen';
import LoginScreen from './screens/LoginScreen';
import SignUpScreen from './screens/SignUpScreen';
import AddFundsScreen from './screens/AddFundsScreen';
import PurchaseSuccessScreen from './screens/PurchaseSuccessScreen';
import MembershipScreen, { MembershipPlan } from './screens/MembershipScreen';
import DomainSetupScreen from './screens/DomainSetupScreen';
import ShotsScreen from './screens/ShotsScreen';
import UploadShotScreen from './screens/UploadShotScreen';
import SellerProfileScreen from './screens/SellerProfileScreen';
import EditProfileScreen from './screens/EditProfileScreen';
import MyListingsScreen from './screens/MyListingsScreen';
import EditListingScreen from './screens/EditListingScreen';
import MembershipStatusScreen from './screens/MembershipStatusScreen';


// Admin Configuration
const ADMIN_EMAIL = 'mdabubakarmdabubakar723@gmail.com';
const ADMIN_MOBILE = '917858007399';


// Type definitions
export type Screen = 'home' | 'history' | 'membership' | 'profile' | 'sell' | 'addFunds' | 'domainSetup' | 'shots' | 'uploadShot' | 'sellerProfile' | 'editProfile' | 'myListings' | 'editListing' | 'membershipStatus';

export interface User {
  uid: string;
  email: string;
  username: string;
  photoURL: string | null;
  balance: number;
  mobile: string;
  membership?: {
    planName: string;
    startDate: string; // ISO String
    endDate: string; // ISO String
  };
  followersCount?: number;
  followingCount?: number;
  hasCompletedTutorial?: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrls: string[];
  videoUrls?: string[];
  sellerId: string;
  sellerName: string;
  sellerPhotoURL?: string;
  details: Record<string, any>;
  status?: 'published' | 'draft';
  createdAt?: any; // To allow sorting
  likesCount?: number;
  commentsCount?: number;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  status: 'Successful' | 'Pending' | 'Failed';
  type: 'purchase' | 'deposit';
  productId?: string;
  productName?: string;
  walletContribution?: number;
}

// Interface for a pending listing whose files are uploading
interface PendingListing {
    submissionId: string;
    data: any;
    imageCount: number;
    videoCount: number;
    uploadedImageUrls: string[];
    uploadedVideoUrls: string[];
}

// Local definition to avoid circular dependency
interface AppMembershipPlan {
    id: string;
    name: string;
    durationDays: number;
    price: number;
    description: string;
    popular?: boolean;
}

const membershipPlansList: AppMembershipPlan[] = [
    { id: '10d', name: '10 Days', durationDays: 10, price: 1, description: 'Short-term access for 10 days.' },
    { id: '30d', name: '30 Days', durationDays: 30, price: 99, description: 'Basic access for one month.' },
    { id: '90d', name: '90 Days', durationDays: 90, price: 199, description: 'Best value for quarterly access.', popular: true },
    { id: '180d', name: '180 Days', durationDays: 180, price: 299, description: 'Half-year uninterrupted access.' },
    { id: '365d', name: '1 Year', durationDays: 365, price: 399, description: 'Maximum savings for yearly access.' },
];

// --- Notification System ---
type NotificationType = 'success' | 'error' | 'info';

interface Notification {
  id: number;
  message: string;
  type: NotificationType;
}

interface NotificationContextType {
  addNotification: (message: string, type: NotificationType) => void;
}

export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context.addNotification;
};

const notificationConfig = {
  success: { icon: CheckCircle, color: 'text-green-300' },
  error: { icon: XCircle, color: 'text-red-300' },
  info: { icon: Info, color: 'text-blue-300' },
};

const NotificationItem: React.FC<{ notification: Notification; onDismiss: () => void; }> = ({ notification, onDismiss }) => {
  const config = notificationConfig[notification.type];

  return (
    <div className={`w-full bg-[#2c2d55]/95 backdrop-blur-md border border-gray-700/50 rounded-lg shadow-lg p-3 flex items-start space-x-3 animate-slide-down-fade-in`}>
      <config.icon size={24} className={config.color} />
      <p className="flex-grow text-white font-medium text-sm pt-0.5">{notification.message}</p>
      <button onClick={onDismiss} className="text-gray-400 hover:text-white flex-shrink-0">
        <XIcon size={18} />
      </button>
    </div>
  );
};

const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const removeNotification = useCallback((id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const addNotification = useCallback((message: string, type: NotificationType) => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { id, message, type }]);
    const timer = setTimeout(() => {
      removeNotification(id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [removeNotification]);

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-[9999] space-y-2 pointer-events-none">
        {notifications.map(notification => (
          <div key={notification.id} className="pointer-events-auto">
            <NotificationItem
              notification={notification}
              onDismiss={() => removeNotification(notification.id)}
            />
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};
// --- End Notification System ---

function AppContent() {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [authScreen, setAuthScreen] = useState<'login' | 'signup'>('login');
  const [navigationHistory, setNavigationHistory] = useState<Screen[]>([]);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [likedProductIds, setLikedProductIds] = useState<Set<string>>(new Set());
  const [showTutorial, setShowTutorial] = useState(false);

  const [purchaseInfo, setPurchaseInfo] = useState<{product: Product, paymentId: string} | null>(null);
  const [productToConfirm, setProductToConfirm] = useState<Product | null>(null);
  const [viewingSellerId, setViewingSellerId] = useState<string | null>(null);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [uploadTasks, setUploadTasks] = useState<UploadTask[]>([]);
  const [pendingListings, setPendingListings] = useState<Record<string, PendingListing>>({});
  
  const addNotification = useNotification();


  // All hooks must be called at the top level, before any conditional returns.
  const publishedProducts = useMemo(() => products.filter(p => p.status !== 'draft'), [products]);

  const navigateTo = (screen: Screen) => {
    setNavigationHistory(prev => [...prev, activeScreen]);
    setActiveScreen(screen);
  };
  
  const handleBack = () => {
    if (navigationHistory.length > 0) {
      const lastScreen = navigationHistory[navigationHistory.length - 1];
      setNavigationHistory(prev => prev.slice(0, -1));
      setActiveScreen(lastScreen);
    } else {
      setActiveScreen('home'); // Fallback if history is empty
    }
  };

  const setScreenAsRoot = (screen: Screen) => {
    setNavigationHistory([]);
    setActiveScreen(screen);
  }

  useEffect(() => {
    let userSnapshotUnsubscribe: Unsubscribe | null = null;
    let followingSnapshotUnsubscribe: Unsubscribe | null = null;
    let likesSnapshotUnsubscribe: Unsubscribe | null = null;

    const authUnsubscribe = onAuthStateChanged(auth, (fbUser) => {
      // Clean up previous user's snapshot listeners
      if (userSnapshotUnsubscribe) userSnapshotUnsubscribe();
      if (followingSnapshotUnsubscribe) followingSnapshotUnsubscribe();
      if (likesSnapshotUnsubscribe) likesSnapshotUnsubscribe();

      if (fbUser) {
        setFirebaseUser(fbUser);
        const userDocRef = doc(db, "users", fbUser.uid);
        
        userSnapshotUnsubscribe = onSnapshot(userDocRef, (doc) => {
          if (doc.exists()) {
            const userData = doc.data();
            const isAdmin = userData.email === ADMIN_EMAIL || userData.mobile === ADMIN_MOBILE;

            let processedMembership = userData.membership;

            // Data migration logic for older membership structures that lack a startDate
            if (processedMembership && processedMembership.endDate && !processedMembership.startDate) {
                const planDetails = membershipPlansList.find(p => p.name === processedMembership.planName);
                if (planDetails) {
                    const endDate = new Date(processedMembership.endDate);
                    const startDate = new Date(endDate);
                    startDate.setDate(endDate.getDate() - planDetails.durationDays);
                    processedMembership = {
                        ...processedMembership,
                        startDate: startDate.toISOString(),
                    };
                } else {
                    // Fallback for unknown plans: use endDate as startDate to prevent crash
                    processedMembership = {
                        ...processedMembership,
                        startDate: processedMembership.endDate,
                    };
                }
            }

            // Create a robust user object with defaults and correct types to prevent crashes
            const completeUser: User = {
              uid: fbUser.uid,
              email: fbUser.email || userData.email || '',
              username: userData.username || 'User',
              photoURL: userData.photoURL || null,
              balance: Number(userData.balance || 0),
              mobile: userData.mobile || '',
              membership: processedMembership,
              followersCount: userData.followersCount || 0,
              followingCount: userData.followingCount || 0,
              hasCompletedTutorial: userData.hasCompletedTutorial || false,
            };
            
            if (isAdmin) {
                completeUser.membership = {
                    planName: 'Lifetime Admin',
                    startDate: new Date().toISOString(),
                    endDate: '9999-12-31T23:59:59.999Z'
                };
            }


            setUser(completeUser);
            
            if (!completeUser.hasCompletedTutorial) {
                setShowTutorial(true);
            } else {
                setShowTutorial(false);
            }
          } else {
            console.error("User document not found for UID:", fbUser.uid);
            setUser(null);
          }
        }, (error) => {
           console.error("Error fetching user document:", error);
           setUser(null);
        });

        const followingCollection = collection(db, `users/${fbUser.uid}/following`);
        followingSnapshotUnsubscribe = onSnapshot(followingCollection, (snapshot) => {
            const newFollowingIds = new Set<string>();
            snapshot.forEach(doc => newFollowingIds.add(doc.id));
            setFollowingIds(newFollowingIds);
        });
        
        const likesCollection = collection(db, `users/${fbUser.uid}/likes`);
        likesSnapshotUnsubscribe = onSnapshot(likesCollection, (snapshot) => {
            const newLikedIds = new Set<string>();
            snapshot.forEach(doc => newLikedIds.add(doc.id));
            setLikedProductIds(newLikedIds);
        });

      } else {
        setFirebaseUser(null);
        setUser(null);
        setFollowingIds(new Set());
        setLikedProductIds(new Set());
        setShowTutorial(false);
      }
      setLoading(false);
    });

    return () => {
      authUnsubscribe();
      if (userSnapshotUnsubscribe) userSnapshotUnsubscribe();
      if (followingSnapshotUnsubscribe) followingSnapshotUnsubscribe();
      if (likesSnapshotUnsubscribe) likesSnapshotUnsubscribe();
    };
  }, []);

  // Fetch products from Firestore
  useEffect(() => {
    const productsCollection = collection(db, "products");
    const q = query(productsCollection, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const productsData: Product[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        productsData.push({
          id: doc.id,
          name: data.name || 'Untitled Product',
          description: data.description || 'No description provided.',
          price: Number(data.price || 0),
          category: data.category || 'Uncategorized',
          imageUrls: data.imageUrls || [],
          videoUrls: data.videoUrls || [],
          sellerId: data.sellerId,
          sellerName: data.sellerName || 'Unknown Seller',
          sellerPhotoURL: data.sellerPhotoURL,
          details: data.details || {},
          status: data.status || 'published',
          createdAt: data.createdAt,
          likesCount: data.likesCount || 0,
          commentsCount: data.commentsCount || 0,
        });
      });
      setProducts(productsData);
    }, (error) => {
        console.error("Error fetching products:", error);
    });

    return () => unsubscribe();
  }, []);

  // Fetch transactions from Firestore
  useEffect(() => {
    if (user) {
      const transactionsCollection = collection(db, `users/${user.uid}/transactions`);
      const q = query(transactionsCollection, orderBy("date", "desc"));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const transactionsData: Transaction[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          transactionsData.push({
            id: doc.id,
            description: data.description,
            amount: data.amount,
            date: data.date && data.date.toDate ? data.date.toDate().toISOString() : (data.date || new Date().toISOString()),
            status: data.status,
            type: data.type,
            productId: data.productId,
            productName: data.productName,
            walletContribution: data.walletContribution,
          });
        });
        setTransactions(transactionsData);
      });
      
      return () => unsubscribe();
    } else {
      setTransactions([]);
    }
  }, [user]);
  
  // Effect to process pending listings when uploads are complete
    useEffect(() => {
        // Fix: Explicitly type 'listing' as PendingListing in callbacks to resolve type inference errors.
        const listingsReady = Object.values(pendingListings).filter((listing: PendingListing) => 
            listing.uploadedImageUrls.length === listing.imageCount &&
            listing.uploadedVideoUrls.length === listing.videoCount
        );

        if (listingsReady.length > 0) {
            listingsReady.forEach((listing: PendingListing) => {
                handleListForSale(listing.data, listing.uploadedVideoUrls, listing.uploadedImageUrls)
                    .then(() => {
                        // On success, remove from pending
                        setPendingListings(prev => {
                            const newListings = { ...prev };
                            delete newListings[listing.submissionId];
                            return newListings;
                        });
                    })
                    .catch(error => {
                        console.error("Failed to finalize listing after upload:", error);
                        // Optionally update UI to show this finalization failed
                    });
            });
        }
    }, [pendingListings, uploadTasks]);

    // Effect to auto-dismiss successful uploads
    useEffect(() => {
        if (uploadTasks.length === 0) return;

        const allFinished = uploadTasks.every(task => task.status === 'success' || task.status === 'error');
        if (allFinished) {
            const hasErrors = uploadTasks.some(task => task.status === 'error');
            if (!hasErrors) {
                const timer = setTimeout(() => {
                    setUploadTasks([]); // Clear all successful tasks after a delay
                }, 3000); // 3 seconds
                return () => clearTimeout(timer);
            }
        }
    }, [uploadTasks]);


  const handleCompleteTutorial = async () => {
    if (!user) return;
    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, { hasCompletedTutorial: true });
      setShowTutorial(false);
    } catch (error) {
      console.error("Failed to update tutorial status:", error);
    }
  };

  const startBackgroundUpload = (
        data: any, 
        videosToUpload: { id: string; file: File; }[], 
        imagesToUpload: { id: string; file: File; }[]
    ) => {
        if (!user) return;
        
        const submissionId = `sub_${Date.now()}`;

        // Create a pending listing record
        setPendingListings(prev => ({
            ...prev,
            [submissionId]: {
                submissionId,
                data,
                imageCount: imagesToUpload.length,
                videoCount: videosToUpload.length,
                uploadedImageUrls: [],
                uploadedVideoUrls: [],
            }
        }));

        const uploadFile = (fileToUpload: { id: string; file: File }, isVideo: boolean) => {
            const { id, file } = fileToUpload;
            const task: UploadTask = {
                id,
                fileName: file.name,
                fileSize: file.size,
                progress: 0,
                status: 'uploading',
                submissionId,
            };

            setUploadTasks(prev => [...prev, task]);
            
            const fileName = `${user.uid}/${Date.now()}_${file.name}`;
            const storageRef = ref(storage, `products/${fileName}`);
            const uploadTask = uploadBytesResumable(storageRef, file);

            uploadTask.on('state_changed',
                (snapshot: UploadTaskSnapshot) => {
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setUploadTasks(prev => prev.map(t => t.id === id ? { ...t, progress } : t));
                },
                (error) => {
                    console.error(`Upload failed for ${file.name}:`, error);
                    setUploadTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'error', error: error.message } : t));
                },
                async () => {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    setUploadTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'success', progress: 100 } : t));
                    
                    // Add URL to the correct pending listing
                    setPendingListings(prev => {
                        const listing = prev[submissionId];
                        if (listing) {
                            const updatedUrls = isVideo 
                                ? [...listing.uploadedVideoUrls, downloadURL] 
                                : [...listing.uploadedImageUrls, downloadURL];
                            
                            return {
                                ...prev,
                                [submissionId]: {
                                    ...listing,
                                    [isVideo ? 'uploadedVideoUrls' : 'uploadedImageUrls']: updatedUrls,
                                }
                            };
                        }
                        return prev;
                    });
                }
            );
        };
        
        imagesToUpload.forEach(img => uploadFile(img, false));
        videosToUpload.forEach(vid => uploadFile(vid, true));
        
        // Navigate away immediately
        if (data.category === 'Shots') {
            setScreenAsRoot('shots');
        } else {
            setScreenAsRoot('home');
        }
    };

  const handleListForSale = async (data: any, videoUrls: string[], imageUrls: string[]) => {
    if (!user) throw new Error("User not authenticated.");
    
    try {
        const { title, description, price, category, ...details } = data;

        const newProduct = {
            name: title,
            description: description,
            price: Number(price),
            category: category,
            imageUrls,
            videoUrls,
            sellerId: user.uid,
            sellerName: user.username,
            sellerPhotoURL: user.photoURL || '',
            details: details,
            createdAt: serverTimestamp(),
            status: 'published',
            likesCount: 0,
            commentsCount: 0,
        };

        await addDoc(collection(db, "products"), newProduct);

        addNotification("Your item has been listed for sale!", "success");
        localStorage.removeItem('sellScreenDraft');
        localStorage.removeItem('uploadShotDraft');

    } catch (error) {
        console.error("Error listing product:", error);
        addNotification("Failed to list item. Please try again.", "error");
        throw error;
    }
  };

  const handlePurchase = (product: Product) => {
     if (!user) return;
     setProductToConfirm(product);
  };
    
  const initiateRazorpayPayment = (
    amountToPay: number,
    transactionId: string,
    onSuccess: (paymentId: string) => void,
    description: string
    ) => {
      if (!user) return;

      const options = {
          key: "rzp_live_offjHrfD3lmqDL",
          amount: amountToPay * 100,
          currency: "INR",
          name: "Digital Store",
          description,
          handler: (response: any) => {
              onSuccess(response.razorpay_payment_id);
          },
          prefill: {
              name: user.username,
              email: user.email,
              contact: user.mobile || "9999999999",
          },
          notes: {
              transaction_id: transactionId,
          },
          theme: {
              color: "#202142",
          },
          modal: {
              ondismiss: () => {
                  console.log('Payment modal dismissed. Transaction is pending.');
              },
          },
      };

      try {
          // @ts-ignore
          const rzp = new window.Razorpay(options);
           rzp.on('payment.failed', (response: any) => {
                addNotification(`Payment Failed: ${response.error.description}`, 'error');
                updateDoc(doc(db, `users/${user.uid}/transactions`, transactionId), { status: 'Failed' });
            });
          rzp.open();
      } catch (error) {
          console.error("Razorpay Error:", error);
          addNotification("Could not initialize payment. Please try again.", "error");
      }
  };

  const confirmPurchase = async () => {
    if (!user || !productToConfirm) return;

    const product = productToConfirm;
    const userRef = doc(db, "users", user.uid);
    const transactionsRef = collection(db, `users/${user.uid}/transactions`);

    // Case 1: Full payment from wallet
    if (user.balance >= product.price) {
        try {
            await runTransaction(db, async (transaction) => {
                transaction.update(userRef, { balance: increment(-product.price) });
                transaction.set(doc(transactionsRef), {
                    description: `Purchase: ${product.name}`,
                    amount: product.price,
                    date: serverTimestamp(),
                    status: 'Successful',
                    type: 'purchase',
                    productId: product.id,
                    productName: product.name,
                    walletContribution: product.price,
                });
            });
            setPurchaseInfo({ product, paymentId: `wallet_${Date.now()}` });
        } catch (error) {
            console.error("Wallet purchase transaction failed: ", error);
            addNotification("Purchase failed. Please try again.", "error");
        }
    } else {
        // Case 2: Partial wallet + Gateway payment
        const walletContribution = user.balance;
        const remainingAmount = product.price - walletContribution;

        try {
            const pendingTxDoc = await addDoc(transactionsRef, {
                description: `Purchase: ${product.name}`,
                amount: product.price,
                date: serverTimestamp(),
                status: 'Pending',
                type: 'purchase',
                productId: product.id,
                productName: product.name,
                walletContribution: walletContribution > 0 ? walletContribution : 0,
            });

            const onSuccess = (paymentId: string) => {
                runTransaction(db, async (transaction) => {
                    transaction.update(doc(db, `users/${user.uid}/transactions`, pendingTxDoc.id), { 
                        status: 'Successful', 
                        paymentId 
                    });
                    if (walletContribution > 0) {
                        transaction.update(userRef, { balance: 0 }); // Use up the entire wallet balance
                    }
                }).then(() => {
                    setPurchaseInfo({ product, paymentId });
                }).catch(err => {
                    console.error("Failed to finalize partial purchase:", err);
                    addNotification("Payment was successful but failed to update records. Please contact support.", "error");
                });
            };

            initiateRazorpayPayment(remainingAmount, pendingTxDoc.id, onSuccess, `Pay for ${product.name}`);

        } catch (error) {
            console.error("Failed to create pending transaction:", error);
            addNotification("Could not initiate purchase. Please try again.", "error");
        }
    }
    setProductToConfirm(null);
  };
  
  const cancelPurchase = () => {
    setProductToConfirm(null);
  };


  const handleInitiateAddFunds = async (amount: number) => {
    if (!user) return;

    try {
        const transactionsRef = collection(db, `users/${user.uid}/transactions`);
        const pendingTxDoc = await addDoc(transactionsRef, {
            description: `Add funds`,
            amount: amount,
            date: serverTimestamp(),
            status: 'Pending',
            type: 'deposit',
        });
        
        const onSuccess = (paymentId: string) => {
             runTransaction(db, async (transaction) => {
                transaction.update(doc(db, `users/${user.uid}/transactions`, pendingTxDoc.id), { status: 'Successful', paymentId });
                transaction.update(doc(db, "users", user.uid), { balance: increment(amount) });
            }).then(() => {
                addNotification("Funds added successfully!", "success");
                setScreenAsRoot('profile');
            }).catch(err => {
                console.error("Failed to finalize add funds:", err);
                addNotification("Payment was successful but failed to update records. Please contact support.", "error");
            });
        };

        initiateRazorpayPayment(amount, pendingTxDoc.id, onSuccess, `Add ₹${amount} to wallet`);

    } catch (error) {
        console.error("Failed to create pending transaction for add funds:", error);
        addNotification("Could not initiate payment. Please try again.", "error");
    }
  };

   const handleRetryPayment = (tx: Transaction) => {
    if (!user) return;
    const productForRetry = tx.productId ? products.find(p => p.id === tx.productId) : null;

    if (tx.type === 'deposit') {
        const onSuccess = (paymentId: string) => {
            runTransaction(db, async (transaction) => {
                transaction.update(doc(db, `users/${user.uid}/transactions`, tx.id), { status: 'Successful', paymentId });
                transaction.update(doc(db, "users", user.uid), { balance: increment(tx.amount) });
            }).then(() => {
                addNotification("Funds added successfully!", "success");
            }).catch(err => console.error("Retry payment finalization failed:", err));
        };
        initiateRazorpayPayment(tx.amount, tx.id, onSuccess, `Add ₹${tx.amount} to wallet`);
    } else if (tx.type === 'purchase' && productForRetry) {
        const walletContribution = tx.walletContribution || 0;
        const gatewayAmount = tx.amount - walletContribution;

        if (gatewayAmount <= 0) { 
             addNotification("Error: Invalid amount for payment retry.", "error");
             return;
        }

        const onSuccess = (paymentId: string) => {
            runTransaction(db, async (transaction) => {
                transaction.update(doc(db, `users/${user.uid}/transactions`, tx.id), { status: 'Successful', paymentId });
                if (walletContribution > 0) {
                    const userDoc = await transaction.get(doc(db, "users", user.uid));
                    const currentBalance = userDoc.data()?.balance || 0;
                    transaction.update(doc(db, "users", user.uid), { balance: Math.max(0, currentBalance - walletContribution) });
                }
            }).then(() => {
                setPurchaseInfo({ product: productForRetry, paymentId });
            }).catch(err => console.error("Retry purchase finalization failed:", err));
        };
        
        initiateRazorpayPayment(gatewayAmount, tx.id, onSuccess, `Pay for ${tx.productName}`);
    } else {
        addNotification("Could not retry payment. Product information is missing.", "error");
    }
};


  const handlePurchaseMembership = async (plan: MembershipPlan) => {
    if (!user) return;

    try {
        const now = new Date();
        const currentEndDate = (user.membership && new Date(user.membership.endDate) > now) 
            ? new Date(user.membership.endDate) 
            : now;

        const newEndDate = new Date(currentEndDate);
        newEndDate.setDate(currentEndDate.getDate() + plan.durationDays);

        const membershipData = {
            planName: plan.name,
            startDate: now.toISOString(),
            endDate: newEndDate.toISOString()
        };
        
        await updateDoc(doc(db, "users", user.uid), { membership: membershipData });
        
        await addDoc(collection(db, `users/${user.uid}/transactions`), {
            description: `Membership Purchase: ${plan.name}`,
            amount: plan.price,
            date: serverTimestamp(),
            status: 'Successful',
            type: 'purchase',
            paymentId: plan.paymentId,
        });
        
        navigateTo('membershipStatus');
    } catch (error) {
        console.error("Error purchasing membership:", error);
        addNotification("Failed to update membership.", "error");
    }
  };

  const handleViewSeller = (sellerId: string) => {
      setViewingSellerId(sellerId);
      navigateTo('sellerProfile');
  };

  const handleFollowToggle = async (sellerId: string) => {
      if (!user || user.uid === sellerId) return;

      const currentUserRef = doc(db, "users", user.uid);
      const sellerRef = doc(db, "users", sellerId);
      const followingRef = doc(db, `users/${user.uid}/following`, sellerId);
      const followerRef = doc(db, `users/${sellerId}/followers`, user.uid);

      try {
          await runTransaction(db, async (transaction) => {
              const isFollowing = followingIds.has(sellerId);
              
              if (isFollowing) {
                  transaction.delete(followingRef);
                  transaction.delete(followerRef);
                  transaction.update(currentUserRef, { followingCount: increment(-1) });
                  transaction.update(sellerRef, { followersCount: increment(-1) });
              } else {
                  transaction.set(followingRef, { followedAt: serverTimestamp() });
                  transaction.set(followerRef, {
                      followerId: user.uid,
                      followerName: user.username,
                      followerPhotoURL: user.photoURL || '',
                      followedAt: serverTimestamp()
                  });
                  transaction.update(currentUserRef, { followingCount: increment(1) });
                  transaction.update(sellerRef, { followersCount: increment(1) });
              }
          });
      } catch (error) {
          console.error("Follow/Unfollow transaction failed: ", error);
          addNotification("Could not complete action. Please try again.", "error");
      }
  };

  const handleLikeToggle = async (productId: string) => {
      if (!user) return;
      const productRef = doc(db, "products", productId);
      const userLikeRef = doc(db, `users/${user.uid}/likes`, productId);

      try {
        await runTransaction(db, async (transaction) => {
            const isLiked = likedProductIds.has(productId);

            if (isLiked) {
                transaction.delete(userLikeRef);
                transaction.update(productRef, { likesCount: increment(-1) });
            } else {
                transaction.set(userLikeRef, { likedAt: serverTimestamp() });
                transaction.update(productRef, { likesCount: increment(1) });
            }
        });
      } catch (error) {
          console.error("Like/Unlike transaction failed: ", error);
          addNotification("Could not complete action. Please try again.", "error");
      }
  };

  const handleCommentClick = () => {
      addNotification("Commenting feature is coming soon!", "info");
  };

  const handleDownloadShot = async (shotProduct: Product) => {
    if (!user || !shotProduct.videoUrls || shotProduct.videoUrls.length === 0) return;

    const isPremium = user.membership && new Date(user.membership.endDate) > new Date();
    if (!isPremium) {
        addNotification("Only premium members can download videos. Please upgrade your plan.", "info");
        navigateTo('membership');
        return;
    }

    addNotification("Starting download... This may take a moment.", "info");

    try {
        const videoUrl = shotProduct.videoUrls[0];
        
        // Create a reference from the HTTPS download URL
        const videoRef = ref(storage, videoUrl);
        
        // Get metadata to find the content type
        const metadata = await getMetadata(videoRef);
        const mimeType = metadata.contentType || 'video/mp4'; // Fallback to a common type

        // Download the file as a byte array
        const videoBytes = await getBytes(videoRef);
        
        // Create a blob from the byte array
        const videoBlob = new Blob([videoBytes], { type: mimeType });

        const videoElement = document.createElement('video');
        const videoObjectUrl = URL.createObjectURL(videoBlob);
        videoElement.src = videoObjectUrl;
        videoElement.muted = true;

        await new Promise(resolve => {
            videoElement.onloadedmetadata = resolve;
        });

        const canvas = document.createElement('canvas');
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error("Could not get canvas context");

        const mediaStream = new (window as any).MediaStream();
        const canvasStream = canvas.captureStream();
        mediaStream.addTrack(canvasStream.getVideoTracks()[0]);

        const audioContext = new AudioContext();
        const audioDestination = audioContext.createMediaStreamDestination();
        const mediaElementSource = audioContext.createMediaElementSource(videoElement);
        mediaElementSource.connect(audioDestination);
        if (audioDestination.stream.getAudioTracks().length > 0) {
            mediaStream.addTrack(audioDestination.stream.getAudioTracks()[0]);
        }

        const recorder = new MediaRecorder(mediaStream, { mimeType: 'video/webm' });
        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => chunks.push(e.data);
        
        recorder.onstop = () => {
            const completeBlob = new Blob(chunks, { type: 'video/webm' });
            const downloadUrl = URL.createObjectURL(completeBlob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = `${shotProduct.name}_ARJ_STORE.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(videoObjectUrl);
            URL.revokeObjectURL(downloadUrl);
            addNotification("Download complete!", "success");
        };

        recorder.start();
        videoElement.play();

        const watermarkText = "ARJ STORE";
        let x = 50, y = 50, dx = 1.5, dy = 1.5;
        
        const drawFrame = () => {
            if (videoElement.paused || videoElement.ended) return;
            ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
            
            ctx.font = 'bold 24px Arial';
            const textWidth = ctx.measureText(watermarkText).width;
            if (x + textWidth > canvas.width || x < 0) dx = -dx;
            if (y > canvas.height - 10 || y < 30) dy = -dy;
            x += dx;
            y += dy;
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fillText(watermarkText, x, y);

            requestAnimationFrame(drawFrame);
        };
        drawFrame();
        
        videoElement.onended = () => {
            recorder.stop();
        };

    } catch (error) {
        console.error("Download failed:", error);
        addNotification("Could not download video. An error occurred.", "error");
    }
  };
  
  const dismissUploadTask = (taskId: string) => {
    setUploadTasks(prev => prev.filter(t => t.id !== taskId));
  };

    const handleEditListing = (product: Product) => {
        setProductToEdit(product);
        navigateTo('editListing');
    };
    
    const handleUpdateListing = async (
        productId: string,
        updatedData: any,
        newImages: File[],
        newVideos: File[],
        imagesToDelete: string[],
        videosToDelete: string[]
    ) => {
        if (!user) throw new Error("User not authenticated");

        // 1. Delete files marked for removal
        const filesToDelete = [...imagesToDelete, ...videosToDelete];
        await Promise.all(filesToDelete.map(async (url) => {
            try {
                const fileRef = ref(storage, url);
                await deleteObject(fileRef);
            } catch (error: any) {
                // It's okay if the file doesn't exist, log other errors
                if (error.code !== 'storage/object-not-found') {
                    console.error(`Failed to delete file: ${url}`, error);
                }
            }
        }));

        // 2. Upload new files
        const uploadFile = async (file: File) => {
            const fileName = `${user.uid}/${Date.now()}_${file.name}`;
            const storageRef = ref(storage, `products/${fileName}`);
            await uploadBytesResumable(storageRef, file);
            return getDownloadURL(storageRef);
        };
        const newImageUrls = await Promise.all(newImages.map(uploadFile));
        const newVideoUrls = await Promise.all(newVideos.map(uploadFile));

        // 3. Update Firestore document
        const productRef = doc(db, "products", productId);
        const currentProduct = products.find(p => p.id === productId);
        if (!currentProduct) throw new Error("Product not found");

        const finalImageUrls = [
            ...currentProduct.imageUrls.filter(url => !imagesToDelete.includes(url)),
            ...newImageUrls
        ];
        const finalVideoUrls = [
            ...(currentProduct.videoUrls || []).filter(url => !videosToDelete.includes(url)),
            ...newVideoUrls
        ];
        
        const { title, description, price, ...details } = updatedData;
        
        await updateDoc(productRef, {
            name: title,
            description: description,
            price: Number(price),
            details: details,
            imageUrls: finalImageUrls,
            videoUrls: finalVideoUrls
        });
        
        setScreenAsRoot('myListings');
    };

    const handleDeleteListing = async (product: Product) => {
        if (!user || user.uid !== product.sellerId) {
            addNotification("You can only delete your own listings.", "error");
            return;
        }

        try {
            // Delete all associated files from Storage
            const filesToDelete = [...product.imageUrls, ...(product.videoUrls || [])];
            await Promise.all(filesToDelete.map(async (url) => {
                try {
                    const fileRef = ref(storage, url);
                    await deleteObject(fileRef);
                } catch (error: any) {
                     if (error.code !== 'storage/object-not-found') {
                        console.error(`Failed to delete storage file: ${url}`, error);
                    }
                }
            }));
            
            // Delete the Firestore document
            await deleteDoc(doc(db, "products", product.id));
            
            addNotification("Listing deleted successfully.", "success");
        } catch (error) {
            console.error("Failed to delete listing:", error);
            addNotification("An error occurred while deleting the listing.", "error");
        }
    };

    const handleToggleListingStatus = async (product: Product) => {
        const newStatus = product.status === 'published' ? 'draft' : 'published';
        const productRef = doc(db, "products", product.id);
        try {
            await updateDoc(productRef, {
                status: newStatus
            });
            addNotification(`Listing is now ${newStatus === 'published' ? 'public' : 'private'}.`, "success");
        } catch (error) {
            console.error("Error updating product status:", error);
            addNotification("Could not update listing status.", "error");
            throw error;
        }
    };

  const handleSellClick = () => {
    if (!user) return;

    const isMembershipActive = user.membership && new Date(user.membership.endDate) > new Date();

    if (!isMembershipActive) {
        addNotification("You need an active membership to sell items. Please purchase a plan first.", "info");
        navigateTo('membership');
        return;
    }

    if (user.membership?.planName === 'Lifetime Admin') {
        navigateTo('sell');
        return;
    }

    const currentPlanDetails = membershipPlansList.find(p => p.name === user.membership?.planName);

    if (currentPlanDetails && currentPlanDetails.price < 99) {
        addNotification("The ₹1 plan is for trial purposes. To sell items, please upgrade to a plan of ₹99 or more.", "info");
        navigateTo('membership');
        return;
    }

    navigateTo('sell');
  };

  const handleUploadShotClick = () => {
    if (!user) return;

    const isMembershipActive = user.membership && new Date(user.membership.endDate) > new Date();
    
    if (!isMembershipActive) {
        addNotification("You need an active membership to upload Shots. Please purchase a plan first.", "info");
        navigateTo('membership');
        return;
    }

    if (user.membership?.planName === 'Lifetime Admin') {
        navigateTo('uploadShot');
        return;
    }
    
    const currentPlanDetails = membershipPlansList.find(p => p.name === user.membership?.planName);

    if (currentPlanDetails && currentPlanDetails.price < 99) {
        addNotification("The ₹1 plan is for trial purposes. To upload Shots, please upgrade to a plan of ₹99 or more.", "info");
        navigateTo('membership');
        return;
    }

    navigateTo('uploadShot');
  };


  if (loading) {
    return (
        <div className="bg-[#10101f] min-h-screen flex items-center justify-center text-white">
            <Loader2 size={48} className="animate-spin text-blue-500" />
        </div>
    );
  }
  
  if (!user) {
    if (authScreen === 'login') {
        return <LoginScreen onSwitchToSignUp={() => setAuthScreen('signup')} />;
    }
    return <SignUpScreen onSwitchToLogin={() => setAuthScreen('login')} />;
  }

  const myListings = products.filter(p => p.sellerId === user.uid);


  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return <HomeScreen 
            products={publishedProducts} 
            onPurchase={handlePurchase} 
            onViewSeller={handleViewSeller}
            onFollowToggle={handleFollowToggle}
            followingIds={followingIds}
            currentUserId={user.uid}
        />;
      case 'history':
        return <HistoryScreen transactions={transactions} onRetryPayment={handleRetryPayment} />;
      case 'shots':
        return <ShotsScreen 
            products={publishedProducts} 
            onPurchase={handlePurchase} 
            onUploadClick={handleUploadShotClick} 
            onViewSeller={handleViewSeller} 
            onFollowToggle={handleFollowToggle} 
            followingIds={followingIds} 
            currentUserId={user.uid} 
            showBackButton={navigationHistory.length > 0} 
            onBack={handleBack} 
            user={user}
            likedProductIds={likedProductIds}
            onLikeToggle={handleLikeToggle}
            onCommentClick={handleCommentClick}
            onDownloadShot={handleDownloadShot}
        />;
      case 'membership':
        return <MembershipScreen user={user} onPurchaseMembership={handlePurchaseMembership} />;
      case 'membershipStatus':
        return <MembershipStatusScreen user={user} onBack={handleBack} />;
      case 'profile':
        return <ProfileScreen user={user} onNavigate={navigateTo} myListings={myListings} />;
      case 'editProfile':
          return <EditProfileScreen user={user} firebaseUser={firebaseUser} onBack={handleBack} />;
      case 'sell':
          return <SellScreen onBack={handleBack} onStartUpload={startBackgroundUpload} />
      case 'uploadShot':
          return <UploadShotScreen onBack={handleBack} onStartUpload={startBackgroundUpload} />
      case 'addFunds':
          return <AddFundsScreen onBack={handleBack} onInitiateAddFunds={handleInitiateAddFunds} currentBalance={user.balance} />
      case 'domainSetup':
          return <DomainSetupScreen onBack={handleBack} />
      case 'myListings':
          return <MyListingsScreen onBack={handleBack} listings={myListings} onEdit={handleEditListing} onDelete={handleDeleteListing} onToggleStatus={handleToggleListingStatus} />;
      case 'editListing':
          if (!productToEdit) {
              navigateTo('myListings');
              return null;
          }
          return <EditListingScreen product={productToEdit} onBack={() => navigateTo('myListings')} onUpdate={handleUpdateListing} />;
      case 'sellerProfile':
          if (!viewingSellerId) {
              navigateTo('shots'); // Fallback
              return null;
          }
          return <SellerProfileScreen sellerId={viewingSellerId} onBack={handleBack} onFollowToggle={handleFollowToggle} isFollowing={followingIds.has(viewingSellerId)} currentUserId={user.uid} />;
      default:
        return <HomeScreen 
            products={publishedProducts} 
            onPurchase={handlePurchase} 
            onViewSeller={handleViewSeller}
            onFollowToggle={handleFollowToggle}
            followingIds={followingIds}
            currentUserId={user.uid}
        />;
    }
  };

  const showNav = !['sell', 'addFunds', 'domainSetup', 'uploadShot', 'sellerProfile', 'editProfile', 'myListings', 'editListing', 'membershipStatus'].includes(activeScreen);
  const showHeader = !['sell', 'addFunds', 'domainSetup', 'shots', 'uploadShot', 'sellerProfile', 'editProfile', 'myListings', 'editListing'].includes(activeScreen);

  const isPartialPayment = productToConfirm && user && user.balance < productToConfirm.price;
  const remainingAmount = isPartialPayment ? productToConfirm.price - user.balance : 0;


  return (
    <div className="bg-[#10101f] min-h-screen text-white font-sans">
        {showTutorial && <Tutorial onComplete={handleCompleteTutorial} setActiveScreen={setActiveScreen} />}
        <div className={`max-w-md mx-auto relative ${showNav && activeScreen !== 'shots' ? 'pb-24' : ''}`}>
            {purchaseInfo && <PurchaseSuccessScreen product={purchaseInfo.product} paymentId={purchaseInfo.paymentId} onClose={() => setPurchaseInfo(null)}/>}
            
            {productToConfirm && user && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm" onClick={cancelPurchase}>
                    <div className="bg-[#2c2d55] rounded-xl shadow-lg w-full max-w-sm p-6 text-center animate-fade-in-up" onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl font-bold text-white mb-2">Confirm Purchase</h2>
                        <p className="text-gray-300 mb-4">
                            You are about to purchase <strong className="text-white">{productToConfirm.name}</strong>.
                        </p>
                        
                        <div className="text-left bg-[#202142] p-4 rounded-lg space-y-2 mb-6 border border-gray-700">
                             <div className="flex justify-between text-sm">
                                <span className="text-gray-400">Total Price:</span>
                                <span className="font-semibold text-white">₹{productToConfirm.price.toFixed(2)}</span>
                            </div>
                           {isPartialPayment && user.balance > 0 && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">From Wallet:</span>
                                    <span className="font-semibold text-green-400">- ₹{user.balance.toFixed(2)}</span>
                                </div>
                            )}
                             <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-600">
                                <span className="text-gray-300">{isPartialPayment ? "Amount to Pay:" : "From Wallet:"}</span>
                                <span className="text-green-400">₹{isPartialPayment ? remainingAmount.toFixed(2) : productToConfirm.price.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="flex justify-between space-x-4">
                            <button 
                                onClick={cancelPurchase} 
                                className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                                Cancel
                            </button>
                            <button 
                                onClick={confirmPurchase} 
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                                {isPartialPayment ? `Proceed to Pay ₹${remainingAmount.toFixed(2)}` : 'Confirm & Pay'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showHeader && <div className="p-4"><Header user={user} onSellClick={handleSellClick} showBackButton={navigationHistory.length > 0} onBack={handleBack} /></div>}
            <main className={activeScreen === 'shots' || activeScreen === 'sellerProfile' || activeScreen === 'editProfile' || activeScreen === 'myListings' || activeScreen === 'editListing' || activeScreen === 'membershipStatus' ? '' : 'p-4'}>
              {renderScreen()}
            </main>
            {showNav && <BottomNav activeScreen={activeScreen} onNavigate={navigateTo} />}
            
             {uploadTasks.length > 0 && (
                <GlobalUploadIndicator 
                    tasks={uploadTasks} 
                    onDismissTask={dismissUploadTask}
                />
            )}
        </div>
        <style>{`
            @keyframes fade-in-up {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in-up {
                animation: fade-in-up 0.3s ease-out forwards;
            }
            @keyframes shimmer {
                0% { background-position: -1000px 0; }
                100% { background-position: 1000px 0; }
            }
            .shimmer {
                background-image: linear-gradient(to right, #3b82f6 0%, #60a5fa 20%, #3b82f6 40%, #3b82f6 100%);
                background-repeat: no-repeat;
                background-size: 2000px 100%;
                animation: shimmer 2s linear infinite;
                color: transparent;
            }
            @keyframes slide-down-fade-in {
                from { opacity: 0; transform: translateY(-20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .animate-slide-down-fade-in {
                animation: slide-down-fade-in 0.4s ease-out forwards;
            }
        `}</style>
    </div>
  );
}

function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  )
}

export default App;