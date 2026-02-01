import React, { useState, useEffect, useCallback } from 'react';
import { GameState, GameConfig, Difficulty } from './types';
import { DEFAULT_STORY } from './constants';
import MainMenu from './components/MainMenu';
import GameCanvas from './components/GameCanvas';
import { RefreshCcw, Home, Trophy, Volume2, VolumeX, Zap } from 'lucide-react';
import { toggleMute, getMuted } from './services/audioService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isMuted, setIsMuted] = useState(getMuted());
  const [isEnraged, setIsEnraged] = useState(false);
  
  const [config, setConfig] = useState<GameConfig>({
    story: DEFAULT_STORY,
    difficultyMultiplier: 1.0,
    difficultyLevel: Difficulty.MEDIUM,
    catSpeedModifier: 1.0,
    elephantSizeModifier: 1.0
  });

  // Load High Score
  useEffect(() => {
    const saved = localStorage.getItem('whiskers-high-score');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const handleGameOver = useCallback((finalScore: number) => {
    setGameState(GameState.GAME_OVER);
    setIsEnraged(false);
    setHighScore(currentHighScore => {
      if (finalScore > currentHighScore) {
        localStorage.setItem('whiskers-high-score', finalScore.toString());
        return finalScore;
      }
      return currentHighScore;
    });
  }, []);

  const resetGame = () => {
    setScore(0);
    setIsEnraged(false);
    setGameState(GameState.PLAYING);
  };

  const goHome = () => {
    setGameState(GameState.MENU);
  };

  const handleToggleMute = () => {
    const muted = toggleMute();
    setIsMuted(muted);
  };

  return (
    <div className={`h-screen w-full relative overflow-hidden font-sans text-gray-800 transition-colors duration-500 ${isEnraged ? 'bg-orange-200' : 'bg-sky-200'}`}>
      
      {/* Game State Management */}
      {gameState === GameState.MENU && (
        <MainMenu 
          startGame={resetGame} 
          gameConfig={config} 
          setGameConfig={setConfig} 
        />
      )}

      {(gameState === GameState.PLAYING || gameState === GameState.GAME_OVER) && (
        <>
          <GameCanvas 
            gameState={gameState} 
            setGameState={setGameState}
            config={config}
            onScoreUpdate={setScore}
            onGameOver={handleGameOver}
            onEnrageChange={setIsEnraged}
          />
          
          {/* HUD */}
          <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start pointer-events-none">
            <div className="flex flex-col gap-2 pointer-events-auto">
              <div className="bg-white/90 backdrop-blur border-b-4 border-gray-200 px-6 py-2 rounded-2xl shadow-lg flex flex-col">
                 <span className="text-xs text-gray-500 uppercase font-bold">Current Score</span>
                 <div className="flex items-baseline gap-2">
                   <span className="text-3xl font-black text-sky-600">{score}</span>
                   {isEnraged && <span className="text-sm font-bold text-orange-600 animate-pulse">2x MULTIPLIER!</span>}
                 </div>
              </div>
              
              <div className="flex gap-2">
                {/* Mute Button */}
                <button 
                    onClick={handleToggleMute}
                    className="self-start bg-white/90 hover:bg-white p-2 rounded-xl shadow-md border-b-2 border-gray-200 transition"
                >
                    {isMuted ? <VolumeX size={20} className="text-gray-400" /> : <Volume2 size={20} className="text-sky-600" />}
                </button>
              </div>

              {/* Status Pills */}
              <div className="flex flex-col gap-1 items-start">
                  {config.catSpeedModifier > 1.0 && (
                    <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
                      AI Story Mod
                    </div>
                  )}
                  
                  {isEnraged && (
                    <div className="flex items-center gap-1 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md animate-bounce">
                      <Zap size={12} fill="currentColor" /> SUGAR RUSH FRENZY!
                    </div>
                  )}
              </div>
            </div>
            
            <div className="bg-yellow-400 text-yellow-900 border-b-4 border-yellow-600 px-4 py-2 rounded-2xl shadow-lg flex items-center gap-2 pointer-events-auto">
                <Trophy size={18} />
                <span className="font-bold">{highScore}</span>
            </div>
          </div>
        </>
      )}

      {/* Game Over Modal */}
      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center border-4 border-sky-500 transform scale-110">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-red-200">
               <span className="text-4xl">💥</span>
            </div>
            <h2 className="text-3xl font-black text-gray-800 mb-2">CAUGHT!</h2>
            <p className="text-gray-500 mb-6">Whiskers got you.</p>
            
            <div className="bg-gray-100 rounded-xl p-4 mb-6">
              <div className="text-sm text-gray-500 uppercase font-bold mb-1">Final Score</div>
              <div className="text-4xl font-black text-sky-600">{score}</div>
              {score >= highScore && score > 0 && (
                <div className="text-yellow-600 text-sm font-bold mt-2 flex items-center justify-center gap-1">
                  <Trophy size={14} /> NEW HIGH SCORE!
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={goHome}
                className="flex items-center justify-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 rounded-xl transition border-b-4 border-gray-400 active:border-b-0 active:translate-y-1"
              >
                <Home size={20} /> Menu
              </button>
              <button 
                onClick={resetGame}
                className="flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 rounded-xl transition border-b-4 border-sky-700 active:border-b-0 active:translate-y-1"
              >
                <RefreshCcw size={20} /> Retry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;