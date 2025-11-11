
import React, { useState, useEffect, useCallback } from 'react';
import type { Product, User } from '../App';
import { Upload, RefreshCw, ArrowLeft } from 'lucide-react';
import ShotPlayer from '../components/ShotPlayer';

export interface Shot {
  videoUrl: string;
  product: Product;
}

interface ShotsScreenProps {
  products: Product[];
  user: User;
  onUploadClick: () => void;
  onPurchase: (product: Product) => void;
  onViewSeller: (sellerId: string) => void;
  onFollowToggle: (sellerId: string) => void;
  followingIds: Set<string>;
  likedProductIds: Set<string>;
  onLikeToggle: (productId: string) => void;
  onCommentClick: () => void;
  onDownloadShot: (product: Product) => void;
  currentUserId: string;
  showBackButton: boolean;
  onBack: () => void;
}

const ShotsScreen: React.FC<ShotsScreenProps> = (props) => {
  const { products, onUploadClick, showBackButton, onBack, shuffleShots: propsShuffleShots } = props;
  const [shots, setShots] = useState<Shot[]>([]);

  const shuffleShots = useCallback(() => {
    const allShots: Shot[] = [];
    products.forEach(product => {
      if (product.videoUrls && product.videoUrls.length > 0) {
        product.videoUrls.forEach(videoUrl => {
          allShots.push({ videoUrl, product });
        });
      }
    });
    // Shuffle for variety
    setShots(allShots.sort(() => Math.random() - 0.5));
  }, [products]);

  useEffect(() => {
    shuffleShots();
  }, [shuffleShots]);

  if (shots.length === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center text-center p-4">
        <h1 className="text-2xl font-bold">No Shots Available</h1>
        <p className="text-gray-400 mt-2">There are no short videos to display right now.</p>
        <button
          onClick={onUploadClick}
          className="mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-lg flex items-center justify-center space-x-2 transition-colors text-lg"
        >
          <Upload size={20} />
          <span>Upload a Video</span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-screen bg-black">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex justify-between items-center p-4 bg-gradient-to-b from-black/60 to-transparent">
        <div className="flex items-center space-x-4">
            {showBackButton && (
                <button onClick={onBack} className="p-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors" aria-label="Go back">
                    <ArrowLeft size={24} className="text-white" />
                </button>
            )}
            <h1 className="text-2xl font-bold text-white">Shots</h1>
        </div>
        <div className="flex items-center space-x-2">
            <button
                onClick={shuffleShots}
                className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
                aria-label="Refresh shots"
            >
                <RefreshCw size={24} className="text-white" />
            </button>
            <button onClick={onUploadClick} className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
                <Upload size={24} className="text-white" />
            </button>
        </div>
      </header>

      {/* Shots container */}
      <div className="h-full w-full snap-y snap-mandatory overflow-y-auto scrollbar-hide">
        {shots.map((shot, index) => (
          <div key={`${shot.product.id}-${index}`} className="w-full h-full snap-start relative flex items-center justify-center">
            <ShotPlayer 
              shot={shot}
              onPurchase={props.onPurchase} 
              onViewSeller={props.onViewSeller} 
              onFollowToggle={props.onFollowToggle} 
              isFollowing={props.followingIds.has(shot.product.sellerId)}
              currentUserId={props.currentUserId}
              isLiked={props.likedProductIds.has(shot.product.id)}
              onLikeToggle={props.onLikeToggle}
              onCommentClick={props.onCommentClick}
              onDownloadClick={props.onDownloadShot}
            />
          </div>
        ))}
      </div>
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default ShotsScreen;