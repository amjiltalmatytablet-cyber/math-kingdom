import { Question } from '../data/worlds';
import { Language } from '../lib/i18n';

export function generateQuestion(worldId: string, difficulty: number, language: Language = 'en'): Question {
  const seed = Math.random();
  const isKk = language === 'kk';
  
  if (worldId === 'world-1') {
    if (seed < 0.6) {
      // Classic Addition/Subtraction
      const a = Math.floor(Math.random() * (10 * difficulty)) + 1;
      const b = Math.floor(Math.random() * (10 * difficulty)) + 1;
      const isAdd = Math.random() > 0.5;
      
      let text;
      if (isAdd) {
        text = isKk 
          ? `Батырдың ${a} алтын тиыны бар еді, ол тағы ${b} тиын тапты. Оның қазір неше тиыны бар?`
          : `A brave knight has ${a} gold coins and finds ${b} more. How many coins does he have now?`;
      } else {
        const bigger = Math.max(a, b);
        const smaller = Math.min(a, b);
        text = isKk
          ? `Дәу сіздің ${bigger} жебеңіздің ${smaller}-ін ұрлап кетті. Қорамсағыңызда неше жебе қалды?`
          : `An ogre stole ${smaller} of your ${bigger} arrows. How many arrows remain in your quiver?`;
      }
      
      const answer = isAdd ? a + b : Math.max(a, b) - Math.min(a, b);
      const options = generateOptions(answer);
      
      return {
        id: crypto.randomUUID(),
        text,
        options,
        answer: answer.toString(),
        type: 'classic',
        difficulty
      };
    } else if (seed < 0.85) {
      // Logic Sequence
      const start = Math.floor(Math.random() * 10);
      const step = Math.floor(Math.random() * 5) + 1;
      const seq = [start, start + step, start + (step * 2)];
      const answer = start + (step * 3);
      const text = isKk 
        ? `Сиқырлы тізбекті аяқтаңыз: ${seq.join(', ')}, ?`
        : `Complete the magic sequence: ${seq.join(', ')}, ?`;
      const options = generateOptions(answer);
      
      return {
        id: crypto.randomUUID(),
        text,
        options,
        answer: answer.toString(),
        type: 'logic',
        difficulty
      };
    } else {
      // Geometry (Simple for World 1)
      const side = Math.floor(Math.random() * 10) + 2;
      const text = isKk
        ? `Қабырғасы ${side} болатын сиқырлы шаршының ауданын табыңыз.`
        : `Find the area of a magic square with a side of ${side}.`;
      const answer = side * side;
      const options = generateOptions(answer);
      
      return {
        id: crypto.randomUUID(),
        text,
        options,
        answer: answer.toString(),
        type: 'geometry',
        difficulty
      };
    }
  }

  if (worldId === 'world-2') {
    if (seed < 0.7) {
      // Multiplication / Division
      const a = Math.floor(Math.random() * (5 * difficulty)) + 2;
      const b = Math.floor(Math.random() * (5 * difficulty)) + 2;
      const isMult = Math.random() > 0.3; // More multiplication than division for basics
      
      let text, answer;
      if (isMult) {
        text = isKk
          ? `Қамалда әрқайсысында ${b} садақшыдан тұратын ${a} жасақ жаттығуда. Садақшылардың жалпы саны қанша?`
          : `In the Fortress, ${a} squads of ${b} archers are training. What is their total strength?`;
        answer = a * b;
      } else {
        const prod = a * b;
        text = isKk
          ? `${prod} сиқырлы сусынды ${a} сиқыршыға тең бөліп беріңіз. Әрқайсысы нешеуден алады?`
          : `Divide ${prod} magical portions equally among ${a} wizards. How many does each receive?`;
        answer = b;
      }
      
      const options = generateOptions(answer);
      return {
        id: crypto.randomUUID(),
        text,
        options,
        answer: answer.toString(),
        type: 'classic',
        difficulty
      };
    } else {
      // Logic / Math riddles for world 2
      const a = Math.floor(Math.random() * 20) + 10;
      const text = isKk
        ? `Тас бөлмеде ${a} баспалдақ бар. Егер сіз әр айналымда 2 баспалдақ жоғары шығып, 1 баспалдақ төмен сырғысаңыз, төбесіне жету үшін неше айналым қажет?`
        : `A stone chamber has ${a} steps. If you climb 2 steps and fall back 1 each turn, how many turns to reach the top?`;
      const answer = (a - 1); 
      const options = generateOptions(answer);
      
      return {
        id: crypto.randomUUID(),
        text,
        options,
        answer: answer.toString(),
        type: 'logic',
        difficulty
      };
    }
  }

  // Fallback
  return {
    id: crypto.randomUUID(),
    text: isKk ? '2 + 2 нешеге тең?' : 'What is 2 + 2?',
    options: ['2', '3', '4', '5'],
    answer: '4',
    type: 'classic',
    difficulty: 1
  };
}

function generateOptions(correctAnswer: number): string[] {
  const options = new Set<string>();
  options.add(correctAnswer.toString());
  
  while (options.size < 4) {
    const offset = Math.floor(Math.random() * 10) - 5;
    const variant = correctAnswer + offset;
    if (variant >= 0 && variant !== correctAnswer) options.add(variant.toString());
  }
  
  return Array.from(options).sort((a, b) => parseInt(a) - parseInt(b));
}

export function generateQuestionSet(levelId: string, worldId: string, count: number = 5, language: Language = 'en'): Question[] {
  const questions: Question[] = [];
  const difficulty = levelId.startsWith('l') ? parseInt(levelId.substring(1)) * 0.5 + 1 : 1;
  
  for (let i = 0; i < count; i++) {
    questions.push(generateQuestion(worldId, difficulty, language));
  }
  return questions;
}
