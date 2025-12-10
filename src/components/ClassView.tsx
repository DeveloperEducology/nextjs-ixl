import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from './SEOHead';
import { SUBJECTS, GRADES } from '../constants';
import { Subject } from '../types';
import { BookOpen, GraduationCap, FlaskConical, Globe2 } from 'lucide-react';

export const ClassView: React.FC = () => {
  const [activeSubject, setActiveSubject] = useState<Subject>('Math');

  const getIconForSubject = (s: Subject) => {
    switch (s) {
      case 'Math': return <GraduationCap className="w-5 h-5" />;
      case 'Language Arts': return <BookOpen className="w-5 h-5" />;
      case 'Science': return <FlaskConical className="w-5 h-5" />;
      case 'Social Studies': return <Globe2 className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-ixl-bg font-sans">
      <SEOHead 
        title="SkillMaster | Comprehensive K-12 Curriculum" 
        description="Select a grade level to start practicing Math, Language Arts, Science, and more."
      />

      <header className="bg-ixl-green text-white p-4 shadow-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight">SkillMaster</span>
            <span className="text-sm font-medium opacity-90 hidden sm:block">Adaptive Learning</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-8">
        {/* Subject Tabs */}
        <div className="flex flex-wrap gap-2 md:gap-4 mb-8 justify-center">
          {SUBJECTS.map((sub) => (
            <button
              key={sub}
              onClick={() => setActiveSubject(sub)}
              className={`
                flex items-center gap-2 px-6 py-3 rounded-full text-lg font-bold transition-all
                ${activeSubject === sub ? 'bg-ixl-blue text-white shadow-lg scale-105' : 'bg-white text-gray-600 border border-gray-200'}
              `}
            >
              {getIconForSubject(sub)}
              {sub}
            </button>
          ))}
        </div>

        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-800 mb-3">{activeSubject}</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">Select a grade level to view the full curriculum.</p>
        </div>

        {/* GRADES GRID WITH LINKS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {GRADES.map((grade) => (
            <Link
              key={grade.id}
              to={`/${activeSubject}/${grade.id}`}
              className="group relative bg-white border-2 border-transparent hover:border-ixl-blue rounded-xl shadow-sm hover:shadow-xl transition-all duration-200 p-6 flex flex-col items-center justify-center gap-3 text-center overflow-hidden"
            >
              <div className="w-16 h-16 rounded-full bg-blue-50 text-ixl-blue flex items-center justify-center text-2xl font-bold group-hover:bg-ixl-blue group-hover:text-white transition-colors">
                {grade.id}
              </div>
              <span className="text-gray-800 font-semibold group-hover:text-ixl-blue">{grade.label}</span>
              <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-100 group-hover:bg-ixl-orange transition-colors" />
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
};