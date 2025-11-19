export interface CharacterData {
  char: string;
  pinyin: string;
  definition: string;
}

export enum Category {
  ANIMALS = '动物',
  PLANTS = '植物',
  FRUITS = '水果',
  NATURE = '自然',
  LIFE = '生活'
}

export interface CategoryData {
  name: Category;
  icon: string;
  chars: CharacterData[];
}

export interface Reward {
  id: string;
  imageUrl: string;
  message: string;
  timestamp: number;
}

// Type definition for window.HanziWriter since it's loaded via CDN
export interface HanziWriterOptions {
  width: number;
  height: number;
  padding: number;
  showOutline: boolean;
  strokeAnimationSpeed: number;
  delayBetweenStrokes: number;
  strokeColor: string;
  radicalColor?: string;
  outlineColor?: string;
  drawingWidth?: number;
  showCharacter?: boolean;
  showHintAfterMisses?: number;
  highlightOnVariation?: boolean;
}

export interface HanziWriterInstance {
  animateCharacter: (options?: { onComplete?: () => void }) => void;
  quiz: (options?: { 
    onComplete?: (summary: { totalMistakes: number }) => void;
    onCorrectStroke?: (data: { strokeNum: number; mistakesOnStroke: number }) => void;
    onMistake?: (strokeData: { strokeNum: number; mistakesOnStroke: number }) => void;
  }) => void;
  showCharacter: () => void;
  hideCharacter: () => void;
  cancelQuiz: () => void;
  setCharacter: (char: string) => void;
}

declare global {
  interface Window {
    HanziWriter: {
      create: (element: HTMLElement, character: string, options: HanziWriterOptions) => HanziWriterInstance;
    };
  }
}