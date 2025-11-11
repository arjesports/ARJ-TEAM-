import React, { useState, useEffect, useMemo } from 'react';
import type { Product } from '../App';
import { Search, Gamepad2, Youtube, Instagram, ThumbsUp, Disc3, ShoppingCart, Info, UserCircle, X, ChevronLeft, ChevronRight, Share2 } from 'lucide-react';
import CustomVideoPlayer from '../components/CustomVideoPlayer';
import { useNotification } from '../App';


const ProductDetailModal: React.FC<{ product: Product; onClose: () => void; onPurchase: (product: Product) => void; }> = ({ product, onClose, onPurchase }) => {
    const media = [
        ...product.imageUrls.map(url => ({ type: 'image', url })),
        ...(product.videoUrls || []).map(url => ({ type: 'video', url }))
    ];
    const [currentIndex, setCurrentIndex] = useState(0);

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentIndex(prev => (prev === 0 ? media.length - 1 : prev - 1));
    };

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentIndex(prev => (prev === media.length - 1 ? 0 : prev - 1));
    };
    
    const handlePurchaseClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onPurchase(product);
        onClose(); // Close modal after initiating purchase
    }

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-0 sm:p-4 backdrop-blur-sm" onClick={onClose}>
            <div 
                className="bg-[#202142] rounded-none sm:rounded-2xl shadow-lg w-full h-full sm:h-auto sm:max-h-[90vh] max-w-lg flex flex-col animate-fade-in-up" 
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex-shrink-0 flex items-center justify-between p-4 border-b border-gray-700/50">
                    <h2 className="text-lg font-bold text-white">Product Details</h2>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>
                
                {/* Scrollable Content */}
                <div className="flex-grow overflow-y-auto">
                    {/* Media Carousel */}
                    {media.length > 0 && (
                        <div className="relative w-full aspect-video bg-black">
                            {media[currentIndex].type === 'image' ? (
                                <img src={media[currentIndex].url} alt={`Product image ${currentIndex + 1}`} className="w-full h-full object-contain" />
                            ) : (
                                <CustomVideoPlayer src={media[currentIndex].url} />
                            )}
                             {media.length > 1 && (
                                <>
                                    <button onClick={handlePrev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full hover:bg-black/80 transition-colors z-10"><ChevronLeft size={24} /></button>
                                    <button onClick={handleNext} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full hover:bg-black/80 transition-colors z-10"><ChevronRight size={24} /></button>
                                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2">
                                        {media.map((_, index) => (
                                            <div key={index} onClick={() => setCurrentIndex(index)} className={`w-2 h-2 rounded-full cursor-pointer transition-colors ${index === currentIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/80'}`}></div>
                                        ))}
                                    </div>
                                </>
                             )}
                        </div>
                    )}
                    
                    {/* Product Info */}
                    <div className="p-4 space-y-4">
                        <h3 className="text-2xl font-bold text-white">{product.name}</h3>
                        
                        <div className="flex items-center space-x-3 bg-[#2c2d55] p-3 rounded-lg">
                             {product.sellerPhotoURL ? (
                                <img src={product.sellerPhotoURL} alt={product.sellerName} className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                                <UserCircle size={40} className="text-gray-500" />
                            )}
                            <div>
                                <p className="text-sm text-gray-400">Sold by</p>
                                <p className="font-semibold text-white">{product.sellerName}</p>
                            </div>
                        </div>

                        <p className="text-gray-300">{product.description}</p>
                        
                        <div>
                            <h4 className="font-semibold text-gray-200 mb-2 border-b border-gray-700/50 pb-2">Details:</h4>
                            <ul className="text-sm text-gray-400 space-y-2 mt-2">
                                {Object.entries(product.details).map(([key, value]) => value && (
                                    <li key={key} className="flex justify-between">
                                        <strong className="text-gray-300 font-medium pr-2">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</strong> 
                                        <span className="text-right text-white">{value}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex-shrink-0 flex items-center justify-between p-4 border-t border-gray-700/50 bg-[#2c2d55]/50 backdrop-blur-sm">
                    <span className="text-3xl font-extrabold text-green-400">₹{product.price}</span>
                    <button 
                        onClick={handlePurchaseClick}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center space-x-2 transition-colors">
                        <ShoppingCart size={20} />
                        <span>Buy Now</span>
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

const categoryIcons: { [key: string]: React.ElementType } = {
  'Free Fire': Gamepad2,
  'BGMI': Gamepad2,
  'Carrom Pool': Disc3,
  'Facebook': ThumbsUp,
  'YouTube': Youtube,
  'Instagram': Instagram,
};

interface ProductCardProps {
  product: Product;
  onPurchase: (product: Product) => void;
  isFirst?: boolean;
  onViewSeller: (sellerId: string) => void;
  onFollowToggle: (sellerId: string) => void;
  isFollowing: boolean;
  currentUserId: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onPurchase, isFirst, onViewSeller, onFollowToggle, isFollowing, currentUserId }) => {
    const CategoryIcon = categoryIcons[product.category] || Gamepad2;
    const [showDetails, setShowDetails] = useState(false);
    const addNotification = useNotification();
    
    const handleShare = async () => {
        const shareData = {
            title: product.name,
            text: `Check out "${product.name}" on Digital Store!`,
            url: window.location.href, // Basic URL, can be enhanced with routing
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                // Fallback for browsers that don't support the Web Share API
                await navigator.clipboard.writeText(shareData.url);
                addNotification('Link copied to clipboard!', 'success');
            }
        } catch (error) {
            console.error('Error sharing:', error);
            // Fallback for when sharing is cancelled or fails
            await navigator.clipboard.writeText(shareData.url);
            addNotification('Sharing failed, link copied to clipboard instead.', 'info');
        }
    };
    
    return (
        <div id={isFirst ? 'tutorial-product-card' : undefined} className="bg-[#2c2d55] rounded-xl overflow-hidden shadow-lg flex flex-col transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-500/30">
            <div className="relative">
                <img src={product.imageUrls[0]} alt={product.name} className="w-full h-40 object-cover" />
                 <div className="absolute top-2 right-2 bg-black/60 px-2 py-1 rounded-full text-xs font-bold text-white flex items-center space-x-1">
                    <CategoryIcon size={14} />
                    <span>{product.category}</span>
                </div>
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-lg text-white truncate">{product.name}</h3>
                <p className="text-sm text-gray-400 mt-1 truncate flex-grow">{product.description}</p>
                
                <div className="flex justify-between items-center mt-4 pt-3 border-t border-gray-700/50">
                    <div 
                        className="flex items-center space-x-2 cursor-pointer group"
                        onClick={() => onViewSeller(product.sellerId)}
                    >
                        {product.sellerPhotoURL ? (
                            <img src={product.sellerPhotoURL} alt={product.sellerName} className="w-8 h-8 rounded-full object-cover border-2 border-transparent group-hover:border-blue-400 transition-colors" />
                        ) : (
                            <UserCircle size={32} className="text-gray-500" />
                        )}
                        <span className="text-sm text-gray-300 font-semibold group-hover:text-white transition-colors">{product.sellerName}</span>
                    </div>
                    
                    {product.sellerId !== currentUserId && (
                        <button
                            onClick={(e) => { e.stopPropagation(); onFollowToggle(product.sellerId); }}
                            className={`font-semibold py-1.5 px-4 rounded-lg transition-colors text-xs ${
                                isFollowing 
                                ? 'bg-transparent border border-gray-500 text-gray-300 hover:bg-white/10' 
                                : 'bg-blue-600/80 hover:bg-blue-600 text-white'
                            }`}
                        >
                            {isFollowing ? 'Following' : 'Follow'}
                        </button>
                    )}
                </div>
                
                <div className="flex justify-between items-center mt-3">
                    <span className="text-2xl font-extrabold text-green-400">₹{product.price}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3">
                     <button 
                        onClick={() => setShowDetails(true)}
                        className="w-full bg-gray-600/50 hover:bg-gray-600 text-white font-bold py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm">
                        <Info size={16} />
                        <span>Details</span>
                    </button>
                    <button
                        onClick={handleShare}
                        className="w-full bg-gray-600/50 hover:bg-gray-600 text-white font-bold py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm">
                        <Share2 size={16} />
                        <span>Share</span>
                    </button>
                    <button 
                        onClick={() => onPurchase(product)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm col-span-1">
                        <ShoppingCart size={16} />
                        <span>Buy Now</span>
                    </button>
                </div>
            </div>
            {showDetails && (
                <ProductDetailModal product={product} onClose={() => setShowDetails(false)} onPurchase={onPurchase} />
            )}
        </div>
    );
};


interface HomeScreenProps {
  products: Product[];
  onPurchase: (product: Product) => void;
  onViewSeller: (sellerId: string) => void;
  onFollowToggle: (sellerId: string) => void;
  followingIds: Set<string>;
  currentUserId: string;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ products, onPurchase, onViewSeller, onFollowToggle, followingIds, currentUserId }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

    const homeProducts = useMemo(() => 
        products.filter(p => p.category !== 'Shots'),
        [products]
    );

    useEffect(() => {
        const timerId = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 300); // 300ms delay

        return () => {
            clearTimeout(timerId);
        };
    }, [searchTerm]);

    const filteredProducts = homeProducts.filter(product => {
        // Robust filtering to prevent crashes from incomplete data
        if (!product) {
            return false;
        }
        const term = debouncedSearchTerm.toLowerCase();
        const productName = product.name || '';
        const productDesc = product.description || '';
        
        return productName.toLowerCase().includes(term) || productDesc.toLowerCase().includes(term);
    });

    return (
        <div className="space-y-6">
            <div className="relative">
                <input
                    type="text"
                    placeholder="Search accounts by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-[#2c2d55] border-2 border-transparent focus:border-blue-500 text-white placeholder-gray-400 rounded-lg py-3 pl-10 pr-4 focus:outline-none transition-colors"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            </div>

            {filteredProducts.length > 0 ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {filteredProducts.map((product, index) => (
                        <ProductCard 
                            key={product.id} 
                            product={product} 
                            onPurchase={onPurchase} 
                            isFirst={index === 0}
                            onViewSeller={onViewSeller}
                            onFollowToggle={onFollowToggle}
                            isFollowing={followingIds.has(product.sellerId)}
                            currentUserId={currentUserId}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 text-gray-400">
                    <p>No products found matching your criteria.</p>
                </div>
            )}
        </div>
    );
};

export default HomeScreen;
