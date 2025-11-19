import React from 'react';
import { Reward } from '../types';

interface RewardModalProps {
  reward: Reward | null;
  onClose: () => void;
}

const RewardModal: React.FC<RewardModalProps> = ({ reward, onClose }) => {
  if (!reward) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 flex flex-col items-center relative overflow-hidden border-4 border-yellow-400">
        {/* Decor */}
        <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-yellow-100 to-transparent -z-10"></div>
        
        <h2 className="text-3xl font-extrabold text-yellow-600 mb-4 font-cute animate-bounce">
          🎉 恭喜获得奖状! 🎉
        </h2>
        
        <div className="relative w-64 h-64 mb-6 rounded-xl overflow-hidden shadow-lg ring-4 ring-yellow-200 rotate-3 hover:rotate-0 transition-transform duration-300">
            {reward.imageUrl ? (
                <img 
                    src={reward.imageUrl} 
                    alt="Reward" 
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">Loading...</div>
            )}
        </div>

        <p className="text-xl text-gray-800 font-bold mb-6 text-center font-cute">
          {reward.message}
        </p>

        <button 
          onClick={onClose}
          className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold py-3 px-8 rounded-full text-xl shadow-lg transform transition hover:scale-105 active:scale-95"
        >
          收下奖励 🎁
        </button>
      </div>
    </div>
  );
};

export default RewardModal;