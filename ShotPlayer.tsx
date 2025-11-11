import React, { useState, useRef, useEffect } from 'react';
import type { Shot } from '../screens/ShotsScreen';
import type { Product } from '../App';
import { Play, ShoppingCart, Share2, Heart, MessageCircle, Download, Loader2, PlusCircle } from 'lucide-react';
import { useNotification } from '../App';

interface ShotPlayerProps {
  shot: Shot;
  onPurchase: (product: Product) => void;
  onViewSeller: (sellerId: string) => void;
  onFollowToggle: (sellerId: string) => void;
  isFollowing: boolean;
  currentUserId: string;
  isLiked: boolean;
  onLikeToggle: (productId: string) => void;
  onCommentClick: () => void;
  onDownloadClick: (product: Product) => Promise<void>;
}

const formatCount = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num;
};


const ShotPlayer: React.FC<ShotPlayerProps> = ({ shot, onPurchase, onViewSeller, onFollowToggle, isFollowing, currentUserId, isLiked, onLikeToggle, onCommentClick, onDownloadClick }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const addNotification = useNotification();
  const product = shot.product;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => setIsPlaying(false));
        } else {
          video.pause();
        }
      },
      { threshold: 0.7 }
    );

    observer.observe(video);

    const handleVideoState = () => setIsPlaying(!video.paused);
    video.addEventListener('play', handleVideoState);
    video.addEventListener('pause', handleVideoState);

    return () => {
      observer.disconnect();
      video.removeEventListener('play', handleVideoState);
      video.removeEventListener('pause', handleVideoState);
    };
  }, []);

  const handleVideoClick = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };
  
  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDownloading(true);
    try {
      await onDownloadClick(product);
    } finally {
      setIsDownloading(false);
    }
  }

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareData = {
        title: product.name,
        text: `Check out this Shot for "${product.name}" on Digital Store!`,
        url: window.location.href,
    };
    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            await navigator.clipboard.writeText(shareData.url);
            addNotification('Link copied to clipboard!', 'success');
        }
    } catch (error) {
        console.error('Error sharing:', error);
        await navigator.clipboard.writeText(shareData.url);
        addNotification('Sharing failed, link copied to clipboard instead.', 'info');
    }
  };


  return (
    <div className="w-full h-full relative bg-black group" onClick={handleVideoClick}>
      <video
        ref={videoRef}
        src={shot.videoUrl}
        loop
        playsInline
        className="w-full h-full object-contain"
      />

      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20">
          <div className="bg-black/50 p-4 rounded-full">
            <Play size={64} className="text-white/80" fill="white" />
          </div>
        </div>
      )}
      
      {/* Overlay UI */}
      <div className="absolute inset-0 p-4 flex justify-between items-end pointer-events-none">
        {/* Left Side: Info */}
        <div className="flex-grow text-white w-4/5 pb-20 space-y-2">
            <div 
              className="flex items-center space-x-3 cursor-pointer pointer-events-auto"
              onClick={(e) => { e.stopPropagation(); onViewSeller(product.sellerId); }}
            >
              <h2 className="font-bold text-lg">@{product.sellerName}</h2>
              {product.sellerId !== currentUserId && (
                 <button 
                    onClick={(e) => { e.stopPropagation(); onFollowToggle(product.sellerId); }}
                    className={`font-semibold py-1 px-3 rounded-md transition-colors text-xs ${
                        isFollowing ? 'bg-transparent border border-gray-400 text-gray-300' : 'bg-white text-black'
                    }`}
                >
                    {isFollowing ? 'Following' : 'Follow'}
                 </button>
              )}
            </div>
            <p className="text-sm text-gray-200 line-clamp-2">{product.name}</p>
             <button
                onClick={(e) => { e.stopPropagation(); onPurchase(product); }}
                className="w-full bg-blue-600 hover:bg-blue-700 font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-base pointer-events-auto"
              >
                <ShoppingCart size={20} />
                <span>Buy Now (₹{product.price})</span>
            </button>
        </div>

        {/* Right Side: Actions */}
        <div className="flex flex-col items-center space-y-4 text-white pb-20">
            <div className="relative pointer-events-auto">
                <div onClick={(e) => {e.stopPropagation(); onViewSeller(product.sellerId);}} className="w-12 h-12 rounded-full border-2 border-white overflow-hidden cursor-pointer bg-gray-700">
                    <img src={product.sellerPhotoURL || undefined} alt={product.sellerName} className="w-full h-full object-cover"/>
                </div>
                 {product.sellerId !== currentUserId && !isFollowing && (
                    <button onClick={(e) => { e.stopPropagation(); onFollowToggle(product.sellerId); }} className="absolute -bottom-2 -right-2 bg-blue-500 rounded-full p-0.5">
                        <PlusCircle size={20} className="text-white" fill="black"/>
                    </button>
                 )}
            </div>

            <button onClick={(e) => { e.stopPropagation(); onLikeToggle(product.id); }} className="flex flex-col items-center pointer-events-auto">
                <Heart size={32} className={`transition-colors ${isLiked ? 'text-red-500' : 'text-white'}`} fill={isLiked ? 'currentColor' : 'none'} />
                <span className="text-sm font-semibold mt-1">{formatCount(product.likesCount || 0)}</span>
            </button>
            <button onClick={(e) => { e.stopPropagation(); onCommentClick(); }} className="flex flex-col items-center pointer-events-auto">
                <MessageCircle size={32} />
                <span className="text-sm font-semibold mt-1">{formatCount(product.commentsCount || 0)}</span>
            </button>
            <button onClick={handleShare} className="flex flex-col items-center pointer-events-auto">
                <Share2 size={32} />
                <span className="text-sm font-semibold mt-1">Share</span>
            </button>
             <button onClick={handleDownload} disabled={isDownloading} className="flex flex-col items-center pointer-events-auto disabled:opacity-50">
                {isDownloading ? <Loader2 className="animate-spin" size={32} /> : <Download size={32} />}
                <span className="text-sm font-semibold mt-1">{isDownloading ? '...' : 'Save'}</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default ShotPlayer;