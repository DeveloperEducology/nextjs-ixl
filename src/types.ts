
// 1. The Question Type Enum
export type QuestionType = 'multiple-choice' | 'text-input' | 'sorting';

// 2. Options for Multiple Choice
export interface QuestionOption {
  id: string;
  content: string;
  isCorrect: boolean;
}

// 3. Items for Sorting
export interface SortingItem {
  id: string;
  content: string;
}

// 4. The Unified Question Interface
export interface Question {
  id: string;
  skillId: string;
  type: QuestionType;
  difficultyLevel?: string;
  prompt: {
    text: string;
    image?: string;
    audio?: string;
  };
  // Flexible explanation structure
  explanation: {
    text?: string;
    steps?: string[];
    image?: string;
  };
  // Specific fields
  options?: QuestionOption[]; // For MC
  correctAnswer?: string; // For display/logic
  acceptableAnswers?: string[]; // For Text Input
  unit?: string; // For Text Input
  placeholder?: string; // For Text Input
  
  // For Sorting
  items?: SortingItem[]; // The items to be sorted (initially shuffled)
  correctOrder?: string[]; // Array of Item IDs in the correct order
}

export interface SkillData {
  id: string;
  name: string;
  description: string;
  // If questions are hardcoded:
  questions?: Question[];
  // If dynamic, we rely on the ID mapping to a generator
}

export interface CategoryData {
  name: string;
  skills: SkillData[];
}

export interface GradeData {
  id: string;
  label: string;
  categories: CategoryData[];
}

export interface LessonData {
  subject: string;
  grade: string;
  category: string;
  skill: SkillData;
}

export type Subject = 'Math' | 'Language Arts' | 'Science' | 'Social Studies';
