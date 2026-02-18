
export interface PuppyStats {
  hunger: number;     // 0-100 (100 is full)
  happiness: number;  // 0-100
  energy: number;     // 0-100
  hygiene: number;    // 0-100
}

export enum PuppyAction {
  FEED = 'FEED',
  PLAY = 'PLAY',
  SLEEP = 'SLEEP',
  BATH = 'BATH',
  PET = 'PET',
  STRESS_DUO = 'STRESS_DUO'
}

export enum PuppyMood {
  HAPPY = 'HAPPY',
  SAD = 'SAD',
  TIRED = 'TIRED',
  HUNGRY = 'HUNGRY',
  SLEEPING = 'SLEEPING',
  DIRTY = 'DIRTY',
  STRESSED = 'STRESSED',
  GAME_OVER = 'GAME_OVER'
}
