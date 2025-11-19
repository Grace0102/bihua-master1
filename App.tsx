import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CHARACTER_DB, REWARD_THRESHOLD } from './constants';
import { Category, CategoryData, CharacterData, Reward } from './types';
import HanziBoard from './components/HanziBoard';
import RewardModal from './components/RewardModal';
import { generateRewardImage, generateEncouragement } from './services/geminiService';
import { Volume2, CheckCircle, Star, ChevronLeft, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [activeCategory, setActiveCategory] = useState<Category>(Category.ANIMALS);
  const [currentChar, setCurrentChar] = useState<CharacterData>(CHARACTER_DB[0].chars[0]);
  const [mode, setMode] = useState<'demo' | 'practice'>('demo');
  const [learnedCount, setLearnedCount] = useState<number>(0);
  const [currentReward, setCurrentReward] = useState<Reward | null>(null);
  const [encouragement, setEncouragement] = useState<string>("");
  const [isLoadingReward, setIsLoadingReward] = useState(false);
  const [practiceSuccess, setPracticeSuccess] = useState(false);

  const categoryData = useMemo(() => CHARACTER_DB.find(c => c.name === activeCategory) || CHARACTER_DB[0], [activeCategory]);

  // Speech Synthesis
  const playAudio = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel previous utterances to avoid overlap
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.8; // Slower for kids
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  // Effects
  useEffect(() => {
    // Reset when character changes
    setMode('demo');
    setPracticeSuccess(false);
    setEncouragement("");
    playAudio(currentChar.char);
  }, [currentChar, playAudio]);

  // Handlers
  const handleCategorySelect = (cat: Category) => {
    setActiveCategory(cat);
    const newCatData = CHARACTER_DB.find(c => c.name === cat);
    if (newCatData && newCatData.chars.length > 0) {
      setCurrentChar(newCatData.chars[0]);
    }
  };

  const handlePracticeComplete = async () => {
    if (practiceSuccess) return; // Prevent double counting
    setPracticeSuccess(true);
    
    // Play success sound (using speech for simplicity)
    playAudio("太棒了");

    const newCount = learnedCount + 1;
    setLearnedCount(newCount);

    // Get AI Encouragement
    const msg = await generateEncouragement(currentChar.char);
    setEncouragement(msg);
    playAudio(msg); // Read the encouragement

    // Check for Reward
    if (newCount > 0 && newCount % REWARD_THRESHOLD === 0) {
      setIsLoadingReward(true);
      const rewardData = await generateRewardImage(newCount);
      setCurrentReward({
        id: Date.now().toString(),
        imageUrl: rewardData.imageUrl,
        message: rewardData.message,
        timestamp: Date.now()
      });
      setIsLoadingReward(false);
    }
  };

  const handleMistake = () => {
    playAudio("没关系，再试一次");
  };

  // Navigation Logic
  const currentIndex = categoryData.chars.findIndex(c => c.char === currentChar.char);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < categoryData.chars.length - 1;

  const handlePrev = () => {
    if (hasPrev) {
      setCurrentChar(categoryData.chars[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (hasNext) {
      setCurrentChar(categoryData.chars[currentIndex + 1]);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-md p-4 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-sm">
              笔
            </div>
            <h1 className="text-2xl font-bold text-gray-800 font-cute tracking-wide">笔画大师</h1>
          </div>
          <div className="flex items-center space-x-2 bg-orange-100 px-3 py-1 rounded-full">
            <Star className="w-5 h-5 text-orange-500 fill-current" />
            <span className="font-bold text-orange-700">已学会: {learnedCount} 字</span>
          </div>
        </div>
      </header>

      <main className="flex-grow p-4 max-w-5xl mx-auto w-full flex flex-col md:flex-row gap-6">
        
        {/* Sidebar / Category Menu */}
        <aside className="md:w-1/5 flex flex-row md:flex-col gap-3 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {CHARACTER_DB.map((cat) => (
            <button
              key={cat.name}
              onClick={() => handleCategorySelect(cat.name)}
              className={`flex items-center p-3 rounded-2xl transition-all duration-200 shadow-sm border-2 w-auto shrink-0 md:w-full
                ${activeCategory === cat.name 
                  ? 'bg-orange-500 border-orange-600 text-white scale-105' 
                  : 'bg-white border-transparent text-gray-600 hover:bg-orange-50'}`}
            >
              <span className="text-2xl mr-2">{cat.icon}</span>
              <span className="font-bold text-lg font-cute whitespace-nowrap">{cat.name}</span>
            </button>
          ))}
        </aside>

        {/* Main Content Area */}
        <div className="md:w-4/5 flex flex-col gap-6">
          
          {/* Character Selection (Horizontal Scroll) */}
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-orange-100">
            <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide snap-x">
              {categoryData.chars.map((char) => (
                <button
                  key={char.char}
                  onClick={() => setCurrentChar(char)}
                  className={`flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-xl font-serif border-2 transition-all snap-start
                    ${currentChar.char === char.char 
                      ? 'bg-orange-100 border-orange-500 text-orange-700 shadow-md transform -translate-y-1' 
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-orange-300'}`}
                >
                  {char.char}
                </button>
              ))}
            </div>
          </div>

          {/* Learning Board Area */}
          <div className="bg-white rounded-3xl shadow-lg p-4 md:p-8 flex flex-col items-center border-b-8 border-orange-200 relative">
            
            {/* Info Bar */}
            <div className="flex items-center justify-between w-full mb-4 px-2 md:px-8">
               <div className="flex flex-col">
                 <span className="text-5xl font-bold text-gray-800 font-serif">{currentChar.pinyin}</span>
                 <span className="text-gray-500 text-lg">{currentChar.definition}</span>
               </div>
               <button 
                  onClick={() => playAudio(currentChar.char)}
                  className="p-4 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors shadow-sm active:scale-95"
                  aria-label="Play pronunciation"
               >
                 <Volume2 size={32} />
               </button>
            </div>

            {/* Interactive Canvas Section with Navigation */}
            <div className="w-full flex items-center justify-center gap-2 md:gap-8 mb-8">
              
              {/* Prev Button */}
              <button 
                onClick={handlePrev}
                disabled={!hasPrev}
                className={`p-3 rounded-full transition-all duration-200 
                  ${hasPrev 
                    ? 'bg-orange-100 text-orange-600 hover:bg-orange-200 hover:scale-110 cursor-pointer shadow-sm' 
                    : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
                aria-label="Previous Character"
              >
                <ChevronLeft size={32} />
              </button>

              {/* The Board */}
              <div className="transform transition-all duration-300">
                <HanziBoard 
                  character={currentChar.char} 
                  mode={mode}
                  onComplete={handlePracticeComplete}
                  onError={handleMistake}
                />
              </div>

              {/* Next Button */}
              <button 
                onClick={handleNext}
                disabled={!hasNext}
                className={`p-3 rounded-full transition-all duration-200 
                  ${hasNext 
                    ? 'bg-orange-100 text-orange-600 hover:bg-orange-200 hover:scale-110 cursor-pointer shadow-sm' 
                    : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
                 aria-label="Next Character"
              >
                <ChevronRight size={32} />
              </button>
            </div>

            {/* Controls */}
            <div className="flex gap-4 w-full max-w-sm">
              <button
                onClick={() => setMode('demo')}
                className={`flex-1 py-4 rounded-2xl font-bold text-xl shadow-sm transition-all font-cute
                  ${mode === 'demo' 
                    ? 'bg-yellow-400 text-yellow-900 ring-4 ring-yellow-100 transform scale-105' 
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
              >
                👀 看一看
              </button>
              <button
                onClick={() => setMode('practice')}
                className={`flex-1 py-4 rounded-2xl font-bold text-xl shadow-sm transition-all font-cute
                  ${mode === 'practice' 
                    ? 'bg-green-500 text-white ring-4 ring-green-100 transform scale-105' 
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
              >
                ✍️ 写一写
              </button>
            </div>

            {/* Success Message */}
            {practiceSuccess && (
              <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-200 flex items-center gap-3 animate-in slide-in-from-bottom-2 w-full max-w-sm">
                <CheckCircle className="text-green-500 w-8 h-8 flex-shrink-0" />
                <div>
                   <p className="font-bold text-green-800 text-lg">学会了！</p>
                   <p className="text-green-600 text-sm">{encouragement}</p>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* Loading Overlay for Reward */}
      {isLoadingReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center animate-in zoom-in duration-200">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 mb-6"></div>
                <p className="font-bold text-orange-600 text-xl">🎁 正在生成特别奖励...</p>
            </div>
        </div>
      )}

      {/* Reward Modal */}
      <RewardModal 
        reward={currentReward} 
        onClose={() => setCurrentReward(null)} 
      />
    </div>
  );
};

export default App;