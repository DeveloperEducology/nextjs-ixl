import React from "react";

interface BlankInputProps {
  question: any;
  answer: string;
  onChangeAnswer: (val: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export const BlankInputComponent: React.FC<BlankInputProps> = ({
  question,
  answer,
  onChangeAnswer,
  onSubmit,
  disabled = false,
}) => {
  if (!question) return null;

  const promptText = typeof question.prompt === 'object' ? question.prompt.text : question.prompt;
  
  // FIX: Check question.content.template first!
  const template = question.content?.template || question.template || promptText || ""; 
  
  // Regex to find placeholders. 
  const parts = template.split(/(__+|\[\[.*?\]\])/g);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !disabled) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="mt-6 w-full">
      {/* Optional: Render the instruction prompt above the input area */}
      {promptText && promptText !== template && (
         <p className="text-gray-600 mb-4 font-medium">{promptText}</p>
      )}

      <div className="text-xl md:text-2xl leading-relaxed font-medium text-gray-800 flex flex-wrap items-center gap-2">
        {parts.map((part: string, idx: number) => {
          const isPlaceholder = part.match(/(__+|\[\[.*?\]\])/);

          if (isPlaceholder) {
            return (
              <input
                key={idx}
                type="text"
                value={answer}
                onChange={(e) => onChangeAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
                autoFocus
                className="border-b-2 border-gray-400 bg-gray-50 text-center px-2 py-1 mx-1 min-w-[80px] w-24 focus:border-ixl-blue focus:outline-none focus:bg-white transition-colors text-xl font-bold text-ixl-blue disabled:bg-transparent disabled:text-gray-800"
                aria-label="Fill in the blank"
              />
            );
          }

          return <span key={idx} className="whitespace-pre-wrap">{part}</span>;
        })}
      </div>
    </div>
  );
};