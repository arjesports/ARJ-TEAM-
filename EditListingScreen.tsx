import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Video, ImagePlus, Save, Gamepad2, Youtube, Instagram, ThumbsUp, Disc3, X, Loader2, Trash2 } from 'lucide-react';
import CustomVideoPlayer from '../components/CustomVideoPlayer';
import type { Product } from '../App';
import { useNotification } from '../App';

interface EditListingScreenProps {
  product: Product;
  onBack: () => void;
  onUpdate: (
      productId: string,
      data: any, 
      newImages: File[],
      newVideos: File[],
      imagesToDelete: string[],
      videosToDelete: string[]
  ) => Promise<void>;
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

// These are duplicated from SellScreen. In a larger app, they'd be shared.
const categoryFields: Record<string, { label: string; name: string; isSplit?: boolean }[]> = {
    'Free Fire': [
        { label: 'Account Level', name: 'level', isSplit: true }, { label: 'In-Game Name', name: 'ign', isSplit: true },
        { label: 'Game UID', name: 'uid' }, { label: 'Rank', name: 'rank', isSplit: true },
        { label: 'Profile Likes', name: 'likes', isSplit: true }, { label: 'Diamonds', name: 'diamonds', isSplit: true },
        { label: 'Coins', name: 'coins', isSplit: true }, { label: 'Gun Skins', name: 'gunSkins' },
        { label: 'Rare Items (comma separated)', name: 'rareItems' }, { label: 'Elite Pass Count', name: 'elitePass' },
        { label: 'Achievements', name: 'achievements' },
    ],
     'BGMI': [
        { label: 'Account Level', name: 'level', isSplit: true }, { label: 'In-Game Name', name: 'ign', isSplit: true },
        { label: 'Game UID', name: 'uid' }, { label: 'Rank', name: 'rank', isSplit: true },
        { label: 'Royale Pass Count', name: 'rpCount', isSplit: true }, { label: 'UC (Unknown Cash)', name: 'uc', isSplit: true },
        { label: 'Outfits (comma separated)', name: 'outfits' },
    ],
     'YouTube': [
        { label: 'Subscribers', name: 'subscribers', isSplit: true }, { label: 'Total Views', name: 'views', isSplit: true },
        { label: 'Channel URL', name: 'url' }, { label: 'Monetization Status', name: 'monetization' },
        { label: 'Channel Niche', name: 'niche' },
    ],
     'Instagram': [
        { label: 'Followers', name: 'followers', isSplit: true }, { label: 'Following', name: 'following', isSplit: true },
        { label: 'Username', name: 'username' }, { label: 'Post Count', name: 'posts' }, { label: 'Account Niche', name: 'niche' },
    ],
     'Facebook': [
        { label: 'Followers / Friends', name: 'followers', isSplit: true }, { label: 'Creation Date', name: 'creationDate', isSplit: true },
        { label: 'Profile/Page URL', name: 'url' }, { label: 'Page/Profile Niche', name: 'niche' },
    ],
     'Carrom Pool': [
        { label: 'Level', name: 'level', isSplit: true }, { label: 'Coins', name: 'coins', isSplit: true },
        { label: 'Diamonds', name: 'diamonds', isSplit: true }, { label: 'Gems', name: 'gems', isSplit: true },
        { label: 'Queens Count', name: 'queens', isSplit: true }, { label: 'Strikers Unlocked', name: 'strikers', isSplit: true },
    ],
    // Shots don't have extra fields, but we need an entry
    'Shots': [],
};

const EditListingScreen: React.FC<EditListingScreenProps> = ({ product, onBack, onUpdate }) => {
    const addNotification = useNotification();
    const [formData, setFormData] = useState<Record<string, string>>({
        title: product.name,
        description: product.description,
        price: String(product.price),
        ...product.details
    });
    
    // Existing media
    const [existingVideos, setExistingVideos] = useState<string[]>(product.videoUrls || []);
    const [existingImages, setExistingImages] = useState<string[]>(product.imageUrls);
    
    // New media to upload
    const [newVideos, setNewVideos] = useState<UploadableFile[]>([]);
    const [newImages, setNewImages] = useState<UploadableFile[]>([]);
    
    // Media marked for deletion
    const [videosToDelete, setVideosToDelete] = useState<string[]>([]);
    const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    
    const videoInputRef = useRef<HTMLInputElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const addFilesToState = (files: FileList, isVideo: boolean) => {
        const currentTotal = (isVideo ? existingVideos.length + newVideos.length : existingImages.length + newImages.length);
        const limit = isVideo ? 5 : 10;
        const newUploadableFiles: UploadableFile[] = [];
        const remainingSlots = limit - currentTotal;

        for (let i = 0; i < Math.min(files.length, remainingSlots); i++) {
            const file = files[i];
            newUploadableFiles.push({ id: `${Date.now()}-${file.name}`, file, previewUrl: URL.createObjectURL(file) });
        }
        
        if (isVideo) setNewVideos(prev => [...prev, ...newUploadableFiles]);
        else setNewImages(prev => [...prev, ...newUploadableFiles]);
    };

    const removeNewFile = (id: string, isVideo: boolean) => {
        const fileList = isVideo ? newVideos : newImages;
        const fileToRemove = fileList.find(f => f.id === id);
        if (fileToRemove) URL.revokeObjectURL(fileToRemove.previewUrl);
        if (isVideo) setNewVideos(prev => prev.filter(f => f.id !== id));
        else setNewImages(prev => prev.filter(f => f.id !== id));
    };
    
    const removeExistingFile = (url: string, isVideo: boolean) => {
        if (isVideo) {
            setExistingVideos(prev => prev.filter(u => u !== url));
            setVideosToDelete(prev => [...prev, url]);
        } else {
            setExistingImages(prev => prev.filter(u => u !== url));
            setImagesToDelete(prev => [...prev, url]);
        }
    }
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Simple validation
        if (!formData.title || !formData.price || (existingImages.length + newImages.length === 0)) {
            addNotification("Title, price, and at least one image are required.", "error");
            return;
        }

        setIsSubmitting(true);
        try {
            await onUpdate(
                product.id,
                formData,
                newImages.map(f => f.file),
                newVideos.map(f => f.file),
                imagesToDelete,
                videosToDelete
            );
            addNotification("Listing updated successfully!", "success");
        } catch (error) {
            console.error("Failed to update listing:", error);
            addNotification("An error occurred while updating the listing.", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const fieldsToRender = categoryFields[product.category] || [];
    
    return (
        <div className="text-white pb-10 p-4">
             <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                    <button onClick={onBack} disabled={isSubmitting} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-2xl font-bold">Edit Listing</h1>
                </div>
                 <button onClick={handleSubmit} disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm disabled:bg-blue-800">
                    {isSubmitting ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                    <span>Save Changes</span>
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* Media Section */}
                <div className="bg-[#2c2d55] p-5 rounded-xl space-y-4">
                    <h2 className="text-xl font-bold">Media</h2>
                     <div>
                        <label className="text-sm font-semibold text-gray-300 mb-2 block">Videos</label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {existingVideos.map(url => (<div key={url} className="w-full aspect-square relative"><CustomVideoPlayer src={url} /><button type="button" onClick={() => removeExistingFile(url, true)} className="absolute top-1.5 right-1.5 bg-black/50 p-1 rounded-full"><Trash2 size={14} /></button></div>))}
                            {newVideos.map(vid => (<div key={vid.id} className="w-full aspect-square relative"><CustomVideoPlayer src={vid.previewUrl} /><button type="button" onClick={() => removeNewFile(vid.id, true)} className="absolute top-1.5 right-1.5 bg-black/50 p-1 rounded-full"><X size={14} /></button></div>))}
                            {(existingVideos.length + newVideos.length) < 5 && <div onClick={() => videoInputRef.current?.click()} className="flex flex-col items-center justify-center w-full aspect-square bg-[#202142] rounded-lg border-2 border-dashed border-gray-600 cursor-pointer"><Video size={32} className="text-gray-500" /><input type="file" ref={videoInputRef} onChange={e => addFilesToState(e.target.files!, true)} accept="video/*" multiple className="hidden" /></div>}
                        </div>
                    </div>
                     <div>
                        <label className="text-sm font-semibold text-gray-300 mb-2 block">Images</label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {existingImages.map(url => (<div key={url} className="w-full aspect-square relative"><img src={url} className="w-full h-full object-cover rounded-lg" /><button type="button" onClick={() => removeExistingFile(url, false)} className="absolute top-1.5 right-1.5 bg-black/50 p-1 rounded-full"><Trash2 size={14} /></button></div>))}
                            {newImages.map(img => (<div key={img.id} className="w-full aspect-square relative"><img src={img.previewUrl} className="w-full h-full object-cover rounded-lg" /><button type="button" onClick={() => removeNewFile(img.id, false)} className="absolute top-1.5 right-1.5 bg-black/50 p-1 rounded-full"><X size={14} /></button></div>))}
                            {(existingImages.length + newImages.length) < 10 && <div onClick={() => imageInputRef.current?.click()} className="flex flex-col items-center justify-center w-full aspect-square bg-[#202142] rounded-lg border-2 border-dashed border-gray-600 cursor-pointer"><ImagePlus size={32} className="text-gray-500" /><input type="file" ref={imageInputRef} onChange={e => addFilesToState(e.target.files!, false)} accept="image/*" multiple className="hidden" /></div>}
                        </div>
                    </div>
                </div>

                {/* Details Section */}
                <fieldset disabled={isSubmitting} className="bg-[#2c2d55] p-5 rounded-xl space-y-4 disabled:opacity-70">
                     <h2 className="text-xl font-bold">Details</h2>
                     <div><label htmlFor="title" className="text-sm font-semibold text-gray-300 mb-1 block">Title</label><input type="text" id="title" name="title" value={formData.title} onChange={handleInputChange} required className="w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none border-gray-600 focus:border-blue-500"/></div>
                     {product.category !== 'Shots' && <div><label htmlFor="description" className="text-sm font-semibold text-gray-300 mb-1 block">Description</label><textarea id="description" name="description" value={formData.description} onChange={handleInputChange} rows={3} required className="w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none border-gray-600 focus:border-blue-500"></textarea></div>}
                     <div><label htmlFor="price" className="text-sm font-semibold text-gray-300 mb-1 block">Price (₹)</label><input type="number" id="price" name="price" value={formData.price} onChange={handleInputChange} required className="w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none border-gray-600 focus:border-blue-500"/></div>
                    {fieldsToRender.map(field => (
                        <div key={field.name}><label htmlFor={field.name} className="text-sm font-semibold text-gray-300 mb-1 block">{field.label}</label><input type="text" id={field.name} name={field.name} value={formData[field.name] || ''} onChange={handleInputChange} className="w-full bg-[#202142] border rounded-lg py-2 px-3 focus:outline-none border-gray-600 focus:border-blue-500"/></div>
                    ))}
                </fieldset>
            </form>
        </div>
    );
};

export default EditListingScreen;
