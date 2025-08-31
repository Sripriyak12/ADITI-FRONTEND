import React, { useEffect, useState } from "react";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import ScoreGauge from "./ScoreGauge";
// 🔹 Removed: This is no longer needed.
// import { loadQuestions } from "../utils/questionLoader";

export default function AssessmentDetails({ assessment, onBack }) {
  const [summary, setSummary] = useState("Generating summary...");
  // 🔹 Removed: This state and its useEffect are no longer needed.
  // const [questions, setQuestions] = useState([]);
  
  // This useEffect is preserved as it correctly fetches the AI summary.
  useEffect(() => {
    async function fetchSummary() {
      if (!assessment) return;
      setSummary("Generating summary...");

      try {
        const prompt = `Summarize the following assessment details in 3-4 lines for quick understanding. Keep the tone professional and concise.\n\n${JSON.stringify(assessment, null, 2)}`;
        
        const response = await fetch('https://aditi-backend-x0fe.onrender.com/api/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: prompt }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `API Error: ${response.status}`);
        }

        const data = await response.json();
        const aiSummary = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No summary available.";
        setSummary(aiSummary);

      } catch (err) {
        setSummary(`⚠ Failed to fetch AI summary: ${err.message}`);
        console.error("AI Summary Fetch Error:", err);
      }
    }

    if (assessment) {
      fetchSummary();
    }
  }, [assessment]);

  // 🔹 Removed: The helper functions getQuestionText and getAnswerText are now obsolete.

  // 🔹 Status Badge Helper
  const renderStatusBadge = (status) => {
    switch (status) {
      case "Approved":
        return (
          <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
            <CheckCircle size={16} /> Approved
          </span>
        );
      case "Rejected":
        return (
          <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">
            <XCircle size={16} /> Rejected
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm font-medium">
            <Clock size={16} /> Pending
          </span>
        );
    }
  };

  return (
    <div className="p-6 animate-fadeIn">
      {/* 🔹 Back button */}
      <button
        onClick={onBack}
        className="text-blue-600 hover:underline mb-6 flex items-center gap-1"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        Assessment Details
      </h1>

      {/* 🔹 Top Section: Score + Status | AI Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Gauge + Status */}
        <div className="flex flex-col items-center justify-center bg-white p-6 rounded-2xl shadow-md border hover:shadow-lg transition">
          <ScoreGauge score={assessment?.score || 650} />
          <div className="mt-4">{renderStatusBadge(assessment?.status)}</div>
        </div>

        {/* Right: AI Summary */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-2xl shadow-md border hover:shadow-lg transition">
          <h2 className="text-lg font-semibold mb-3 text-indigo-700">
            🤖 AI-Generated Summary
          </h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {summary}
          </p>
        </div>
      </div>

      {/* 🔹 Answers Section */}
      <div className="mt-10 bg-white p-6 rounded-2xl shadow-md border">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">
          Assessment Answers
        </h2>
        {assessment?.answers && Object.keys(assessment.answers).length > 0 ? (
          <div className="space-y-4">
            {/* **-- The fix: Directly access the properties from the `response` object --** */}
            {Object.entries(assessment.answers).map(([questionId, response]) => (
              <div
                key={questionId}
                className="p-4 border rounded-lg hover:shadow-sm transition bg-gray-50"
              >
                <p className="font-medium text-gray-700 mb-1">{response.question}</p>
                <p className="text-gray-900">{response.answer}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-500 italic">
            📭 No answers provided
          </div>
        )}
      </div>
    </div>
  );
}