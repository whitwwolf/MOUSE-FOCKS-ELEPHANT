import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameState, GameConfig, Entity, Position, Difficulty } from '../types';
import { 
  DEFAULT_CAT_SPEED, 
  DEFAULT_ELEPHANT_SPEED, 
  DEFAULT_CAT_RADIUS, 
  DEFAULT_ELEPHANT_RADIUS,
  PEANUT_SCORE_VALUE,
  MOUSE_SCORE_VALUE,
  DIFFICULTY_SETTINGS,
  BOMB_SCORE_THRESHOLD,
  BOMB_DURATION_MS
} from '../constants';
import { CatIcon, ElephantIcon, PeanutIcon, MouseIcon } from './Characters';
import { playCollect, playGameOver, startMusic, stopMusic, playPowerUp, playBomb } from '../services/audioService';
import { Bomb } from 'lucide-react';

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  config: GameConfig;
  onScoreUpdate: (score: number) => void;
  onGameOver: (finalScore: number) => void;
  onEnrageChange?: (isEnraged: boolean) => void;
}

interface Item extends Position {
  id: number;
  type: 'peanut' | 'mouse';
}

interface Particle extends Position {
  id: number;
  vx: number;
  vy: number;
  life: number; // 1.0 to 0.0
  size: number;
  color: string;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  gameState, 
  setGameState, 
  config, 
  onScoreUpdate,
  onGameOver,
  onEnrageChange
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(0);
  const scoreRef = useRef(0);
  
  // Power-up state refs
  const powerUpEndTimeRef = useRef(0); // Golden Mouse (Enraged Cat)
  const prevEnragedRef = useRef(false);
  const bombEndTimeRef = useRef(0);    // Bomb (Slow Cat)
  const bombsAvailableRef = useRef(0);
  const nextBombScoreThresholdRef = useRef(BOMB_SCORE_THRESHOLD);

  // Track previous game state to handle transitions strictly
  const prevGameState = useRef<GameState>(gameState);
  
  // Game Entities Refs (Mutable for performance loop)
  const elephantRef = useRef<Entity>({ x: 0, y: 0, radius: DEFAULT_ELEPHANT_RADIUS, speed: DEFAULT_ELEPHANT_SPEED, angle: 0 });
  const catRef = useRef<Entity>({ x: 0, y: 0, radius: DEFAULT_CAT_RADIUS, speed: DEFAULT_CAT_SPEED, angle: 0 });
  const itemsRef = useRef<Item[]>([]);
  const lastItemSpawnRef = useRef<number>(0);
  
  // Particles
  const particlesRef = useRef<Particle[]>([]);
  const particleIdCounterRef = useRef(0);

  // Input handling
  // For Auto-Movement, we only care about the last valid direction input
  const targetDirectionRef = useRef<number>(0); // Default moving right
  const mousePos = useRef<Position>({ x: 0, y: 0 });
  const isMouseControl = useRef(false);

  // Viewport
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [bombState, setBombState] = useState({ count: 0, active: false });

  // Handle BGM
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      startMusic();
    } else {
      stopMusic();
    }
    return () => {
      stopMusic();
    };
  }, [gameState]);

  // Initialize Game Logic
  const initGame = useCallback(() => {
    if (!canvasRef.current) return;
    const { offsetWidth, offsetHeight } = canvasRef.current;
    
    // Set viewport
    setViewport({ width: offsetWidth, height: offsetHeight });

    // Spawn positions
    elephantRef.current = {
      x: offsetWidth / 2,
      y: offsetHeight / 2,
      radius: DEFAULT_ELEPHANT_RADIUS * config.elephantSizeModifier,
      speed: DEFAULT_ELEPHANT_SPEED,
      angle: 0
    };

    catRef.current = {
      x: 50,
      y: 50, // Top left corner
      radius: DEFAULT_CAT_RADIUS,
      speed: DEFAULT_CAT_SPEED * config.catSpeedModifier,
      angle: 0
    };

    itemsRef.current = [];
    particlesRef.current = [];
    scoreRef.current = 0;
    powerUpEndTimeRef.current = 0;
    bombEndTimeRef.current = 0;
    bombsAvailableRef.current = 0;
    nextBombScoreThresholdRef.current = BOMB_SCORE_THRESHOLD;
    prevEnragedRef.current = false;
    onEnrageChange?.(false);
    setBombState({ count: 0, active: false });
    
    // Initial movement direction (Right)
    targetDirectionRef.current = 0;

    onScoreUpdate(0);
    lastItemSpawnRef.current = performance.now();
    
  }, [config, onScoreUpdate, onEnrageChange]);

  // Activate Bomb
  const activateBomb = useCallback(() => {
    if (bombsAvailableRef.current > 0) {
      bombsAvailableRef.current -= 1;
      bombEndTimeRef.current = performance.now() + BOMB_DURATION_MS;
      playBomb();
      // Force UI update
      setBombState(prev => ({ count: bombsAvailableRef.current, active: true }));
    }
  }, []);

  const spawnDust = (entity: Entity, isEnraged: boolean, color: string) => {
    // Calculate spawn position (behind the entity)
    const offset = entity.radius * 0.8;
    // Add some randomness to the angle for spread
    const spreadAngle = (Math.random() - 0.5) * 0.5; 
    const spawnAngle = entity.angle + Math.PI + spreadAngle;
    
    const px = entity.x + Math.cos(spawnAngle) * offset;
    const py = entity.y + Math.sin(spawnAngle) * offset;

    particlesRef.current.push({
      id: particleIdCounterRef.current++,
      x: px,
      y: py,
      vx: (Math.random() - 0.5) * 2, // Random slight drift
      vy: (Math.random() - 0.5) * 2,
      life: 1.0,
      size: Math.random() * 10 + 10 + (isEnraged ? 5 : 0), // Larger if enraged
      color: color
    });
  };

  // Input Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      isMouseControl.current = false;
      switch(e.code) {
        case 'ArrowUp':
        case 'KeyW':
          targetDirectionRef.current = -Math.PI / 2;
          break;
        case 'ArrowDown':
        case 'KeyS':
          targetDirectionRef.current = Math.PI / 2;
          break;
        case 'ArrowLeft':
        case 'KeyA':
          targetDirectionRef.current = Math.PI;
          break;
        case 'ArrowRight':
        case 'KeyD':
          targetDirectionRef.current = 0;
          break;
        case 'Space':
          activateBomb();
          break;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      mousePos.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      isMouseControl.current = true;
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      if (!canvasRef.current) return;
      e.preventDefault(); // Prevent scrolling
      const rect = canvasRef.current.getBoundingClientRect();
      mousePos.current = {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
      isMouseControl.current = true;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [activateBomb]);

  // Main Loop
  const loop = useCallback((time: number) => {
    if (gameState !== GameState.PLAYING) return;
    
    const width = canvasRef.current?.offsetWidth || 800;
    const height = canvasRef.current?.offsetHeight || 600;

    // Check Statuses
    const isEnraged = time < powerUpEndTimeRef.current;
    if (isEnraged !== prevEnragedRef.current) {
      prevEnragedRef.current = isEnraged;
      onEnrageChange?.(isEnraged);
    }
    const isBombActive = time < bombEndTimeRef.current;

    // --- 1. Update Elephant (Player) ---
    const elephant = elephantRef.current;
    
    // Determine target angle
    let moveAngle = targetDirectionRef.current;

    if (isMouseControl.current) {
      const diffX = mousePos.current.x - elephant.x;
      const diffY = mousePos.current.y - elephant.y;
      moveAngle = Math.atan2(diffY, diffX);
    } 

    elephant.angle = moveAngle;

    // Calculate Difficulty Speed Modifier
    const diffSettings = DIFFICULTY_SETTINGS[config.difficultyLevel] || DIFFICULTY_SETTINGS[Difficulty.MEDIUM];
    const elephantSpeed = elephant.speed * diffSettings.elephantSpeed;

    // Automatic Movement
    let dx = Math.cos(moveAngle) * elephantSpeed;
    let dy = Math.sin(moveAngle) * elephantSpeed;

    const nextX = elephant.x + dx;
    const nextY = elephant.y + dy;

    // Wall Logic
    elephant.x = Math.max(elephant.radius, Math.min(width - elephant.radius, nextX));
    elephant.y = Math.max(elephant.radius, Math.min(height - elephant.radius, nextY));

    // Spawn dust for Elephant
    if (Math.random() < 0.3) {
      spawnDust(elephant, false, '#cbd5e1'); // Light slate dust
    }

    // --- 2. Update Cat (AI) ---
    const cat = catRef.current;
    const dxCat = elephant.x - cat.x;
    const dyCat = elephant.y - cat.y;
    const distCat = Math.sqrt(dxCat * dxCat + dyCat * dyCat);

    // Speed Modifiers
    let catSpeedMult = diffSettings.catSpeed;
    if (isEnraged) catSpeedMult *= 1.5;
    if (isBombActive) catSpeedMult *= 0.5; 

    const currentCatSpeed = cat.speed * catSpeedMult;

    if (distCat > 0) {
      cat.x += (dxCat / distCat) * currentCatSpeed;
      cat.y += (dyCat / distCat) * currentCatSpeed;
      cat.angle = Math.atan2(dyCat, dxCat);
    }

    // Spawn dust for Cat
    // High chance if enraged, lower otherwise
    const catSpawnChance = isEnraged ? 0.8 : 0.2;
    if (Math.random() < catSpawnChance) {
      // If enraged, use a "speedy" orange tint, otherwise normal dust
      spawnDust(cat, isEnraged, isEnraged ? '#fdba74' : '#e2e8f0');
    }

    // --- 3. Update Particles ---
    particlesRef.current.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.03; // Fade out
      p.size += 0.3; // Expand slightly (puff effect)
    });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);


    // --- 4. Collision Detection ---
    if (distCat < (elephant.radius + cat.radius) * 0.8) {
      playGameOver(); 
      onGameOver(scoreRef.current);
      return;
    }

    // --- 5. Items (Peanuts & Golden Mice) ---
    if (time - lastItemSpawnRef.current > 2000) { 
      itemsRef.current.push({
        id: time,
        x: Math.random() * (width - 60) + 30,
        y: Math.random() * (height - 60) + 30,
        type: Math.random() < 0.1 ? 'mouse' : 'peanut' 
      });
      lastItemSpawnRef.current = time;
    }

    itemsRef.current = itemsRef.current.filter(item => {
      const dxItem = elephant.x - item.x;
      const dyItem = elephant.y - item.y;
      const distItem = Math.sqrt(dxItem * dxItem + dyItem * dyItem);
      
      if (distItem < elephant.radius + 15) {
        let points = 0;
        
        if (item.type === 'mouse') {
          points = MOUSE_SCORE_VALUE;
          powerUpEndTimeRef.current = time + 5000; 
          playPowerUp();
        } else {
          points = PEANUT_SCORE_VALUE;
          if (isEnraged) points *= 2;
          if (isBombActive) points *= 2; 
          playCollect();
        }
        
        scoreRef.current += points;
        
        if (scoreRef.current >= nextBombScoreThresholdRef.current) {
           bombsAvailableRef.current += 1;
           nextBombScoreThresholdRef.current += BOMB_SCORE_THRESHOLD;
           setBombState(prev => ({ ...prev, count: bombsAvailableRef.current }));
        }

        onScoreUpdate(scoreRef.current);
        
        if (scoreRef.current % 50 === 0) {
           cat.speed += 0.2;
        }
        return false; 
      }
      return true; 
    });

    if (bombState.active && !isBombActive) {
       setBombState(prev => ({ ...prev, active: false }));
    } else if (!bombState.active && isBombActive) {
       setBombState(prev => ({ ...prev, active: true }));
    }

    // --- 6. Render Trigger ---
    updateDOM();

    requestRef.current = requestAnimationFrame(loop);
  }, [gameState, onGameOver, onScoreUpdate, config, onEnrageChange, bombState.active]);

  // DOM Updater
  const updateDOM = () => {
    const elElephant = document.getElementById('sprite-elephant');
    const elCat = document.getElementById('sprite-cat');
    
    if (elElephant) {
      elElephant.style.transform = `translate(${elephantRef.current.x}px, ${elephantRef.current.y}px) rotate(${elephantRef.current.angle}rad)`;
    }
    if (elCat) {
      elCat.style.transform = `translate(${catRef.current.x}px, ${catRef.current.y}px) rotate(${catRef.current.angle}rad)`;
    }
    
    setRenderItems([...itemsRef.current]);
    setRenderParticles([...particlesRef.current]);
  };

  const [renderItems, setRenderItems] = useState<Item[]>([]);
  const [renderParticles, setRenderParticles] = useState<Particle[]>([]);

  // Effect to reset/initialize game state when entering PLAYING mode
  useEffect(() => {
    if (gameState === GameState.PLAYING && prevGameState.current !== GameState.PLAYING) {
      initGame();
    }
    prevGameState.current = gameState;
  }, [gameState, initGame]);

  // Effect to manage the animation loop
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      requestRef.current = requestAnimationFrame(loop);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, loop]);


  return (
    <div 
      ref={canvasRef}
      className="relative w-full h-full overflow-hidden cursor-crosshair touch-none"
      style={{ touchAction: 'none' }}
    >
       {/* Background Grid/Pattern */}
       <div className={`absolute inset-0 opacity-20 pointer-events-none transition-colors duration-500 ${bombState.active ? 'bg-indigo-900' : ''}`}
            style={{ backgroundImage: 'radial-gradient(#fff 2px, transparent 2px)', backgroundSize: '30px 30px' }}>
       </div>
       
       {/* Bomb Active Vignette */}
       {bombState.active && (
         <div className="absolute inset-0 pointer-events-none animate-pulse" 
              style={{ background: 'radial-gradient(transparent 50%, rgba(0,0,0,0.4) 100%)' }}>
         </div>
       )}

      {/* Dust Particles */}
      {renderParticles.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full pointer-events-none will-change-transform"
          style={{
             left: 0, top: 0,
             width: p.size, 
             height: p.size,
             backgroundColor: p.color,
             opacity: p.life * 0.6,
             transform: `translate(${p.x - p.size/2}px, ${p.y - p.size/2}px)`,
          }}
        />
      ))}

      {/* Items */}
      {renderItems.map(item => (
        <div
          key={item.id}
          className="absolute flex items-center justify-center pointer-events-none transition-transform"
          style={{
            left: 0, top: 0,
            transform: `translate(${item.x - 15}px, ${item.y - 15}px)`,
            width: 30, height: 30
          }}
        >
          {item.type === 'mouse' ? <MouseIcon size={30} /> : <PeanutIcon size={30} />}
        </div>
      ))}

      {/* Elephant (Player) */}
      <div
        id="sprite-elephant"
        className="absolute flex items-center justify-center pointer-events-none will-change-transform"
        style={{
          left: 0, top: 0,
          width: 0, height: 0,
          marginLeft: 0, marginTop: 0
        }}
      >
        <div style={{ marginLeft: -elephantRef.current.radius, marginTop: -elephantRef.current.radius }}>
           <ElephantIcon size={elephantRef.current.radius} angle={0} />
           {bombState.active && (
             <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 text-xs font-bold bg-indigo-600 text-white px-2 py-1 rounded-full whitespace-nowrap animate-bounce">
                Peanut Bomb!
             </div>
           )}
        </div>
      </div>

      {/* Cat (Enemy) */}
      <div
        id="sprite-cat"
        className="absolute flex items-center justify-center pointer-events-none will-change-transform"
        style={{
          left: 0, top: 0,
          width: 0, height: 0
        }}
      >
        <div style={{ marginLeft: -catRef.current.radius, marginTop: -catRef.current.radius }} className={bombState.active ? 'opacity-50 blur-sm' : ''}>
          <CatIcon size={catRef.current.radius} angle={0} />
          {bombState.active && (
            <div className="absolute -top-4 left-0 w-full text-center text-indigo-700 font-bold text-xs animate-pulse">
              SLOWED!
            </div>
          )}
        </div>
      </div>

      {/* Bomb UI Button */}
      {bombState.count > 0 && !bombState.active && (
        <div className="absolute bottom-8 right-8 z-20 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <button 
            onClick={activateBomb}
            className="group relative flex items-center justify-center w-20 h-20 bg-indigo-600 rounded-full shadow-2xl border-4 border-indigo-400 active:scale-95 transition-transform"
          >
            <Bomb size={40} className="text-white group-hover:animate-wiggle" />
            <div className="absolute -top-2 -right-2 bg-red-500 text-white w-8 h-8 flex items-center justify-center rounded-full font-bold border-2 border-white">
              {bombState.count}
            </div>
            <div className="absolute -bottom-8 bg-black/50 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
               SPACE to use
            </div>
          </button>
        </div>
      )}

      {/* Bomb Active Indicator */}
      {bombState.active && (
         <div className="absolute bottom-8 right-8 z-20">
            <div className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl shadow-lg animate-pulse border-2 border-indigo-400">
               <Bomb size={24} />
               <span className="font-bold">BOMB ACTIVE!</span>
            </div>
         </div>
      )}
      
    </div>
  );
};

export default GameCanvas;