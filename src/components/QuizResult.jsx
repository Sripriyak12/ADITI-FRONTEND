// QuizResult.jsx (FINAL CORRECTED VERSION)
import React, { useState, useEffect } from 'react';
import ScoreGauge from './ScoreGauge';
import { Bot, BarChart2, ChevronDown, CheckCircle2, XCircle } from 'lucide-react';

const statusDisplay = {
  Approved: { text: "Approved", color: "text-green-600", Icon: CheckCircle2 },
  Rejected: { text: "Rejected", color: "text-red-600", Icon: XCircle },
  "Manual Review": { text: "Pending", color: "text-orange-500", Icon: null },
};

const BreakdownBar = ({ category, value, color }) => {
  const percentage = Math.round(value);
  const formatCategoryName = (name) => {
    const nameMap = {
      psycho: "Financial Habits (Psychometric)",
      digital: "Digital Spend Signal",
      utility: "Payment Discipline",
      recharge: "Subscription / Recharge Consistency",
      stability: "Profile Stability"
    };
    return nameMap[name] || name;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-1 text-sm font-medium text-gray-700">
        <span>{formatCategoryName(category)}</span>
        <span>{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div className={`${color} h-2.5 rounded-full`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  );
};

export default function QuizResult({ scoreData, status, language, onRetakeQuiz, isQuizEnabled }) {
  const [aiPlan, setAiPlan] = useState('');
  const [isPlanLoading, setIsPlanLoading] = useState(true);

  useEffect(() => {
    const fetchAiPlan = async () => {
      if (!scoreData) return;
      setIsPlanLoading(true);
      try {
        const prompt = `Based on this credit assessment data, generate a short, encouraging, and actionable financial improvement plan for the user in exactly 3 bullet points. Each bullet point must start with a '*'. The user's primary language is ${language === 'hi' ? 'Hindi' : language === 'te' ? 'Telugu' : 'English'}. Data: ${JSON.stringify(scoreData)}`;

        const requestBody = { message: prompt };

        const response = await fetch('https://aditi-backend-x0fe.onrender.com/api/summary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody),
        });

        if (!response.ok) {
          if (response.status === 429) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'API rate limit exceeded. Please try again in a few moments.');
          }
          throw new Error('Failed to fetch the AI plan from the server.');
        }

        const data = await response.json();
        const planText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Could not generate a plan at this time.";
        setAiPlan(planText);

      } catch (err) {
        console.error("AI Plan Fetch Error:", err);
        setAiPlan(err.message);
      } finally {
        setIsPlanLoading(false);
      }
    };
    if (scoreData) fetchAiPlan();
  }, [scoreData, language]);

  const score = scoreData?.score || 0;
  const breakdownColors = ["bg-green-500", "bg-blue-500", "bg-yellow-500", "bg-indigo-500", "bg-purple-500"];
  
  const displayStatus = statusDisplay[status] || { text: "...", color: "text-gray-500", Icon: null };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      
      {/* --- ROW 1 --- */}

      <div className="bg-white p-6 rounded-2xl shadow-lg border text-center">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Your A.D.I.T.I. Score</h2>
        <ScoreGauge score={score} />
        
        <div className="mt-4 text-center">
          <span className="text-lg font-semibold"></span>
          <span className={`inline-flex items-center space-x-2 text-lg font-bold ${displayStatus.color}`}>
            {displayStatus.Icon && <displayStatus.Icon className="w-6 h-6" />}
            <span>{displayStatus.text}</span>
          </span>
        </div>

        <button
          onClick={onRetakeQuiz}
          disabled={!isQuizEnabled}
          className="mt-4 w-full bg-gray-800 text-white py-3 px-6 rounded-lg font-semibold transition hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isQuizEnabled ? 'Update Score' : 'Available in 30 Days'}
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-lg border">
        <h3 className="font-bold text-xl text-gray-800 mb-4 flex items-center"><BarChart2 className="mr-2 text-gray-500" /> Score Breakdown</h3>
        <div className="space-y-4">
          {scoreData.breakdown && Object.entries(scoreData.breakdown).map(([category, value], index) => (
            <BreakdownBar key={category} category={category} value={value} color={breakdownColors[index % breakdownColors.length]} />
          ))}
        </div>
      </div>

      {/* --- ROW 2 --- */}

      <details className="bg-white rounded-2xl shadow-lg border group">
        <summary className="p-4 font-semibold text-lg cursor-pointer flex justify-between items-center list-none">
          Show my responses
          <ChevronDown className="w-5 h-5 transition-transform duration-300 group-open:rotate-180" />
        </summary>
        <div className="p-4 border-t h-80 overflow-y-auto">
          {scoreData.answers && Object.keys(scoreData.answers).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(scoreData.answers).map(([questionId, response]) => (
                <div key={questionId} className="p-3 bg-gray-50 rounded-lg border">
                  <p className="font-semibold text-gray-700 mb-1">{response.question}</p>
                  <p className="text-indigo-700">{response.answer}</p>
                </div>
              ))}
            </div>
          ) : <p>No responses available.</p>}
        </div>
      </details>
      
      <div className="bg-white p-6 rounded-2xl shadow-lg border h-96 overflow-y-auto">
        <h3 className="font-bold text-xl text-gray-800 mb-3 flex items-center"><Bot className="mr-2 text-gray-500" /> AI Action Plan</h3>
        {isPlanLoading ? (
          <p className="text-gray-600 animate-pulse">Generating your personalized plan...</p>
        ) : (
          aiPlan.includes("Error") || aiPlan.includes("exceeded") ? (
             <p className="text-red-600 font-medium">{aiPlan}</p>
          ) : (
            <ul className="space-y-2">
              {aiPlan.split('*').filter(item => item.trim() !== '').map((item, index) => (
                <li key={index} className="flex items-start">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-gray-700">{item.trim()}</span>
                </li>
              ))}
            </ul>
          )
        )}
      </div>
    </div>
  );
}