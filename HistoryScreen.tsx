import React from 'react';
// Fix: Updated App import to follow common module resolution practices.
import type { Transaction } from '../App';
import { CheckCircle2, AlertTriangle, Clock, ListX, CreditCard } from 'lucide-react';

interface HistoryScreenProps {
  transactions: Transaction[];
  onRetryPayment: (transaction: Transaction) => void;
}

const statusConfig = {
    Successful: {
        icon: CheckCircle2,
        color: 'text-green-400',
        bgColor: 'bg-green-500/10',
    },
    Pending: {
        icon: Clock,
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-500/10',
    },
    Failed: {
        icon: AlertTriangle,
        color: 'text-red-400',
        bgColor: 'bg-red-500/10',
    }
};

const TransactionItem: React.FC<{ transaction: Transaction; onRetry: () => void; }> = ({ transaction, onRetry }) => {
    const config = statusConfig[transaction.status] || statusConfig.Pending;
    const Icon = config.icon;

    return (
        <li className={`p-4 rounded-lg shadow-sm ${config.bgColor} transition-all duration-300`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                     <Icon className={`${config.color}`} size={24} />
                     <div className="flex-grow">
                        <p className="font-semibold text-white truncate max-w-[150px] sm:max-w-xs">{transaction.description}</p>
                        <p className="text-sm text-gray-400">
                            {new Date(transaction.date).toLocaleString()}
                        </p>
                     </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                    <p className="font-bold text-lg text-white">₹{transaction.amount}</p>
                    <p className={`text-sm font-semibold ${config.color}`}>{transaction.status}</p>
                </div>
            </div>
            {transaction.status === 'Pending' && (
                <div className="mt-3 pt-3 border-t border-white/10 flex justify-end">
                    <button 
                        onClick={onRetry}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm"
                    >
                        <CreditCard size={16} />
                        <span>Complete Payment</span>
                    </button>
                </div>
            )}
        </li>
    );
};


const HistoryScreen: React.FC<HistoryScreenProps> = ({ transactions, onRetryPayment }) => {
  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
       <h1 className="text-2xl font-bold text-center text-white">Transaction History</h1>
      {sortedTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-center text-gray-400 bg-[#2c2d55] rounded-lg p-4">
            <ListX size={48} className="mb-4 text-gray-500" />
            <h2 className="text-xl font-bold text-gray-200">No Transactions Yet</h2>
            <p className="mt-2">Your purchase history will appear here.</p>
        </div>
      ) : (
         <ul className="space-y-3">
            {sortedTransactions.map((tx) => (
                <TransactionItem key={tx.id} transaction={tx} onRetry={() => onRetryPayment(tx)} />
            ))}
         </ul>
      )}
    </div>
  );
};

export default HistoryScreen;