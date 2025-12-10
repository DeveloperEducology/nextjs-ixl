import React, { useState, useEffect } from 'react';
import { Question, SortingItem } from '../types';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import { BlankInputComponent } from './BlankInputComponent'; // Import the new file
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

// --- 1. SortableItem MUST be defined OUTSIDE the main component to prevent crashes ---
interface SortableItemProps {
  id: string;
  content: string;
  disabled: boolean;
}

const SortableItem = ({ id, content, disabled }: SortableItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        flex items-center gap-2 px-4 py-3 bg-white border border-[#ccc] rounded shadow-sm select-none touch-none
        min-w-[120px] justify-center transition-colors duration-200
        ${isDragging ? 'shadow-lg ring-2 ring-[#74bafc] opacity-90' : ''}
        ${disabled 
            ? 'cursor-default opacity-80 bg-gray-50' 
            : 'cursor-grab active:cursor-grabbing hover:border-[#74bafc] hover:shadow-md'
        }
      `}
    >
      <GripVertical className={`w-4 h-4 shrink-0 ${disabled ? 'text-gray-300' : 'text-gray-400'}`} />
      <span className="text-xl font-medium text-gray-800">{content}</span>
    </div>
  );
};

// --- 2. Main Component ---
interface QuestionRendererProps {
  question: Question;
  onAnswerSubmit: (answer: string) => void;
  isSubmitting: boolean;
  userPreviousAnswer: string | null;
}

export const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  onAnswerSubmit,
  isSubmitting,
  userPreviousAnswer
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [sortableItems, setSortableItems] = useState<SortingItem[]>([]);

  // Sensors for Drag and Drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    setSelectedOptionId('');
    setTextInput('');
    if (question.type === 'sorting' && question.items) {
      setSortableItems([...question.items]);
    }
  }, [question.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (question.type === 'multiple-choice') {
      const selected = question.options?.find(o => o.id === selectedOptionId);
      if (selected) onAnswerSubmit(selected.content);
    } else if (question.type === 'sorting') {
      const orderedIds = sortableItems.map(i => i.id);
      onAnswerSubmit(JSON.stringify(orderedIds));
    } else {
      if (textInput.trim()) onAnswerSubmit(textInput);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setSortableItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // Submit Button Component
  const SubmitButton = ({ disabled }: { disabled: boolean }) => (
    <button
      type="submit"
      disabled={disabled}
      className={`
        mt-8 px-8 py-2.5 rounded-[4px] text-[17px] font-bold shadow-[0_2px_0_0_#4a8a00] transition-all
        ${disabled
          ? 'bg-gray-300 text-white shadow-none cursor-not-allowed opacity-70'
          : 'bg-[#6aa828] hover:bg-[#5f9922] text-white active:translate-y-[2px] active:shadow-none'
        }
      `}
    >
      Submit
    </button>
  );

  // --- Render Multiple Choice ---
  if (question.type === 'multiple-choice' && question.options) {
    return (
      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex flex-wrap gap-4 mt-6">
          {question.options.map((option) => (
            <label
              key={option.id}
              className={`
                relative flex items-center justify-center px-6 py-3 min-w-[100px] rounded-[4px] cursor-pointer 
                border transition-all select-none text-xl font-normal text-center
                ${selectedOptionId === option.id
                    ? 'border-[#74bafc] bg-[#eef7ff] shadow-[0_0_0_1px_#74bafc] text-black z-10'
                    : 'border-[#cccccc] bg-white text-black hover:border-[#a0cdf9] hover:bg-[#f5faff]'
                }
                ${isSubmitting ? 'opacity-60 cursor-default pointer-events-none' : ''}
              `}
            >
              <input
                type="radio"
                name="options"
                value={option.id}
                checked={selectedOptionId === option.id}
                onChange={(e) => setSelectedOptionId(e.target.value)}
                disabled={isSubmitting}
                className="sr-only"
              />
              {option.content}
            </label>
          ))}
        </div>
        <SubmitButton disabled={!selectedOptionId || isSubmitting} />
      </form>
    );
  }

  // --- Render Sorting ---
  if (question.type === 'sorting') {
    return (
      <form onSubmit={handleSubmit} className="w-full mt-6">
         <p className="text-gray-500 text-sm mb-3 italic">
            {isSubmitting ? 'Answer submitted' : 'Drag the tiles horizontally to reorder'}
         </p>

         <DndContext 
            sensors={sensors} 
            collisionDetection={closestCenter} 
            onDragEnd={handleDragEnd}
         >
            <div className="flex flex-row flex-wrap gap-3 items-center">
                <SortableContext 
                    items={sortableItems} 
                    strategy={horizontalListSortingStrategy}
                >
                {sortableItems.map((item) => (
                    <SortableItem 
                        key={item.id} 
                        id={item.id} 
                        content={item.content}
                        disabled={isSubmitting} // Pass disabled state
                    />
                ))}
                </SortableContext>
            </div>
         </DndContext>
         
        <SubmitButton disabled={isSubmitting} />
      </form>
    );
  }

   if (question.type === 'input' || question.type === 'fill-in-the-blank') {
    console.log( question.type
    )
    return (
      <div className="w-full mt-6">
        <BlankInputComponent
          question={question}
          answer={textInput}
          onChangeAnswer={setTextInput}
          onSubmit={handleSubmit} // Re-use your existing submit handler
          disabled={isSubmitting}
        />
        
        {/* Reuse your existing Submit Button */}
        <div className="mt-8">
            <button
            onClick={handleSubmit} // Ensure this triggers the form submit
            disabled={!textInput.trim() || isSubmitting}
            className={`
                px-8 py-2.5 rounded-[4px] text-[17px] font-bold shadow-[0_2px_0_0_#4a8a00] transition-all
                ${(!textInput.trim() || isSubmitting)
                ? 'bg-gray-300 text-white shadow-none cursor-not-allowed opacity-70'
                : 'bg-[#6aa828] hover:bg-[#5f9922] text-white active:translate-y-[2px] active:shadow-none'
                }
            `}
            >
            Submit
            </button>
        </div>
      </div>
    );
  }
  // --- Render Text Input ---
  return (
    <form onSubmit={handleSubmit} className="w-full mt-6">
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          disabled={isSubmitting}
          placeholder={question.placeholder}
          className="border border-[#cccccc] rounded-[4px] p-2 text-xl w-48 text-center focus:border-[#74bafc] focus:ring-1 focus:ring-[#74bafc] outline-none shadow-inner disabled:bg-gray-100"
          autoFocus
        />
        {question.unit && <span className="text-xl font-medium text-gray-700">{question.unit}</span>}
      </div>
      <SubmitButton disabled={!textInput.trim() || isSubmitting} />
    </form>
  );
};




  // --- Render Fill-in-the-Blank (Input) ---
 

