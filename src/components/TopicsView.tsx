import React, { useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getCurriculumForGrade, GRADES } from '../constants';
import { Subject } from '../types';
import { ChevronRight, ArrowLeft, Star } from 'lucide-react';
import { SEOHead } from './SEOHead';

export const TopicsView: React.FC = () => {
  const { subject, gradeId } = useParams<{ subject: Subject; gradeId: string }>();
  const navigate = useNavigate();

  // Basic validation
  const isValidSubject = subject && ['Math', 'Language Arts', 'Science', 'Social Studies'].includes(subject);
  if (!isValidSubject || !gradeId) {
     // In a real app, you might use useEffect for navigation to avoid render loops, 
     // but a simple return null works for now if handled upstream
     return <div className="p-8 text-center">Invalid Link</div>; 
  }

  const curriculum = useMemo(() => getCurriculumForGrade(gradeId, subject as Subject), [gradeId, subject]);
  const gradeLabel = GRADES.find(g => g.id === gradeId)?.label || gradeId;

  return (
    <div className="min-h-screen bg-ixl-bg font-sans">
      <SEOHead 
        title={`${subject} - ${gradeLabel} Curriculum | SkillMaster`}
        path={`/${subject}/${gradeId}`}
      />

      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/" className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex flex-col">
             <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{subject}</span>
             <span className="font-bold text-gray-800">{gradeLabel} Curriculum</span>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto p-4 md:p-8">
        <div className="space-y-8">
          {curriculum.map((category) => (
            <div key={category.name} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-6 py-3 border-b border-gray-100 flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-ixl-blue text-white flex items-center justify-center font-bold text-sm shadow-sm">
                   {category.name.charAt(0)}
                </div>
                <h2 className="font-bold text-gray-800 text-lg">{category.name.substring(3)}</h2>
              </div>
              
              <div className="divide-y divide-gray-100">
                {category.skills.map((skill) => (
                  <Link
                    key={skill.id}
                    to={`/${subject}/${gradeId}/${skill.id}`} // Links to Quiz
                    className="w-full text-left px-6 py-4 hover:bg-blue-50 transition-colors group flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-gray-400 w-12 group-hover:text-ixl-blue transition-colors">{skill.id}</span>
                      <span className="text-gray-700 font-medium group-hover:text-ixl-blue group-hover:underline decoration-2 underline-offset-2 transition-colors">{skill.name}</span>
                    </div>
                    <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-xs font-bold text-ixl-orange bg-orange-50 px-2 py-1 rounded border border-orange-100 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-ixl-orange" /> Start
                        </span>
                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-ixl-blue" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};