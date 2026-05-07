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
  name: { en: string; kk: string };
  type: 'quest' | 'quiz' | 'boss';
  minXp: number;
}

export interface World {
  id: string;
  name: { en: string; kk: string };
  description: { en: string; kk: string };
  requirement: { en: string; kk: string };
  style: string;
  color: string;
  gradient: string;
  levels: Level[];
}

export const WORLDS: World[] = [
  {
    id: 'world-1',
    name: { en: 'Valley of Numbers', kk: 'Сандар алқабы' },
    description: { en: 'Master the basics of addition and subtraction in the green forest.', kk: 'Жасыл орманда қосу және азайту негіздерін меңгеріңіз.' },
    requirement: { en: 'Starting Region', kk: 'Бастапқы аймақ' },
    style: 'Green Forest',
    color: '#2D4F32',
    gradient: 'from-emerald-50 to-green-100',
    levels: [
      { id: 'l1', name: { en: 'Path of Sums', kk: 'Қосындылар жолы' }, type: 'quest', minXp: 0 },
      { id: 'l2', name: { en: 'Subtraction Creek', kk: 'Азайту өзені' }, type: 'quest', minXp: 50 },
      { id: 'l3', name: { en: 'The Knowledge Tree', kk: 'Білім ағашы' }, type: 'quiz', minXp: 100 },
      { id: 'l4', name: { en: 'Logic Stones', kk: 'Логика тастары' }, type: 'quest', minXp: 150 },
      { id: 'l5', name: { en: 'Gate of Addition', kk: 'Қосу қақпасы' }, type: 'boss', minXp: 200 },
    ]
  },
  {
    id: 'world-2',
    name: { en: 'Fortress of Product', kk: 'Өнім Қамалы' },
    description: { en: 'Learn the secrets of multiplication and division within stone walls.', kk: 'Тас қабырғалардың ішінде көбейту мен бөлудің құпияларын біліңіз.' },
    requirement: { en: 'Level 10 reached', kk: '10-деңгейге жеттіңіз' },
    style: 'Stone Castle',
    color: '#334155',
    gradient: 'from-slate-100 to-slate-200',
    levels: [
      { id: 'l6', name: { en: 'Multiplication Hall', kk: 'Көбейту залы' }, type: 'quest', minXp: 300 },
      { id: 'l7', name: { en: 'Chamber of Division', kk: 'Бөлу палатасы' }, type: 'quest', minXp: 400 },
      { id: 'l8', name: { en: 'Armor of Logic', kk: 'Логика сауыты' }, type: 'boss', minXp: 600 },
    ]
  }
];
