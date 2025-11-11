import React from 'react';
// Fix: Updated App import to follow common module resolution practices.
import type { Product } from '../App';
import { CheckCircle, X } from 'lucide-react';

interface PurchaseSuccessScreenProps {
  product: Product;
  paymentId: string;
  onClose: () => void;
}

const PurchaseSuccessScreen: React.FC<PurchaseSuccessScreenProps> = ({ product, paymentId, onClose }) => {
  const phoneNumber = '917858007399';
  const message = `Hello, I have just purchased the account "${product.name}" (ID: ${product.id}).\nMy Payment ID is: ${paymentId}.\n\nPlease provide me with the account details.`;
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-[#2c2d55] rounded-xl shadow-lg w-full max-w-sm p-6 pt-8 text-center relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors" aria-label="Close">
          <X size={24} />
        </button>

        <CheckCircle size={60} className="text-green-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white">Purchase Successful!</h2>
        <p className="text-gray-300 mt-2">You have successfully purchased the following item:</p>

        <div className="bg-[#202142] p-4 rounded-lg my-6 text-left flex items-center space-x-4 border border-gray-700">
            {product.imageUrls && product.imageUrls.length > 0 ? (
                <img src={product.imageUrls[0]} className="w-16 h-16 rounded-md object-cover bg-gray-700" alt={product.name} />
            ) : (
                <div className="w-16 h-16 rounded-md bg-gray-700 flex items-center justify-center font-bold text-gray-500">IMG</div>
            )}
            
            <div>
                <h3 className="font-semibold text-white leading-tight">{product.name}</h3>
                <p className="text-green-400 font-bold text-lg">₹{product.price}</p>
            </div>
        </div>

        <p className="text-gray-400 text-sm mb-5">
          To receive your account details, please contact the seller via WhatsApp.
        </p>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center space-x-3 transition-colors text-lg"
        >
          <svg viewBox="0 0 32 32" className="w-6 h-6" fill="currentColor">
            <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.044-.53-.044-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.888 2.722.888.817 0 2.15-.515 2.478-1.318.12-.302.214-.746.214-1.146s-.045-.615-.11-.687c-.21-.21-.51-.17-.747-.17Zm-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884Z" />
          </svg>
          <span>Contact Seller on WhatsApp</span>
        </a>

        <button onClick={onClose} className="text-gray-400 hover:text-white text-sm mt-6 underline">
            Or Close and browse more
        </button>
      </div>
       <style>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.3s ease-out forwards;
        }
    `}</style>
    </div>
  );
};

export default PurchaseSuccessScreen;