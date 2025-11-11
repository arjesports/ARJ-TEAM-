import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Video, ImagePlus, Upload, Gamepad2, Youtube, Instagram, ThumbsUp, Disc3, X, Loader2 } from 'lucide-react';
import CustomVideoPlayer from '../components/CustomVideoPlayer';

interface SellScreenProps {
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

const categories = [
    { name: 'Free Fire', icon: Gamepad2 },
    { name: 'BGMI', icon: Gamepad2 },
    { name: 'Carrom Pool', icon: Disc3 },
    { name: 'Facebook', icon: ThumbsUp },
    { name: 'YouTube', icon: Youtube },
    { name: 'Instagram', icon: Instagram },
];

const categoryFields: Record<string, { label: string; name: string; isSplit?: boolean }[]> = {
    'Free Fire': [
        { label: 'Account Level', name: 'level', isSplit: true },
        { label: 'In-Game Name', name: 'ign', isSplit: true },
        { label: 'Game UID', name: 'uid' },
        { label: 'Rank', name: 'rank', isSplit: true },
        { label: 'Profile Likes', name: 'likes', isSplit: true },
        { label: 'Diamonds', name: 'diamonds', isSplit: true },
        { label: 'Coins', name: 'coins', isSplit: true },
        { label: 'Gun Skins', name: 'gunSkins' },
        { label: 'Rare Items (comma separated)', name: 'rareItems' },
        { label: 'Elite Pass Count', name: 'elitePass' },
        { label: 'Achievements', name: 'achievements' },
    ],
    'BGMI': [
        { label: 'Account Level', name: 'level', isSplit: true },
        { label: 'In-Game Name', name: 'ign', isSplit: true },
        { label: 'Game UID', name: 'uid' },
        { label: 'Rank', name: 'rank', isSplit: true },
        { label: 'Royale Pass Count', name: 'rpCount', isSplit: true },
        { label: 'UC (Unknown Cash)', name: 'uc', isSplit: true },
        { label: 'Outfits (comma separated)', name: 'outfits' },
    ],
    'YouTube': [
        { label: 'Subscribers', name: 'subscribers', isSplit: true },
        { label: 'Total Views', name: 'views', isSplit: true },
        { label: 'Channel URL', name: 'url' },
        { label: 'Monetization Status', name: 'monetization' },
        { label: 'Channel Niche', name: 'niche' },
    ],
    'Instagram': [
        { label: 'Followers', name: 'followers', isSplit: true },
        { label: 'Following', name: 'following', isSplit: true },
        { label: 'Username', name: 'username' },
        { label: 'Post Count', name: 'posts' },
        { label: 'Account Niche', name: 'niche' },
    ],
    'Facebook': [
        { label: 'Followers / Friends', name: 'followers', isSplit: true },
        { label: 'Creation Date', name: 'creationDate', isSplit: true },
        { label: 'Profile/Page URL', name: 'url' },
        { label: 'Page/Profile Niche', name: 'niche' },
    ],
    'Carrom Pool': [
        { label: 'Level', name: 'level', isSplit: true },
        { label: 'Coins', name: 'coins', isSplit: true },
        { label: 'Diamonds', name: 'diamonds', isSplit: true },
        { label: 'Gems', name: 'gems', isSplit: true },
        { label: 'Queens Count', name: 'queens', isSplit: true },
        { label: 'Strikers Unlocked', name: 'strikers', isSplit: true },
    ],
};

const DRAFT_KEY = 'sellScreenDraft';

// Loads a saved draft from localStorage, allowing users to resume their work.
const getInitialFormData = (): { formData: Record<string, string>; selectedCategory: string } => {
    const savedDraft = localStorage.getItem(DRAFT_KEY);
    if (savedDraft) {
        try {
            const draft = JSON.parse(savedDraft);
            return {
                formData: draft.formData || { title: '', description: '', price: '' },
                selectedCategory: draft.selectedCategory || 'Free Fire',
            };
        } catch (e) {
            console.error("Failed to parse sell screen draft, clearing it.", e);
            localStorage.removeItem(DRAFT_KEY);
        }
    }
    return {
        formData: { title: '', description: '', price: '' },
        selectedCategory: 'Free Fire',
    };
};

const SellScreen: React.FC<SellScreenProps> = ({ onBack, onStartUpload }) => {
    const initialDraft = getInitialFormData();
    const [selectedCategory, setSelectedCategory] = useState(initialDraft.selectedCategory);
    const [formData, setFormData] = useState<Record<string, string>>(initialDraft.formData);
    const [videos, setVideos] = useState<UploadableFile[]>([]);
    const [images, setImages] = useState<UploadableFile[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    
    const videoInputRef = useRef<HTMLInputElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    
    // Save draft to localStorage with a debounce to avoid excessive writes
    useEffect(() => {
        const handler = setTimeout(() => {
            const draft = { formData, selectedCategory };
            localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
        }, 500); // Debounce saving by 500ms

        // Cleanup the timeout if the component unmounts or dependencies change
        return () => {
            clearTimeout(handler);
        };
    }, [formData, selectedCategory]);
    
    const validateField = (name: string, value: string, files?: File[]) => {
        switch (name) {
            case 'title':
                if (!value.trim()) return 'Title is required.';
                if (value.trim().length < 5) return 'Title must be at least 5 characters.';
                return '';
            case 'description':
                if (!value.trim()) return 'Description is required.';
                if (value.trim().length < 10) return 'Description must be at least 10 characters.';
                return '';
            case 'price':
                if (!value.trim()) return 'Price is required.';
                if (isNaN(Number(value)) || Number(value) <= 0) return 'Please enter a valid, positive price.';
                return '';
            case 'images':
                if ((!files || files.length === 0) && images.length === 0) return 'At least one image is required.';
                return '';
            case 'level': case 'likes': case 'diamonds': case 'coins': case 'elitePass': case 'rpCount': case 'uc': case 'subscribers': case 'views': case 'followers': case 'following': case 'posts': case 'queens':
                if (value && isNaN(Number(value.replace(/,/g, '')))) return 'This field must be a number.';
                return '';
            default:
                return '';
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        const error = validateField(name, value);
        setErrors(prev => ({ ...prev, [name]: error }));
    };

    const addFilesToState = (files: FileList, isVideo: boolean) => {
        const setFunc = isVideo ? setVideos : setImages;
        const currentFiles = isVideo ? videos : images;
        const limit = isVideo ? 5 : 10;
        
        const newUploadableFiles: UploadableFile[] = [];
        const remainingSlots = limit - currentFiles.length;

        for (let i = 0; i < Math.min(files.length, remainingSlots); i++) {
            const file = files[i];
            const id = `${Date.now()}-${file.name}`;
            const previewUrl = URL.createObjectURL(file);
            newUploadableFiles.push({ id, file, previewUrl });
        }
        
        setFunc(prev => [...prev, ...newUploadableFiles]);
    };

    const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) addFilesToState(e.target.files, true);
    };
    
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            addFilesToState(e.target.files, false);
            const imageError = validateField('images', '', Array.from(e.target.files));
            setErrors(prev => ({...prev, images: imageError}));
        }
    };

    const removeFile = (id: string, isVideo: boolean) => {
        const setFunc = isVideo ? setVideos : setImages;
        const fileList = isVideo ? videos : images;
        const fileToRemove = fileList.find(f => f.id === id);
        
        if (fileToRemove) {
            URL.revokeObjectURL(fileToRemove.previewUrl);
            setFunc(prev => prev.filter(f => f.id !== id));
            
            const inputRef = isVideo ? videoInputRef : imageInputRef;
            if(inputRef.current) inputRef.current.value = "";
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        const validationErrors: Record<string, string> = {};
        ['title', 'description', 'price'].forEach(field => {
            const error = validateField(field, formData[field] || '');
            if(error) validationErrors[field] = error;
        });
        const imageError = validateField('images', '', images.map(i => i.file));
        if (imageError) validationErrors.images = imageError;
        (categoryFields[selectedCategory] || []).forEach(field => {
            if (formData[field.name]) {
                const error = validateField(field.name, formData[field.name]);
                if (error) validationErrors[field.name] = error;
            }
        });

        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            const firstErrorKey = Object.keys(validationErrors)[0];
            const element = document.getElementById(firstErrorKey) || document.getElementById('media-section');
            element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        setIsSubmitting(true);
        
        const dataToSubmit = { ...formData, category: selectedCategory };
        const videosToUpload = videos.map(v => ({ id: v.id, file: v.file }));
        const imagesToUpload = images.map(i => ({ id: i.id, file: i.file }));

        // Hand off to the global uploader in App.tsx
        onStartUpload(dataToSubmit, videosToUpload, imagesToUpload);

        // No need to set isSubmitting to false, as we navigate away.
    };

    const fieldsToRender = categoryFields[selectedCategory] || [];
    const pairedFields = fieldsToRender.reduce((acc, field) => {
        if (field.isSplit && acc.length > 0) {
            const lastGroup = acc[acc.length - 1];
            if (lastGroup.length === 1 && lastGroup[0].isSplit) {
                lastGroup.push(field);
                return acc;
            }
        }
        acc.push([field]);
        return acc;
    }, [] as typeof fieldsToRender[]);

    return (
        <div className="text-white pb-10">
            <div className="flex items-center space-x-4 mb-6">
                <button onClick={onBack} disabled={isSubmitting} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors disabled:opacity-50">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold">Sell Your Account</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div id="media-section" className="bg-[#2c2d55] p-5 rounded-xl space-y-4">
                    <h2 className="text-xl font-bold">Media</h2>
                    <p className="text-sm text-gray-400">Upload up to 10 screenshots and 5 videos.</p>
                    
                    <div>
                        <label className="text-sm font-semibold text-gray-300 mb-2 block">Videos (up to 5)</label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {videos.map(video => (
                                <div key={video.id} className="w-full aspect-square bg-[#202142] rounded-lg overflow-hidden flex flex-col text-white shadow-md">
                                    <div className="relative w-full h-full flex-grow">
                                        <CustomVideoPlayer src={video.previewUrl} />
                                        <button type="button" onClick={() => removeFile(video.id, true)} disabled={isSubmitting} className="absolute top-1.5 right-1.5 bg-black/50 p-1 rounded-full hover:bg-red-500 transition-colors z-10 disabled:hidden" aria-label="Remove video"><X size={14} /></button>
                                    </div>
                                    <div className="p-1.5 bg-[#1a1b38] text-xs">
                                        <p className="text-gray-300 truncate">{video.file.name}</p>
                                        <p className="text-gray-400">{formatFileSize(video.file.size)}</p>
                                    </div>
                                </div>
                            ))}
                            {videos.length < 5 && !isSubmitting && (
                                <div onClick={() => videoInputRef.current?.click()} className="flex flex-col items-center justify-center w-full aspect-square bg-[#202142] rounded-lg border-2 border-dashed border-gray-600 cursor-pointer hover:bg-[#25264a] transition-colors">
                                    <Video size={32} className="text-gray-500 mb-2" />
                                    <span className="text-gray-400 text-sm text-center">Add Video</span>
                                    <input type="file" ref={videoInputRef} onChange={handleVideoChange} accept="video/*" multiple className="hidden" />
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div>
                        <label className="text-sm font-semibold text-gray-300 mb-2 block">Images (up to 10)</label>
                        {errors.images && <p className="text-red-400 text-xs mb-2 -mt-1">{errors.images}</p>}
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {images.map(image => (
                                <div key={image.id} className="w-full aspect-square bg-[#202142] rounded-lg overflow-hidden flex flex-col text-white shadow-md">
                                    <div className="relative w-full h-full flex-grow">
                                        <img src={image.previewUrl} alt={`Preview`} className="w-full h-full object-cover" />
                                        <button type="button" onClick={() => removeFile(image.id, false)} disabled={isSubmitting} className="absolute top-1.5 right-1.5 bg-black/50 p-1 rounded-full hover:bg-red-500 transition-colors disabled:hidden" aria-label={`Remove image`}><X size={14} /></button>
                                    </div>
                                    <div className="p-1.5 bg-[#1a1b38] text-xs">
                                        <p className="text-gray-300 truncate">{image.file.name}</p>
                                        <p className="text-gray-400">{formatFileSize(image.file.size)}</p>
                                    </div>
                                </div>
                            ))}
                            {images.length < 10 && !isSubmitting && (
                                <div onClick={() => imageInputRef.current?.click()} className={`flex flex-col items-center justify-center w-full aspect-square bg-[#202142] rounded-lg border-2 border-dashed cursor-pointer hover:bg-[#25264a] transition-colors ${errors.images ? 'border-red-500' : 'border-gray-600'}`}>
                                    <ImagePlus size={32} className="text-gray-500 mb-2" />
                                    <span className="text-gray-400 text-sm text-center">Add Image</span>
                                    <input type="file" ref={imageInputRef} onChange={handleImageChange} accept="image/*" multiple className="hidden" />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <fieldset disabled={isSubmitting} className="bg-[#2c2d55] p-5 rounded-xl space-y-4 disabled:opacity-70">
                     <h2 className="text-xl font-bold">Account Details</h2>
                    <p className="text-sm text-gray-400">Fill in the details of the account you want to sell.</p>
                    <div>
                        <label className="text-sm font-semibold text-gray-300 mb-2 block">Category</label>
                        <div className="grid grid-cols-3 gap-3">
                            {categories.map(cat => (<button type="button" key={cat.name} onClick={() => setSelectedCategory(cat.name)} className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-colors ${selectedCategory === cat.name ? 'bg-blue-600/50 border-blue-500 text-white' : 'bg-[#202142] border-gray-600 text-gray-300 hover:border-gray-500'}`}><cat.icon size={24} /><span className="text-xs mt-1 font-semibold">{cat.name}</span></button>))}
                        </div>
                    </div>
                    <div className="space-y-4 pt-2">
                        <div><label htmlFor="title" className="text-sm font-semibold text-gray-300 mb-1 block">Title</label><input type="text" id="title" name="title" value={formData.title} onChange={handleInputChange} required className={`w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none transition-colors ${errors.title ? 'border-red-500' : 'border-gray-600 focus:border-blue-500'}`}/>{errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}</div>
                        <div><label htmlFor="description" className="text-sm font-semibold text-gray-300 mb-1 block">Description</label><textarea id="description" name="description" value={formData.description} onChange={handleInputChange} rows={3} required className={`w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none transition-colors ${errors.description ? 'border-red-500' : 'border-gray-600 focus:border-blue-500'}`}></textarea>{errors.description && <p className="text-red-400 text-xs mt-1">{errors.description}</p>}</div>
                        <div><label htmlFor="price" className="text-sm font-semibold text-gray-300 mb-1 block">Price (₹)</label><input type="number" id="price" name="price" value={formData.price} onChange={handleInputChange} required className={`w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none transition-colors ${errors.price ? 'border-red-500' : 'border-gray-600 focus:border-blue-500'}`}/>{errors.price && <p className="text-red-400 text-xs mt-1">{errors.price}</p>}</div>
                        {pairedFields.map((pair, pIndex) => (<div key={pIndex} className="flex flex-col sm:flex-row gap-4">{pair.map(field => (<div key={field.name} className="w-full"><label htmlFor={field.name} className="text-sm font-semibold text-gray-300 mb-1 block">{field.label}</label><input type="text" id={field.name} name={field.name} value={formData[field.name] || ''} onChange={handleInputChange} className={`w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none transition-colors ${errors[field.name] ? 'border-red-500' : 'border-gray-600 focus:border-blue-500'}`}/>{errors[field.name] && <p className="text-red-400 text-xs mt-1">{errors[field.name]}</p>}</div>))}</div>))}
                    </div>
                </fieldset>

                <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-lg disabled:bg-blue-800 disabled:cursor-not-allowed">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <><Upload size={20} /><span>List for Sale</span></>}
                </button>
            </form>
        </div>
    );
};

export default SellScreen;