
import React, { useState, useEffect, useCallback } from 'react';
import { PuppyStats, PuppyAction, PuppyMood } from './types';
import StatusBar from './components/StatusBar';
import PuppyVisual from './components/PuppyVisual';
import { getPuppyReaction } from './services/geminiService';

const INITIAL_STATS: PuppyStats = {
  hunger: 75,
  happiness: 75,
  energy: 75,
  hygiene: 75,
};

const IMMEDIATE_RESPONSES: Record<PuppyAction, string> = {
  [PuppyAction.FEED]: "Ммм, вкусно! 🦴",
  [PuppyAction.PLAY]: "Ура, играем! 🎾",
  [PuppyAction.BATH]: "Чистичко ми е! 🧼",
  [PuppyAction.SLEEP]: "Лека нощ, Нелче... 💤",
  [PuppyAction.PET]: "Обичам те! ❤️",
  [PuppyAction.STRESS_DUO]: "Ох, страшно е! 😰",
};

const App: React.FC = () => {
  const [puppyName, setPuppyName] = useState<string>('');
  const [isNamed, setIsNamed] = useState<boolean>(false);
  const [stats, setStats] = useState<PuppyStats>(INITIAL_STATS);
  const [mood, setMood] = useState<PuppyMood>(PuppyMood.HAPPY);
  const [currentMessage, setCurrentMessage] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [stressTimer, setStressTimer] = useState<number>(0);
  const [activeEffect, setActiveEffect] = useState<PuppyAction | null>(null);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  const restartGame = useCallback(() => {
    setStats(INITIAL_STATS);
    setMood(PuppyMood.HAPPY);
    setCurrentMessage('');
    setIsGameOver(false);
    setStressTimer(0);
    setActiveEffect(null);
    setIsNamed(false);
    setPuppyName('');
  }, []);

  // Effect to clear the message after 5 seconds
  useEffect(() => {
    if (currentMessage) {
      const timer = setTimeout(() => {
        setCurrentMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [currentMessage]);

  useEffect(() => {
    if (!isNamed || isGameOver) return;

    const interval = setInterval(() => {
      setStats(prev => {
        const next = {
          hunger: Math.max(0, prev.hunger - 2),
          happiness: Math.max(0, prev.happiness - 1.5),
          energy: Math.max(0, prev.energy - 1.5),
          hygiene: Math.max(0, prev.hygiene - 1.5),
        };

        if (next.hunger <= 0 || next.happiness <= 0 || next.energy <= 0 || next.hygiene <= 0) {
          setIsGameOver(true);
        }
        return next;
      });
      
      if (stressTimer > 0) setStressTimer(prev => prev - 1);
    }, 3500);

    return () => clearInterval(interval);
  }, [isNamed, isGameOver, stressTimer]);

  useEffect(() => {
    if (isGameOver) {
      setMood(PuppyMood.GAME_OVER);
      return;
    }

    // Maintain sleeping state unless manually woken up via action (handled in handleAction)
    if (mood === PuppyMood.SLEEPING) return;

    if (stressTimer > 0) {
      setMood(PuppyMood.STRESSED);
    } 
    // Happy if ALL stats are over 75%
    else if (stats.hunger > 75 && stats.happiness > 75 && stats.energy > 75 && stats.hygiene > 75) {
      setMood(PuppyMood.HAPPY);
    } 
    // Otherwise check for critical needs
    else if (stats.energy < 25) {
      setMood(PuppyMood.TIRED);
    } else if (stats.hunger < 35) {
      setMood(PuppyMood.HUNGRY);
    } else if (stats.hygiene < 35) {
      setMood(PuppyMood.DIRTY);
    } else {
      setMood(PuppyMood.SAD);
    }
  }, [stats, stressTimer, isGameOver, mood]);

  const showPuppyReaction = async (action?: PuppyAction) => {
    if (isGameOver) return;
    setIsTyping(true);
    const reaction = await getPuppyReaction(puppyName, stats, action);
    setCurrentMessage(reaction);
    setIsTyping(false);
  };

  const handleAction = async (action: PuppyAction) => {
    if (isGameOver) return;
    
    // 1. Instant Response
    setCurrentMessage(IMMEDIATE_RESPONSES[action]);
    setActiveEffect(action);
    setTimeout(() => setActiveEffect(null), 1000);

    // Wake up if performing any action except sleeping
    if (mood === PuppyMood.SLEEPING && action !== PuppyAction.SLEEP) {
        setMood(PuppyMood.HAPPY);
    }

    setStats(prev => {
      switch (action) {
        case PuppyAction.FEED: return { ...prev, hunger: Math.min(100, prev.hunger + 20), hygiene: Math.max(0, prev.hygiene - 5) };
        case PuppyAction.PLAY: return { ...prev, happiness: Math.min(100, prev.happiness + 20), energy: Math.max(0, prev.energy - 20) };
        case PuppyAction.BATH: return { ...prev, hygiene: Math.min(100, prev.hygiene + 30), happiness: Math.max(0, prev.happiness - 10) };
        case PuppyAction.SLEEP: setMood(PuppyMood.SLEEPING); return { ...prev, energy: Math.min(100, prev.energy + 40) };
        case PuppyAction.PET: return { ...prev, happiness: Math.min(100, prev.happiness + 10) };
        case PuppyAction.STRESS_DUO:
          setStressTimer(5);
          return { ...prev, happiness: Math.max(0, prev.happiness - 40), energy: Math.max(0, prev.energy - 20) };
        default: return prev;
      }
    });

    // 2. Fetch Detailed (Short) AI response
    await showPuppyReaction(action);
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (puppyName.trim()) {
      setIsNamed(true);
      showPuppyReaction();
    }
  };

  if (!isNamed) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm bg-white rounded-[40px] shadow-2xl p-8 border-4 border-white animate-in zoom-in duration-300">
          <h1 className="text-3xl font-playful text-pink-500 mb-6 uppercase tracking-tight">Твоето Кученце</h1>
          <PuppyVisual mood={PuppyMood.HAPPY} />
          <p className="text-gray-400 mt-8 mb-6 italic text-sm">„дано ти хареса идеята“</p>
          <form onSubmit={handleNameSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Име на кученцето..."
              value={puppyName}
              onChange={(e) => setPuppyName(e.target.value)}
              className="w-full px-4 py-4 rounded-2xl border-2 border-pink-100 focus:border-pink-500 outline-none text-center text-xl bg-pink-50/40 text-gray-900 placeholder-gray-400"
              autoFocus
            />
            <button
              type="submit"
              disabled={!puppyName.trim()}
              className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-5 rounded-2xl transition-all shadow-xl active:scale-95 text-lg"
            >
              Осинови го 🐾
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col bg-white overflow-hidden safe-area-bottom relative">
      {/* Game Over Overlay */}
      {isGameOver && (
        <div className="absolute inset-0 z-50 bg-white/95 flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
          <div className="w-full max-w-xs text-center">
            <h2 className="text-4xl font-playful text-red-500 mb-2">О, НЕ! 😭</h2>
            <p className="text-gray-600 mb-8 font-medium">Твоето кученце е твърде уморено и има нужда от почивка...</p>
            <PuppyVisual mood={PuppyMood.GAME_OVER} />
            <button
              onClick={restartGame}
              className="mt-12 w-full bg-pink-500 text-white font-bold py-5 rounded-3xl shadow-2xl shadow-pink-200 active:scale-95 text-xl transition-transform"
            >
              Опитай пак, Нелче ❤️
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="px-6 pt-6 pb-2 flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-3xl font-playful text-pink-600 leading-tight">{puppyName}</h2>
          <div className="flex items-center gap-2 mt-1">
             <span className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${mood === PuppyMood.STRESSED ? 'bg-red-500 text-white animate-pulse' : 'bg-pink-100 text-pink-600'}`}>
                {mood === PuppyMood.HAPPY && 'Щастлив'}
                {mood === PuppyMood.SAD && 'Тъжен'}
                {mood === PuppyMood.HUNGRY && 'Гладен'}
                {mood === PuppyMood.TIRED && 'Уморен'}
                {mood === PuppyMood.SLEEPING && 'Спи'}
                {mood === PuppyMood.DIRTY && 'Мръсен'}
                {mood === PuppyMood.STRESSED && 'СТРЕС!'}
             </span>
             {isTyping && <div className="flex gap-1"><div className="w-1.5 h-1.5 bg-pink-200 rounded-full animate-bounce"></div></div>}
          </div>
        </div>
        <div className="bg-yellow-50 px-3 py-2 rounded-2xl border border-yellow-200 shadow-sm">
           <p className="text-yellow-700 font-playful text-[10px] leading-tight text-center">„дано ти хареса<br/>идеята“ ✨</p>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex flex-col relative">
        <div className="px-6 py-4 grid grid-cols-4 gap-3">
          <StatusBar label="Глад" value={stats.hunger} color={stats.hunger < 35 ? 'bg-red-500' : 'bg-orange-400'} icon="🍖" />
          <StatusBar label="забава" value={stats.happiness} color={stats.happiness < 35 ? 'bg-red-500' : 'bg-yellow-400'} icon="🧸" />
          <StatusBar label="Сила" value={stats.energy} color={stats.energy < 35 ? 'bg-red-500' : 'bg-blue-400'} icon="⚡" />
          <StatusBar label="Баня" value={stats.hygiene} color={stats.hygiene < 35 ? 'bg-red-500' : 'bg-teal-400'} icon="🧼" />
        </div>

        <div className="flex-1 flex items-center justify-center p-4">
          <PuppyVisual mood={mood} message={currentMessage} activeEffect={activeEffect} />
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="bg-gray-50/80 backdrop-blur-lg rounded-t-[40px] px-4 pt-6 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.03)] border-t border-white shrink-0">
        <div className="max-w-md mx-auto grid grid-cols-5 gap-2 mb-4">
          <ActionButton onClick={() => handleAction(PuppyAction.FEED)} icon="🍖" label="Храна" color="bg-orange-100 text-orange-600" />
          <ActionButton onClick={() => handleAction(PuppyAction.PLAY)} icon="🎾" label="Игра" color="bg-yellow-100 text-yellow-600" />
          <ActionButton onClick={() => handleAction(PuppyAction.BATH)} icon="🧼" label="Баня" color="bg-teal-100 text-teal-600" />
          <ActionButton onClick={() => handleAction(PuppyAction.SLEEP)} icon="💤" label="Сън" color="bg-blue-100 text-blue-600" />
          <ActionButton onClick={() => handleAction(PuppyAction.PET)} icon="👋" label="Милване" color="bg-pink-100 text-pink-600" />
        </div>

        <button
          onClick={() => handleAction(PuppyAction.STRESS_DUO)}
          className="w-full flex items-center justify-center gap-3 py-4 bg-red-500 rounded-3xl text-white font-black shadow-lg shadow-red-100 active:scale-95 transition-all"
        >
          <span className="text-xl">👭</span>
          <span className="uppercase tracking-tighter text-sm">Моника и Катето</span>
        </button>
      </footer>
    </div>
  );
};

const ActionButton: React.FC<{ onClick: () => void; icon: string; label: string; color: string }> = ({ onClick, icon, label, color }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center py-4 px-1 rounded-2xl transition-all active:scale-90 shadow-sm border border-white/50 ${color}`}
  >
    <span className="text-2xl mb-1">{icon}</span>
    <span className="text-[8px] font-black uppercase leading-none">{label}</span>
  </button>
);

export default App;
