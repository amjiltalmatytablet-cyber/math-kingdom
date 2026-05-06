export interface Question {
  id: string;
  text: string;
  options: string[];
  answer: string;
  type: 'classic' | 'logic' | 'geometry';
  difficulty: number;
}

export interface Level {
  id: string;
  name: string;
  type: 'quest' | 'quiz' | 'boss';
  minXp: number;
}

export interface World {
  id: string;
  name: string;
  description: string;
  requirement: string;
  style: string;
  color: string;
  gradient: string;
  levels: Level[];
}

export const WORLDS: World[] = [
  {
    id: 'world-1',
    name: 'Valley of Numbers',
    description: 'Master the basics of addition and subtraction in the green forest.',
    requirement: 'Starting Region',
    style: 'Green Forest',
    color: '#2D4F32',
    gradient: 'from-emerald-50 to-green-100',
    levels: [
      { id: 'l1', name: 'Path of Sums', type: 'quest', minXp: 0 },
      { id: 'l2', name: 'Subtraction Creek', type: 'quest', minXp: 50 },
      { id: 'l3', name: 'The Knowledge Tree', type: 'quiz', minXp: 100 },
      { id: 'l4', name: 'Logic Stones', type: 'quest', minXp: 150 },
      { id: 'l5', name: 'Gate of Addition', type: 'boss', minXp: 200 },
    ]
  },
  {
    id: 'world-2',
    name: 'Fortress of Product',
    description: 'Learn the secrets of multiplication and division within stone walls.',
    requirement: 'Level 10 reached',
    style: 'Stone Castle',
    color: '#334155',
    gradient: 'from-slate-100 to-slate-200',
    levels: [
      { id: 'l6', name: 'Multiplication Hall', type: 'quest', minXp: 300 },
      { id: 'l7', name: 'Chamber of Division', type: 'quest', minXp: 400 },
      { id: 'l8', name: 'Armor of Logic', type: 'boss', minXp: 600 },
    ]
  }
];
