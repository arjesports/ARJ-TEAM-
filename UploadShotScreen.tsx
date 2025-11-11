import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Video, ImagePlus, Upload, Loader2, X } from 'lucide-react';
import CustomVideoPlayer from '../components/CustomVideoPlayer';

interface UploadShotScreenProps {
  onBack: () => void;
  onStartUpload: (data: any, videos: { id: string, file: File }[], images: { id: string, file: File }[]) => void;
}

interface UploadableFile {
    id: string;
    file: File;
    previewUrl: string;
}

const formatFileSize = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const DRAFT_KEY = 'uploadShotDraft';

/**
 * Loads a saved draft from localStorage. This allows users to resume editing
 * if they navigate away from the page. Note: Only text-based form data
 * is saved due to browser storage limitations for files.
 */
const getInitialDraft = (): { title: string; price: string } => {
    const savedDraft = localStorage.getItem(DRAFT_KEY);
    if (savedDraft) {
        try {
            const draft = JSON.parse(savedDraft);
            return { title: draft.title || '', price: draft.price || '' };
        } catch (e) {
            console.error("Failed to parse shot draft, clearing it.", e);
            localStorage.removeItem(DRAFT_KEY);
        }
    }
    return { title: '', price: '' };
};

const UploadShotScreen: React.FC<UploadShotScreenProps> = ({ onBack, onStartUpload }) => {
    const initialDraft = getInitialDraft();
    const [title, setTitle] = useState(initialDraft.title);
    const [price, setPrice] = useState(initialDraft.price);
    const [video, setVideo] = useState<UploadableFile | null>(null);
    const [image, setImage] = useState<UploadableFile | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    
    const videoInputRef = useRef<HTMLInputElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);

    // This effect automatically saves the user's text input (title and price) to
    // localStorage. This creates a draft so work isn't lost.
    // It uses a debounce (500ms) to avoid saving on every keystroke.
    // Files are not saved and must be re-selected for security and technical reasons.
    useEffect(() => {
        const handler = setTimeout(() => {
            const draft = { title, price };
            localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [title, price]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isVideo: boolean) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            const previousFile = isVideo ? video : image;
            if (previousFile?.previewUrl) {
                URL.revokeObjectURL(previousFile.previewUrl);
            }

            const newFile: UploadableFile = {
                id: `${Date.now()}-${file.name}`,
                file,
                previewUrl: URL.createObjectURL(file),
            };
            if (isVideo) {
                setVideo(newFile);
                setErrors(prev => ({ ...prev, video: '' }));
            } else {
                setImage(newFile);
                setErrors(prev => ({ ...prev, image: '' }));
            }
        }
    };
    
    const removeFile = (isVideo: boolean) => {
        const fileToRemove = isVideo ? video : image;
        if (fileToRemove) {
            URL.revokeObjectURL(fileToRemove.previewUrl);
            if(isVideo) setVideo(null); else setImage(null);
        }
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!title.trim()) newErrors.title = 'Title is required.';
        if (!price.trim() || isNaN(Number(price)) || Number(price) <= 0) newErrors.price = 'A valid price is required.';
        if (!video) newErrors.video = 'A video is required.';
        if (!image) newErrors.image = 'A thumbnail image is required.';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate() || !image || !video) return;
        
        setIsSubmitting(true);

        const dataToSubmit = {
            title, 
            price, 
            description: `Shot: ${title}`, 
            category: 'Shots' 
        };
        const videosToUpload = [{ id: video.id, file: video.file }];
        const imagesToUpload = [{ id: image.id, file: image.file }];

        onStartUpload(dataToSubmit, videosToUpload, imagesToUpload);
        // Navigation will be handled in App.tsx
    };

    return (
        <div className="text-white pb-10">
            <div className="flex items-center space-x-4 mb-6">
                <button onClick={onBack} disabled={isSubmitting} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors disabled:opacity-50">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold">Upload a Shot</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="bg-[#2c2d55] p-5 rounded-xl space-y-4">
                    <h2 className="text-xl font-bold">Shot Video & Thumbnail</h2>
                    
                    <div>
                        <label className="text-sm font-semibold text-gray-300 mb-2 block">Video File</label>
                        {errors.video && <p className="text-red-400 text-xs mb-2 -mt-1">{errors.video}</p>}
                        {video ? (
                            <div className="w-full aspect-video bg-[#202142] rounded-lg overflow-hidden relative">
                                <CustomVideoPlayer src={video.previewUrl} />
                                <button type="button" onClick={() => removeFile(true)} disabled={isSubmitting} className="absolute top-2 right-2 bg-black/50 p-1 rounded-full hover:bg-red-500 transition-colors z-10 disabled:hidden" aria-label="Remove video"><X size={16} /></button>
                                <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-black/50 text-xs backdrop-blur-sm">
                                    <p className="text-gray-200 truncate">{video.file.name}</p>
                                    <p className="text-gray-300">{formatFileSize(video.file.size)}</p>
                                </div>
                            </div>
                        ) : (
                             <div onClick={() => videoInputRef.current?.click()} className={`flex flex-col items-center justify-center w-full aspect-video bg-[#202142] rounded-lg border-2 border-dashed cursor-pointer hover:bg-[#25264a] transition-colors ${errors.video ? 'border-red-500' : 'border-gray-600'}`}>
                                <Video size={48} className="text-gray-500 mb-2" />
                                <span className="text-gray-400 text-sm font-semibold text-center">Click to select a video</span>
                                <input type="file" ref={videoInputRef} onChange={(e) => handleFileChange(e, true)} accept="video/*" className="hidden" />
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="text-sm font-semibold text-gray-300 mb-2 block">Thumbnail Image</label>
                        {errors.image && <p className="text-red-400 text-xs mb-2 -mt-1">{errors.image}</p>}
                        {image ? (
                             <div className="w-full aspect-video bg-[#202142] rounded-lg overflow-hidden relative">
                                <img src={image.previewUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
                                <button type="button" onClick={() => removeFile(false)} disabled={isSubmitting} className="absolute top-2 right-2 bg-black/50 p-1 rounded-full hover:bg-red-500 transition-colors z-10 disabled:hidden" aria-label="Remove image"><X size={16} /></button>
                                 <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-black/50 text-xs backdrop-blur-sm">
                                    <p className="text-gray-200 truncate">{image.file.name}</p>
                                    <p className="text-gray-300">{formatFileSize(image.file.size)}</p>
                                </div>
                            </div>
                        ) : (
                             <div onClick={() => imageInputRef.current?.click()} className={`flex flex-col items-center justify-center w-full aspect-video bg-[#202142] rounded-lg border-2 border-dashed cursor-pointer hover:bg-[#25264a] transition-colors ${errors.image ? 'border-red-500' : 'border-gray-600'}`}>
                                <ImagePlus size={48} className="text-gray-500 mb-2" />
                                <span className="text-gray-400 text-sm font-semibold text-center">Click to select an image</span>
                                <input type="file" ref={imageInputRef} onChange={(e) => handleFileChange(e, false)} accept="image/*" className="hidden" />
                            </div>
                        )}
                    </div>
                </div>

                <fieldset disabled={isSubmitting} className="bg-[#2c2d55] p-5 rounded-xl space-y-4 disabled:opacity-70">
                    <h2 className="text-xl font-bold">Details</h2>
                    <div>
                        <label htmlFor="title" className="text-sm font-semibold text-gray-300 mb-1 block">Title</label>
                        <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required className={`w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none transition-colors ${errors.title ? 'border-red-500' : 'border-gray-600 focus:border-blue-500'}`}/>
                        {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
                    </div>
                     <div>
                        <label htmlFor="price" className="text-sm font-semibold text-gray-300 mb-1 block">Price (₹)</label>
                        <input type="number" id="price" value={price} onChange={(e) => setPrice(e.target.value)} required className={`w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none transition-colors ${errors.price ? 'border-red-500' : 'border-gray-600 focus:border-blue-500'}`}/>
                        {errors.price && <p className="text-red-400 text-xs mt-1">{errors.price}</p>}
                    </div>
                </fieldset>

                {errors.general && <p className="text-red-400 text-sm text-center bg-red-500/10 py-2 px-3 rounded-lg">{errors.general}</p>}
                
                <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-lg disabled:bg-blue-800 disabled:cursor-not-allowed">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <><Upload size={20} /><span>Upload Shot</span></>}
                </button>
            </form>
        </div>
    );
};

export default UploadShotScreen;