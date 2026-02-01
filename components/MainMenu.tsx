import React, { useState } from 'react';
import { GameState, GameConfig, Difficulty } from '../types';
import { generateGameScenario } from '../services/geminiService';
import { initAudio } from '../services/audioService';
import { Sparkles, Play, Cat, Info, Signal, SignalHigh, SignalMedium, SignalLow } from 'lucide-react';

interface MainMenuProps {
  startGame: () => void;
  gameConfig: GameConfig;
  setGameConfig: (config: GameConfig) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ startGame, gameConfig, setGameConfig }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = () => {
    initAudio(); // Initialize Web Audio API on user interaction
    startGame();
  };

  const handleAIStory = async () => {
    setIsGenerating(true);
    setError(null);
    const scenario = await generateGameScenario();
    setIsGenerating(false);

    if (scenario) {
      setGameConfig({
        ...gameConfig,
        story: scenario.story,
        catSpeedModifier: scenario.catSpeed,
        elephantSizeModifier: scenario.elephantSize
      });
    } else {
      setError("Could not contact the Narrator (Check API Key). Using default imagination!");
    }
  };

  const setDifficulty = (level: Difficulty) => {
    setGameConfig({
      ...gameConfig,
      difficultyLevel: level
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-sky-200 p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border-b-8 border-sky-600">
        
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute -top-6 -left-6 transform -rotate-12 bg-yellow-400 p-2 rounded-full border-4 border-black shadow-lg">
                <Cat size={32} className="text-black" />
            </div>
            <h1 className="text-4xl font-extrabold text-sky-900 tracking-tight text-center">
              Whiskers<br/>
              <span className="text-2xl text-sky-600">vs</span><br/>
              Trunks
            </h1>
          </div>
        </div>

        <div className="bg-sky-50 p-4 rounded-xl border-2 border-sky-100 mb-6">
          <h3 className="font-bold text-sky-800 mb-2 flex items-center gap-2">
            <Info size={16} /> Current Scenario:
          </h3>
          <p className="text-sky-700 italic text-lg leading-relaxed">
            "{gameConfig.story}"
          </p>
        </div>

        {/* Difficulty Selector */}
        <div className="mb-6">
           <div className="text-xs text-gray-400 font-bold uppercase mb-2 text-center">Select Difficulty</div>
           <div className="grid grid-cols-3 gap-2">
              <button 
                onClick={() => setDifficulty(Difficulty.EASY)}
                className={`flex flex-col items-center p-2 rounded-xl transition border-2 ${gameConfig.difficultyLevel === Difficulty.EASY ? 'bg-green-100 border-green-500 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}
              >
                 <SignalLow size={20} />
                 <span className="text-xs font-bold">Easy</span>
              </button>
              <button 
                onClick={() => setDifficulty(Difficulty.MEDIUM)}
                className={`flex flex-col items-center p-2 rounded-xl transition border-2 ${gameConfig.difficultyLevel === Difficulty.MEDIUM ? 'bg-yellow-100 border-yellow-500 text-yellow-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}
              >
                 <SignalMedium size={20} />
                 <span className="text-xs font-bold">Medium</span>
              </button>
              <button 
                onClick={() => setDifficulty(Difficulty.HARD)}
                className={`flex flex-col items-center p-2 rounded-xl transition border-2 ${gameConfig.difficultyLevel === Difficulty.HARD ? 'bg-red-100 border-red-500 text-red-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}
              >
                 <SignalHigh size={20} />
                 <span className="text-xs font-bold">Hard</span>
              </button>
           </div>
        </div>

        {error && (
            <div className="mb-4 p-2 bg-red-100 text-red-700 text-sm rounded text-center">
                {error}
            </div>
        )}

        <div className="space-y-4">
          <button
            onClick={handleStart}
            className="w-full group relative flex items-center justify-center gap-3 bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg transform transition active:scale-95 border-b-4 border-green-700 active:border-b-0 active:translate-y-1"
          >
            <Play size={24} className="group-hover:animate-pulse" />
            <span className="text-xl">START CHASE</span>
          </button>

          <button
            onClick={handleAIStory}
            disabled={isGenerating}
            className={`w-full flex items-center justify-center gap-3 bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 px-6 rounded-2xl shadow-md transition transform active:scale-95 border-b-4 border-purple-700 active:border-b-0 active:translate-y-1 ${isGenerating ? 'opacity-75 cursor-wait' : ''}`}
          >
            {isGenerating ? (
              <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Sparkles size={20} />
            )}
            <span>{isGenerating ? "Consulting Narrator..." : "New AI Story"}</span>
          </button>
        </div>

        <div className="mt-8 text-center text-gray-400 text-xs">
          <p>Controls: Arrow Keys to turn (Automatic Movement)</p>
          {!process.env.API_KEY && <p className="mt-1 text-red-300">(AI features unavailable: Missing API Key)</p>}
        </div>
      </div>
    </div>
  );
};

export default MainMenu;