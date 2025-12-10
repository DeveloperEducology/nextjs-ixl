import { SeededRandom } from '../../../utils/SeededRandom';
import { Question } from '../../../types';

export function generateMissingAddendQuestion(
  grade: number,
  difficulty: string = "medium",
  seed: number | null = null
): Question {
  const random = seed ? new SeededRandom(seed) : new SeededRandom(Date.now());

  // 1. Determine Range based on Difficulty
  let min = 1;
  let max = 10; // Default Easy (Sums to 10)

  if (difficulty === "medium") max = 20;    // Sums to 20
  if (difficulty === "hard") max = 100;     // Sums to 100

  // 2. Generate Numbers (Part + Part = Whole)
  const total = random.int(min + 1, max); 
  const partA = random.int(1, total - 1);
  const partB = total - partA;

  // 3. Determine which part is missing (left or right addend)
  // 0 = missing first ( [ ] + 4 = 5 )
  // 1 = missing second ( 1 + [ ] = 5 )
  const missingIndex = random.random() < 0.5 ? 0 : 1;
  const missingValue = missingIndex === 0 ? partA : partB;
  const blankId = "blank_1";

  // 4. Build Template String
  // We use the [[blank_id]] syntax for your BlankInputComponent
  let template = "";
  if (missingIndex === 0) {
    template = `[[${blankId}]] + ${partB} = ${total}`;
  } else {
    template = `${partA} + [[${blankId}]] = ${total}`;
  }

  return {
    id: `ADD_MISSING_${grade}_${Date.now()}`,
    skillId: "ADDITION_MISSING_ADDEND",
    type: "input", // This tells the renderer to use BlankInputComponent
    
    prompt: {
      text: "Fill in the missing number."
    },

    content: {
      template: template, // e.g., "1 + [[blank_1]] = 5"
      blanks: [
        {
          id: blankId,
          correctAnswer: String(missingValue)
        }
      ]
    },

    correctAnswer: String(missingValue),

    explanation: {
      text: `To find the missing number, subtract the part you know from the total.\n${total} - ${missingIndex === 0 ? partB : partA} = ${missingValue}.\nSo, the missing number is ${missingValue}.`
    },

    metadata: {
      gradeLevel: `Grade ${grade}`,
      difficulty,
      timeEstimate: 30
    }
  };
}