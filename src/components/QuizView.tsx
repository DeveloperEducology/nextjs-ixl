import React, { useState, useCallback, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { StatsPanel } from "./StatsPanel";
import { QuestionRenderer } from "./QuestionRenderer";
import { calculateSmartScore } from "../services/scoringService";
import { generateQuestion, QUESTION_GENERATORS } from "../services/questionService";
import { findSkillById, GRADES } from "../constants";
import { Subject, Question } from "../types";
import { SEOHead } from "./SEOHead";
import { Lightbulb, Pencil, Menu, Search, ChevronDown, Check } from "lucide-react";

export const QuizView: React.FC = () => {
  const { subject, gradeId, skillId } = useParams<{ subject: Subject; gradeId: string; skillId: string }>();
  const navigate = useNavigate();

  // --- DATA LOADING FROM URL ---
  const skill = findSkillById(skillId!, subject!, gradeId!);
  const gradeLabel = GRADES.find(g => g.id === gradeId)?.label || gradeId;

  const [sessionStart] = useState(Date.now());
  const [smartScore, setSmartScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);

  console.log(currentQuestion)

  // States
  const [feedbackStatus, setFeedbackStatus] = useState<"idle" | "correct" | "incorrect">("idle");
  const [lastUserAnswer, setLastUserAnswer] = useState<string>("");
  const [isExampleOpen, setIsExampleOpen] = useState(false);

  const solutionRef = useRef<HTMLDivElement>(null);

  // Handle Invalid URL
  if (!skill) {
      return (
          <div className="p-10 text-center">
              <h2 className="text-xl font-bold">Skill not found</h2>
              <button onClick={() => navigate('/')} className="text-blue-600 underline mt-4">Return Home</button>
          </div>
      );
  }

  // --- LOGIC ---
  useEffect(() => {
    loadNextQuestion();
  }, [skill.id]);

  const loadNextQuestion = () => {
    let difficulty = smartScore < 40 ? "easy" : smartScore >= 80 ? "hard" : "medium";
    try {
      if (QUESTION_GENERATORS[skill.id]) {
        setCurrentQuestion(generateQuestion(skill.id, difficulty));
      } else if (skill.questions?.length) {
        setCurrentQuestion(skill.questions[Math.floor(Math.random() * skill.questions.length)]);
      }
    } catch (e) { console.error(e); }
  };

  const handleAnswerSubmit = useCallback((answer: string) => {
      if (!currentQuestion) return;
      setLastUserAnswer(answer);

      let isCorrect = false;
      if (currentQuestion.type === "multiple-choice") {
        isCorrect = answer === currentQuestion.correctAnswer;
      } else if (currentQuestion.type === "sorting") {
        try {
          isCorrect = JSON.stringify(JSON.parse(answer)) === JSON.stringify(currentQuestion.correctOrder);
        } catch (e) { console.error("Sorting Parse Error", e); }
      } else {
        isCorrect = answer.trim().toLowerCase() === currentQuestion.correctAnswer?.toLowerCase();
      }

      if (isCorrect) {
        setFeedbackStatus("correct");
        setSmartScore((prev) => calculateSmartScore(prev, true, 0));
        setQuestionCount((prev) => prev + 1);
        setTimeout(() => {
          setFeedbackStatus("idle");
          setLastUserAnswer("");
          loadNextQuestion();
        }, 1500);
      } else {
        setFeedbackStatus("incorrect");
        setSmartScore((prev) => calculateSmartScore(prev, false, 0));
        setQuestionCount((prev) => prev + 1);
        setTimeout(() => {
          solutionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }, [currentQuestion, smartScore]);

  const handleNextAfterIncorrect = () => {
    setFeedbackStatus("idle");
    setLastUserAnswer("");
    loadNextQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  
  const handleBack = () => navigate(`/${subject}/${gradeId}`);

  // Helpers
  const getPromptText = (q: Question | null) => q && (typeof q.prompt === 'object' && 'text' in q.prompt ? q.prompt.text : String(q.prompt));
  const getExplanationText = (q: Question | null) => q && q.explanation ? (typeof q.explanation === 'object' && 'text' in q.explanation ? q.explanation.text : String(q.explanation)) : "Review the key concepts.";
  const getPromptImage = (q: Question | null) => q && typeof q.prompt === 'object' ? (q.prompt as any).image : null;

  // --- SUB-COMPONENTS ---
  const MobileHeader = () => (
    <div className="bg-[#69a716] h-[50px] flex items-center justify-between px-3 md:hidden shadow-md z-50 shrink-0">
      <div className="bg-white px-2 py-0.5 rounded-[2px]"><span className="text-[#005e9e] font-extrabold text-xl tracking-tighter">IXL</span></div>
      <div className="flex items-center gap-4 text-white"><Search className="w-5 h-5" /><button className="bg-[#4a8a00] px-3 py-1 rounded-[3px] text-xs font-bold shadow-sm border-b border-[#3e7500]">Join now</button><Menu className="w-6 h-6" /></div>
    </div>
  );

  const Breadcrumbs = () => (
    <div className="bg-[#f2f2f2] border-b border-[#dcdcdc] py-1.5 px-4 text-[13px] text-[#555] md:block shrink-0">
      <span className="cursor-pointer hover:underline hover:text-[#0077c8]" onClick={handleBack}>{gradeLabel}</span>
      <span className="mx-2 text-[#999]">&gt;</span>
      <span className="text-[#333] font-semibold">{skill.name}</span>
    </div>
  );

  const LearnWithExamplePane = () => (
    <div className="animate-in fade-in slide-in-from-top-4 duration-300 pb-8">
      <div className="bg-[#eef7ff] border border-[#0077c8] p-6 rounded-[4px] mb-6">
        <h3 className="text-[#0077c8] font-bold text-lg mb-2 flex items-center gap-2"><Lightbulb className="w-5 h-5" /> Example</h3>
        <p className="text-gray-800 mb-4 font-medium whitespace-pre-wrap">{getPromptText(currentQuestion)}</p>
        <div className="bg-white p-4 border border-gray-200 rounded"><span className="font-bold text-gray-600 text-sm uppercase">Key Idea:</span><p className="mt-1 text-gray-800">{getExplanationText(currentQuestion)}</p></div>
      </div>
      <div className="text-center"><button onClick={() => setIsExampleOpen(false)} className="text-[#0077c8] font-bold text-sm hover:underline flex items-center justify-center gap-1 mx-auto"><ChevronDown className="w-4 h-4 rotate-180" /> Back to practice</button></div>
    </div>
  );

  return (
    <div className="h-screen bg-gradient-to-b from-[#ddf1fa] to-[#d4eed6] font-sans flex flex-col overflow-hidden font-arial">
      <SEOHead title={`Practice: ${skill.name} | ${gradeLabel}`} path={`/${subject}/${gradeId}/${skillId}`} />
      <MobileHeader />
      <Breadcrumbs />

      <div className="md:hidden sticky top-0 z-40">
        <StatsPanel score={smartScore} questionCount={questionCount} sessionStartTime={sessionStart} />
      </div>

      <div className="flex-1 overflow-y-auto p-3 md:p-8 scroll-smooth">
        <div className="flex justify-center items-start gap-8 max-w-[1100px] mx-auto w-full">
          <main className="bg-white rounded-[10px] shadow-[0_2px_4px_rgba(0,0,0,0.1)] w-full max-w-[700px] min-h-[500px] flex flex-col relative pb-12 transition-all">
            {feedbackStatus === "correct" && (
              <div className="absolute top-0 left-0 right-0 bg-[#fff9c4] border-b-2 border-[#fff176] text-[#594c16] py-4 z-20 flex flex-col items-center justify-center animate-in slide-in-from-top-2 fade-in duration-300">
                <span className="text-2xl font-bold flex items-center gap-2"><Check className="w-6 h-6 text-[#594c16]" /> Excellent!</span>
              </div>
            )}

            {!isExampleOpen && feedbackStatus !== "incorrect" && (
              <div className="flex justify-center pt-2 relative">
                <button onClick={() => setIsExampleOpen(true)} className="flex items-center gap-2 text-[#0077c8] font-bold text-[13px] py-2 px-4 hover:bg-[#f5faff] rounded transition-colors mt-2">
                  <div className="bg-[#5eb2e4] p-1 rounded-full"><Lightbulb className="w-3 h-3 text-white" fill="currentColor" /></div> Learn with an example
                </button>
              </div>
            )}

            <div className="px-6 md:px-12 py-4">
              {isExampleOpen ? <LearnWithExamplePane /> : (
                <>
                  {currentQuestion ? (
                    <>
                      <h2 className="text-[22px] md:text-[24px] text-black font-normal leading-snug mb-4 whitespace-pre-wrap">{getPromptText(currentQuestion)}</h2>
                      {getPromptImage(currentQuestion) && <div className="flex justify-center my-6"><img src={getPromptImage(currentQuestion)} alt="Problem" className="max-h-60 rounded border border-gray-100 shadow-sm" /></div>}

                      {feedbackStatus === "incorrect" ? (
                        <div ref={solutionRef} className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500 border-t border-gray-100 pt-6">
                          <div className="bg-[#fff5f5] border-l-4 border-[#d32f2f] p-6 mb-8 rounded-r-[4px] shadow-sm">
                            <h3 className="text-2xl font-bold text-[#d32f2f] mb-4">Sorry, incorrect...</h3>
                            <div className="mb-4">
                              <p className="text-[#555] font-bold text-[11px] uppercase tracking-wide mb-1">The correct answer is:</p>
                              <p className="text-xl text-[#333] font-medium">{currentQuestion.correctAnswer || (currentQuestion.correctOrder ? "See correct order below" : "")}</p>
                            </div>
                          </div>
                          <div className="mb-8">
                            <h4 className="text-[#333] font-bold text-lg mb-3 flex items-center gap-2"><span className="bg-[#5eb2e4] text-white text-xs px-2 py-0.5 rounded uppercase">Explanation</span></h4>
                            <div className="text-[#333] text-[17px] leading-relaxed p-4 bg-[#f9f9f9] border border-[#e0e0e0] rounded-[4px]">{getExplanationText(currentQuestion)}</div>
                          </div>
                          <button onClick={handleNextAfterIncorrect} className="bg-[#69a716] text-white text-lg font-bold px-8 py-3 rounded-[4px] shadow-[0_2px_0_0_#4a8a00] hover:bg-[#5f9922] active:translate-y-[2px] active:shadow-none transition-all">Got it</button>
                        </div>
                      ) : (
                        <div className="mt-4">
                          <QuestionRenderer question={currentQuestion} onAnswerSubmit={handleAnswerSubmit} isSubmitting={feedbackStatus === "correct"} userPreviousAnswer={null} />
                        </div>
                      )}
                    </>
                  ) : <div className="p-12 text-center text-gray-400">Loading Question...</div>}
                </>
              )}
            </div>
            <div className="absolute bottom-4 right-4 text-[#5eb2e4] cursor-pointer hover:scale-110 transition-transform"><Pencil className="w-6 h-6 fill-current" /></div>
          </main>
          <div className="hidden md:block sticky top-8">
            <StatsPanel score={smartScore} questionCount={questionCount} sessionStartTime={sessionStart} />
          </div>
        </div>
      </div>
    </div>
  );
};