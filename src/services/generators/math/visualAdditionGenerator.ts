import { SeededRandom } from '../../../utils/SeededRandom';
import { Question } from '../../../types';

const EMOJIS = ['🍎', '🍌', '🍇', '🐶', '🐱', '🦁', '🚗', '🚀', '⭐', '🎈', '⚽', '🏀'];

export function generateVisualAdditionQuestion(
  grade: number,
  difficulty: string = "medium",
  seed: number | null = null
): Question {
  const random = seed ? new SeededRandom(seed) : new SeededRandom(Date.now());

  // 1. Pick a random emoji for this question
  const emoji = EMOJIS[random.int(0, EMOJIS.length - 1)];

  // 2. Generate numbers based on difficulty
  // Easy: Sum up to 5
  // Medium: Sum up to 10
  let max = 5;
  if (difficulty === "medium") max = 10;
  if (difficulty === "hard") max = 20;

  const total = random.int(2, max);
  const a = random.int(1, total - 1);
  const b = total - a;

  // 3. Helper to create visual string "🍎🍎 + 🍎🍎🍎"
  const makeVisual = (numA: number, numB: number) => {
    return `${emoji.repeat(numA)} + ${emoji.repeat(numB)}`;
  };

  const correctAnswerContent = makeVisual(a, b);

  // 4. Generate Distractors (Wrong options)
  const options = [];
  // Add Correct Option
  options.push({ id: "A", content: correctAnswerContent, isCorrect: true });

  // Create 3 unique wrong answers
  while (options.length < 4) {
    // Strategy: Change the numbers slightly
    const wrongA = Math.max(1, a + random.int(-2, 2));
    const wrongB = Math.max(1, b + random.int(-2, 2));
    
    // Ensure the total is visibly different or the parts are clearly different
    if (wrongA === a && wrongB === b) continue; // Skip if identical to correct
    if (wrongA <= 0 || wrongB <= 0) continue; 

    const wrongContent = makeVisual(wrongA, wrongB);
    
    // Check if this option already exists
    if (!options.find(o => o.content === wrongContent)) {
      options.push({ 
        id: String.fromCharCode(65 + options.length), 
        content: wrongContent, 
        isCorrect: false 
      });
    }
  }

  // Shuffle options
  const shuffledOptions = options.sort(() => random.random() - 0.5);

  return {
    id: `VISUAL_ADD_${Date.now()}`,
    skillId: "g1-visual-addition",
    type: "multiple-choice", // Re-uses your existing MCQ renderer!
    
    prompt: {
      text: `Which picture shows \n\n ${a} + ${b} = ${total}?`
    },

    options: shuffledOptions,

    correctAnswer: correctAnswerContent,

    explanation: {
      text: `We are looking for the group that has ${a} ${emoji} and ${b} ${emoji}.\n\nCount the emojis:\n${correctAnswerContent} is ${a} plus ${b}.`
    },

    metadata: {
      gradeLevel: `Grade ${grade}`,
      difficulty,
      timeEstimate: 15
    }
  };
}