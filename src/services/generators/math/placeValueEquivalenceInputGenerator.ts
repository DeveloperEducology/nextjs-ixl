import { SeededRandom } from '../../../utils/SeededRandom';
import { Question } from '../../../types';

// ======================================================
// MAIN GENERATOR (input / fill-in-the-blank)
// ======================================================

export function generatePlaceValueEquivalenceInputQuestion(
  grade = 3,
  difficulty = "medium",
  seed: number | null = null
): Question {
  const random = seed ? new SeededRandom(seed) : new SeededRandom(Date.now());
  const pattern = generateEquivalencePattern(random, grade, difficulty);

  return buildInputQuestionObject({
    ...pattern,
    grade,
    difficulty
  });
}

// ======================================================
// PATTERN LOGIC
// ======================================================

const UNIT_VALUES: Record<string, number> = {
  ones: 1,
  tens: 10,
  hundreds: 100,
  thousands: 1000
};

const ALL_UNIT_PAIRS = [
  { left: "thousands", right: "hundreds" }, // 1 thousand = 10 hundreds
  { left: "thousands", right: "tens" },     // 1 thousand = 100 tens
  { left: "thousands", right: "ones" },     // 1 thousand = 1000 ones
  { left: "hundreds", right: "tens" },      // 1 hundred = 10 tens
  { left: "hundreds", right: "ones" },      // 1 hundred = 100 ones
  { left: "tens", right: "ones" }           // 1 ten = 10 ones
];

function getUnitPairsForGrade(grade: number) {
  if (grade <= 1) {
    return ALL_UNIT_PAIRS.filter((p) => p.left === "tens");
  }
  if (grade === 2) {
    return ALL_UNIT_PAIRS.filter(
      (p) =>
        (p.left === "tens" && p.right === "ones") ||
        (p.left === "hundreds" && p.right === "tens")
    );
  }
  if (grade === 3) {
    return ALL_UNIT_PAIRS.filter(
      (p) =>
        p.left === "tens" ||
        (p.left === "hundreds" && (p.right === "tens" || p.right === "ones"))
    );
  }
  if (grade === 4) {
    return ALL_UNIT_PAIRS.filter(
      (p) =>
        p.left === "tens" ||
        p.left === "hundreds" ||
        (p.left === "thousands" && (p.right === "hundreds" || p.right === "tens"))
    );
  }
  // grade 5: all
  return ALL_UNIT_PAIRS;
}

function getCoeffRange(difficulty: string) {
  if (difficulty === "easy") return { min: 1, max: 9 };
  if (difficulty === "hard") return { min: 5, max: 20 };
  return { min: 2, max: 12 };
}

// Builds raw pattern (who is blank, left or right, and the numbers)
function generateEquivalencePattern(random: SeededRandom, grade: number, difficulty: string) {
  const unitPairs = getUnitPairsForGrade(grade);
  const pair = unitPairs[random.int(0, unitPairs.length - 1)];
  const { left, right } = pair;

  const leftValue = UNIT_VALUES[left];
  const rightValue = UNIT_VALUES[right];

  const { min, max } = getCoeffRange(difficulty);
  const coeffLeft = random.int(min, max); // e.g. 8 thousands
  const coeffRight = coeffLeft * (leftValue / rightValue); // e.g. 8000 ones / 10 = 800 tens

  const missingSide = random.random() < 0.5 ? "left" : "right";

  if (missingSide === "left") {
    // [ ] hundreds = 900 ones
    return {
      missingSide: "left",
      leftUnit: left,
      rightUnit: right,
      knownRightCoeff: coeffRight,
      correctLeftCoeff: coeffLeft
    };
  } else {
    // 8 hundreds = [ ] ones  OR  3 thousands = [ ] tens
    return {
      missingSide: "right",
      leftUnit: left,
      rightUnit: right,
      knownLeftCoeff: coeffLeft,
      correctRightCoeff: coeffRight
    };
  }
}

// ======================================================
// BUILD INPUT QUESTION OBJECT
// ======================================================

function buildInputQuestionObject({
  missingSide,
  leftUnit,
  rightUnit,
  knownLeftCoeff,
  knownRightCoeff,
  correctLeftCoeff,
  correctRightCoeff,
  grade,
  difficulty
}: any): Question {
  let template;
  let correctAnswer;

  if (missingSide === "left") {
    // [ ] hundreds = 900 ones
    correctAnswer = correctLeftCoeff;
    template = `[[blank_1]] ${leftUnit} = ${knownRightCoeff} ${rightUnit}`;
  } else {
    // 8 hundreds = [ ] ones
    correctAnswer = correctRightCoeff;
    template = `${knownLeftCoeff} ${leftUnit} = [[blank_1]] ${rightUnit}`;
  }

  const topicId = `g${grade}-npv-place-equivalence-input`;

  return {
    id: `NPV_EQ_INPUT_${topicId}_${Date.now()}`,
    skillId: "PLACE_VALUE_EQUIVALENCE", // or topicId
    type: "input", // Matches logic in QuestionRenderer (type === 'input')
    
    // Standard Question Interface Props
    prompt: {
      text: "Fill in the missing number to make the statement true."
    },
    
    // Specific Content for BlankInputComponent
    content: {
      template, // "[[blank_1]] hundreds = 900 ones"
      blanks: [
        {
          id: "blank_1",
          correctAnswer: String(correctAnswer)
        }
      ]
    },

    correctAnswer: String(correctAnswer),

    explanation: {
      text: `Use place value reasoning:\n1 ${leftUnit} is equal to ${UNIT_VALUES[leftUnit] / UNIT_VALUES[rightUnit]} ${rightUnit}.\nTherefore, ${missingSide === 'left' ? knownRightCoeff : knownLeftCoeff} ${missingSide === 'left' ? rightUnit : leftUnit} is equal to ${correctAnswer} ${missingSide === 'left' ? leftUnit : rightUnit}.`
    },

    // Optional metadata
    metadata: {
      gradeLevel: `Grade ${grade}`,
      difficulty,
      timeEstimate: difficulty === 'hard' ? 60 : 45
    }
  };
}