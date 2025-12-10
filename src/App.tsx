import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ClassView } from './components/ClassView';
import { TopicsView } from './components/TopicsView';
import { QuizView } from './components/QuizView';

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <Routes>
          {/* Home: Subject & Grade Selection */}
          <Route path="/" element={<ClassView />} />
          
          {/* Topics List: e.g., /Math/5 */}
          <Route path="/:subject/:gradeId" element={<TopicsView />} />
          
          {/* Quiz Interface: e.g., /Math/5/M.5.3 */}
          <Route path="/:subject/:gradeId/:skillId" element={<QuizView />} />

          {/* Fallback to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}