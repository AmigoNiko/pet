
import React from 'react';
import { PuppyMood, PuppyAction } from '../types';

interface PuppyVisualProps {
  mood: PuppyMood;
  message?: string;
  activeEffect?: PuppyAction | null;
}

const PuppyVisual: React.FC<PuppyVisualProps> = ({ mood, message, activeEffect }) => {
  const isSleeping = mood === PuppyMood.SLEEPING;
  const isHappy = mood === PuppyMood.HAPPY && !isSleeping;
  const isStressed = mood === PuppyMood.STRESSED;
  const isGameOver = mood === PuppyMood.GAME_OVER;
  
  return (
    <div className="relative w-full max-w-[300px] aspect-square mx-auto flex items-center justify-center">
      {/* Action Effects Overlay */}
      <div className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center">
        {activeEffect === PuppyAction.PLAY && <div className="text-5xl animate-ball">🎾</div>}
        {activeEffect === PuppyAction.FEED && <div className="text-5xl animate-bone">🦴</div>}
        {activeEffect === PuppyAction.BATH && (
          <>
            <div className="absolute bottom-10 left-1/4 text-2xl animate-bubble">🫧</div>
            <div className="absolute bottom-10 right-1/4 text-3xl animate-bubble [animation-delay:0.3s]">🫧</div>
          </>
        )}
      </div>

      {/* Speech Bubble */}
      {message && !isGameOver && (
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-40 w-[85%]">
          <div className={`bg-white border-2 rounded-2xl p-2 shadow-xl text-xs sm:text-sm font-bold text-center relative leading-tight ${isStressed ? 'border-red-400 text-red-700 bg-red-50' : 'border-pink-200 text-pink-700'}`}>
            {message}
            <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r-2 border-b-2 rotate-45 ${isStressed ? 'border-red-400 bg-red-50' : 'border-pink-200'}`}></div>
          </div>
        </div>
      )}

      {/* Puppy Container */}
      <div className={`relative w-40 h-40 sm:w-48 sm:h-48 transition-all duration-500 ${
        isSleeping ? 'opacity-80 scale-95 translate-y-4' : 
        isStressed ? 'animate-[shake_0.2s_infinite]' :
        isGameOver ? 'grayscale rotate-180 opacity-50' :
        isHappy ? 'animate-happy-jump' : 'animate-float'
      }`}>
        
        {/* BIG EARS - Fixed positioning to be outside the overflow-hidden head but inside the container */}
        <div className={`absolute -top-6 -left-6 w-20 h-24 bg-orange-600 rounded-full transform -rotate-12 shadow-lg transition-all z-0 ${isStressed ? '-rotate-45' : ''}`}></div>
        <div className={`absolute -top-6 -right-6 w-20 h-24 bg-orange-600 rounded-full transform rotate-12 shadow-lg transition-all z-0 ${isStressed ? 'rotate-45' : ''}`}></div>

        {/* Head */}
        <div className="absolute inset-0 bg-orange-300 rounded-[50px] shadow-xl border-4 border-orange-400 overflow-hidden z-10">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-20 bg-orange-100 rounded-t-full opacity-60"></div>
          
          <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
            {/* Eyes */}
            <div className="flex gap-12 sm:gap-14 mb-3">
              {isSleeping || isGameOver ? (
                <>
                  <div className="w-8 h-1 bg-gray-600 rounded-full"></div>
                  <div className="w-8 h-1 bg-gray-600 rounded-full"></div>
                </>
              ) : (
                <>
                  <div className="relative w-6 h-6 bg-gray-900 rounded-full">
                    <div className="absolute top-1 left-1 w-2.5 h-2.5 bg-white rounded-full"></div>
                  </div>
                  <div className="relative w-6 h-6 bg-gray-900 rounded-full">
                    <div className="absolute top-1 left-1 w-2.5 h-2.5 bg-white rounded-full"></div>
                  </div>
                </>
              )}
            </div>
            {/* Nose */}
            <div className="w-7 h-4 bg-pink-950 rounded-full mb-1"></div>
            {/* Mouth */}
            <div className="flex">
               <div className={`w-5 h-3 border-b-4 rounded-full -mr-1 ${isGameOver ? 'border-gray-400' : 'border-pink-400'}`}></div>
               <div className={`w-5 h-3 border-b-4 rounded-full -ml-1 ${isGameOver ? 'border-gray-400' : 'border-pink-400'}`}></div>
            </div>
            {isHappy && <div className="w-8 h-6 bg-red-400 rounded-b-2xl mt-[-1px] animate-pulse"></div>}
          </div>
        </div>

        {/* Tail */}
        {!isGameOver && (
          <div className={`absolute -left-4 bottom-10 w-8 h-12 bg-orange-500 rounded-full shadow-inner z-0 wag-tail`}></div>
        )}
      </div>

      {isGameOver && <div className="absolute inset-0 bg-red-500/10 rounded-full blur-3xl animate-pulse pointer-events-none"></div>}
    </div>
  );
};

export default PuppyVisual;
