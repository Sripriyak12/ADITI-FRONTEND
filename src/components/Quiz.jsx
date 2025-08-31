// Quiz.jsx (UPDATED with UTF-8 encoding)
import React, { useState, useEffect } from 'react';
import { loadQuestions } from '../utils/questionLoader';
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function Quiz({ onQuizComplete, language }) {
  const [allQuestions, setAllQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    const fetchAndSetQuestions = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const coreQuestions = await loadQuestions(language);
        let dynamicQuestions = [];

        const response = await fetch('https://aditi-backend-x0fe.onrender.com/api/generate-questions', {
          method: 'POST',
          headers: { 
            // ⭐ Added charset=utf-8 to ensure proper encoding
            'Content-Type': 'application/json; charset=utf-8', 
          },
          body: JSON.stringify({
            coreQuestionIds: coreQuestions.map(q => q.id),
            language: language,
          })
        });

        if (!response.ok) {
          throw new Error('Failed to fetch dynamic questions from the server.');
        }

        dynamicQuestions = await response.json();

        if (!Array.isArray(dynamicQuestions) || dynamicQuestions.length === 0) {
          throw new Error('API did not return a valid array of questions.');
        }

        const combined = [...coreQuestions, ...dynamicQuestions];
        const shuffled = combined.sort(() => Math.random() - 0.5);
        setAllQuestions(shuffled);

      } catch (err) {
        console.error("Quiz Initialization Error:", err);
        setError("Could not load the assessment. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAndSetQuestions();
  }, [language]);

  const handleSelect = (questionId, questionText, optionText, value) => {
    const newAnswers = {
      ...answers,
      [questionId]: {
        question: questionText,
        answer: optionText,
        value: value
      }
    };
    setAnswers(newAnswers);

    if (currentIndex < allQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onQuizComplete(newAnswers);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  if (isLoading) {
    return <div className="text-center p-8 font-semibold text-gray-700">Loading your personalized assessment...</div>;
  }
  
  if (error) {
    return <div className="text-center p-8 font-semibold text-red-600">{error}</div>;
  }
  
  if (allQuestions.length === 0) {
    return <div className="text-center p-8 font-semibold text-gray-700">No questions available.</div>;
  }

  const progress = ((currentIndex + 1) / allQuestions.length) * 100;
  const q = allQuestions[currentIndex];

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-2xl shadow-xl bg-white p-6">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="w-full bg-gray-200 h-2 rounded-lg overflow-hidden">
            <div
              className="bg-indigo-600 h-2 transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="text-gray-600 text-sm mt-2 text-center font-medium">
            Question {currentIndex + 1} of {allQuestions.length}
          </p>
        </div>

        {/* Question + Options with smooth transition */}
        <AnimatePresence mode="wait">
          <motion.div
            key={q.id}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="text-xl font-semibold mb-6 text-center min-h-[4rem]">
              {q.question}
            </h2>

            <div className="space-y-3">
              {q.options.map((option, idx) => {
                const isSelected = answers[q.id]?.value === option.value;
                return (
                  <button
                    key={`${q.id}-${idx}`}
                    onClick={() => handleSelect(q.id, q.question, option.text, option.value)}
                    className={`w-full p-4 rounded-xl border-2 transition-all duration-300 text-lg font-medium 
                      ${
                        isSelected
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                          : "bg-white text-gray-800 border-gray-300 hover:border-indigo-400 hover:bg-indigo-50"
                      }`}
                  >
                    {option.text}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Back button */}
        {currentIndex > 0 && (
          <button
            onClick={handleBack}
            className="mt-6 flex items-center text-indigo-600 hover:text-indigo-800 font-medium"
          >
            <ArrowLeft className="w-5 h-5 mr-1" /> Back
          </button>
        )}
      </div>
    </div>
  );
}