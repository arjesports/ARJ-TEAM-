
import React, { useState, useRef } from 'react';
import { Play } from 'lucide-react';

interface CustomVideoPlayerProps {
  src: string;
}

const CustomVideoPlayer: React.FC<CustomVideoPlayerProps> = ({ src }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };
  
  const handleVideoState = () => {
    if (videoRef.current) {
        setIsPlaying(!videoRef.current.paused);
    }
  }

  return (
    <div className="relative w-full h-full bg-black rounded-lg overflow-hidden group cursor-pointer" onClick={togglePlay}>
      <video
        ref={videoRef}
        src={src}
        onPlay={handleVideoState}
        onPause={handleVideoState}
        onEnded={() => setIsPlaying(false)}
        className="w-full h-full object-contain"
        loop
        playsInline
      />

      {/* Play Icon Overlay */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 pointer-events-none">
          <div className="bg-black bg-opacity-50 rounded-full p-4 transform transition-transform group-hover:scale-110">
            <Play size={48} className="text-white" fill="white" />
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomVideoPlayer;
