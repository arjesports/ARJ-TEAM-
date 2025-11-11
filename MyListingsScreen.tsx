
import React from 'react';
import { ArrowLeft, ListX, MoreVertical, Edit, Trash2, Loader2, Eye, EyeOff } from 'lucide-react';
import type { Product } from '../App';

const ListingItem: React.FC<{ 
    product: Product; 
    onEdit: () => void; 
    onDelete: () => void; 
    onToggleStatus: () => Promise<void>;
    isToggling: boolean;
}> = ({ product, onEdit, onDelete, onToggleStatus, isToggling }) => {
    const [menuOpen, setMenuOpen] = React.useState(false);

    const handleMenuToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setMenuOpen(prev => !prev);
    }
    
    // This allows clicking anywhere to close the menu
    React.useEffect(() => {
        const closeMenu = () => setMenuOpen(false);
        if(menuOpen) {
            window.addEventListener('click', closeMenu);
        }
        return () => window.removeEventListener('click', closeMenu);
    }, [menuOpen]);

    const handleToggle = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setMenuOpen(false);
        await onToggleStatus();
    }

    return (
        <li className="flex items-center space-x-4 bg-[#2c2d55] p-3 rounded-lg">
            <img 
                src={product.imageUrls[0]} 
                alt={product.name} 
                className="w-20 h-20 rounded-md object-cover flex-shrink-0 bg-[#202142]" 
            />
            <div className="flex-grow overflow-hidden">
                <p className="font-semibold text-white truncate">{product.name}</p>
                <p className="text-sm text-gray-400">{product.category}</p>
                <p className="font-bold text-green-400 mt-1 text-lg">₹{product.price.toFixed(2)}</p>
            </div>
            <div className="flex-shrink-0 self-start flex flex-col items-end space-y-2">
                 <span className={`text-xs font-bold py-1 px-2.5 rounded-full ${product.status === 'published' ? 'bg-green-500/20 text-green-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                    {product.status === 'published' ? 'Published' : 'Draft'}
                </span>
                <div className="relative">
                     <button onClick={handleMenuToggle} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                        <MoreVertical size={20} className="text-gray-300" />
                    </button>
                    {menuOpen && (
                         <div className="absolute top-full right-0 mt-1 bg-[#3a3b6e] rounded-lg shadow-xl w-40 z-10 animate-fade-in-up py-1">
                            <button onClick={onEdit} className="flex items-center w-full text-left px-3 py-2 text-sm text-white hover:bg-white/10 rounded-t-lg"><Edit size={16} className="mr-3" />Edit</button>
                            <button onClick={handleToggle} disabled={isToggling} className="flex items-center w-full text-left px-3 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50">
                                {isToggling ? <Loader2 size={16} className="mr-3 animate-spin" /> : (product.status === 'published' ? <EyeOff size={16} className="mr-3" /> : <Eye size={16} className="mr-3" />)}
                                {isToggling ? 'Updating...' : (product.status === 'published' ? 'Make Private' : 'Make Public')}
                            </button>
                            <button onClick={onDelete} className="flex items-center w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-white/10 rounded-b-lg"><Trash2 size={16} className="mr-3" />Delete</button>
                        </div>
                    )}
                </div>
            </div>
        </li>
    );
};

const DeleteConfirmationModal: React.FC<{ product: Product, onCancel: () => void, onConfirm: () => void, isDeleting: boolean }> = ({ product, onCancel, onConfirm, isDeleting }) => {
    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm" onClick={onCancel}>
            <div className="bg-[#2c2d55] rounded-xl shadow-lg w-full max-w-sm p-6 text-center animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <Trash2 size={40} className="text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white">Delete Listing?</h2>
                <p className="text-gray-300 my-3">
                    Are you sure you want to delete <strong className="text-white">"{product.name}"</strong>? This action cannot be undone.
                </p>
                <div className="flex justify-between space-x-4 mt-6">
                    <button onClick={onCancel} disabled={isDeleting} className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">Cancel</button>
                    <button onClick={onConfirm} disabled={isDeleting} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center">
                        {isDeleting ? <Loader2 className="animate-spin" /> : 'Delete'}
                    </button>
                </div>
            </div>
        </div>
    )
}

interface MyListingsScreenProps {
  onBack: () => void;
  listings: Product[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleStatus: (product: Product) => Promise<void>;
}

const MyListingsScreen: React.FC<MyListingsScreenProps> = ({ onBack, listings, onEdit, onDelete, onToggleStatus }) => {
  const [productToDelete, setProductToDelete] = React.useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [togglingProductId, setTogglingProductId] = React.useState<string | null>(null);


  const handleDeleteRequest = (product: Product) => {
      setProductToDelete(product);
  }
  
  const confirmDelete = async () => {
      if (!productToDelete) return;
      setIsDeleting(true);
      await onDelete(productToDelete);
      setIsDeleting(false);
      setProductToDelete(null);
  }

  const handleToggleStatus = async (product: Product) => {
    setTogglingProductId(product.id);
    try {
        await onToggleStatus(product);
    } catch (error) {
        console.error("Failed to toggle status", error);
        alert("Could not update status. Please try again.");
    } finally {
        setTogglingProductId(null);
    }
  };

  return (
    <div className="text-white pb-10 p-4">
        {productToDelete && <DeleteConfirmationModal product={productToDelete} onCancel={() => setProductToDelete(null)} onConfirm={confirmDelete} isDeleting={isDeleting} />}
        <div className="flex items-center space-x-4 mb-6">
            <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors">
                <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-bold">My Listings</h1>
        </div>

        {listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center text-gray-400 bg-[#2c2d55] rounded-lg p-4 mt-8">
                <ListX size={48} className="mb-4 text-gray-500" />
                <h2 className="text-xl font-bold text-gray-200">No Listings Yet</h2>
                <p className="mt-2">Products and shots you list for sale will appear here.</p>
            </div>
        ) : (
            <ul className="space-y-4">
                {listings.map(product => (
                    <ListingItem 
                        key={product.id} 
                        product={product} 
                        onEdit={() => onEdit(product)} 
                        onDelete={() => handleDeleteRequest(product)}
                        onToggleStatus={() => handleToggleStatus(product)}
                        isToggling={togglingProductId === product.id}
                    />
                ))}
            </ul>
        )}
         <style>{`
            @keyframes fade-in-up {
                from { opacity: 0; transform: translateY(10px) scale(0.95); }
                to { opacity: 1; transform: translateY(0) scale(1); }
            }
            .animate-fade-in-up {
                animation: fade-in-up 0.2s ease-out forwards;
            }
        `}</style>
    </div>
  );
};

export default MyListingsScreen;
