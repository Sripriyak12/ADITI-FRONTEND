import React from "react";
import ScoreGauge from "./ScoreGauge";
// 🔹 Removed the import for the obsolete helper questions file
// import { questions } from "../utils/questions";
import { Clock } from 'lucide-react'; // 🔹 1. Import the Clock icon

// 🔹 Removed the old helper functions as the data is now directly in the assessment object
// const getQuestionText = (id) => {
//   const question = questions.find((q) => q.id === id);
//   return question ? question.question : id;
// };

// const getAnswerText = (questionId, value) => {
//   const question = questions.find((q) => q.id === questionId);
//   if (question && question.options) {
//     const option = question.options.find((o) => o.value === value);
//     if (option) {
//       return option.text;
//     }
//   }
//   return value;
// };

export default function ManualReviewPage({ assessment, onNavigate, onLogout }) {
  return (
    <div className="p-10 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800">Your Application Details</h2>
          <div className="flex space-x-4">
            <button
              onClick={onLogout}
              className="px-6 py-3 bg-red-500 text-white rounded-xl font-semibold shadow-md hover:bg-red-600 transition"
            >
              Logout
            </button>
            <button
              onClick={onNavigate}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold shadow-md hover:bg-blue-700 transition"
            >
              Continue to Review
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Left: Score Meter */}
          <div className="bg-white p-12 rounded-3xl shadow-xl border border-gray-200 flex flex-col items-center justify-center min-h-[400px]">
            <h3 className="text-xl font-bold text-gray-700 mb-8">Your A.D.I.T.I. Score</h3>
            <ScoreGauge score={assessment.score} />
            
            {/* 🔹 2. Replaced the score text with the Pending status and icon */}
            <div className="mt-8 flex items-center justify-center space-x-2 text-xl font-semibold text-orange-500">
              <Clock className="w-6 h-6" />
              <span>Pending</span>
            </div>
          </div>

          {/* Right: Questions and Answers */}
          <div className="bg-white p-12 rounded-3xl shadow-xl border border-gray-200 min-h-[400px]">
            <h3 className="text-xl font-bold text-gray-700 mb-8">Your Answers</h3>
            <div className="space-y-6 max-h-[400px] overflow-y-auto pr-4">
              {/* 🔹 The Fix: Directly access the 'question' and 'answer' properties */}
              {assessment.answers ? (
                Object.entries(assessment.answers).map(([questionId, response]) => (
                  <div key={questionId} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="font-semibold text-gray-800 mb-1">{response.question}</p>
                    <p className="text-gray-600 font-medium">{response.answer}</p>
                  </div>
                ))
              ) : (
                <div className="text-4 p-4">No answers provided.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}