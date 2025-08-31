import React, { useState, useEffect } from "react";
import QuizResult from "./QuizResult";
import ManualReviewPage from "./ManualReviewPage";
import CustomerReviewActions from "./CustomerReviewActions";
// REMOVED: No longer importing CustomerFinalDecision as per your last request

// The prop name `onStartQuiz` has been changed to `onRetakeQuiz` to match what CustomerAuth.jsx provides.
export default function CustomerDashboard({ user, onRetakeQuiz, onLogout }) {
  const [assessmentData, setAssessmentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [manualReviewView, setManualReviewView] = useState('overview');

  useEffect(() => {
    const fetchAssessment = async () => {
      if (!user?.id) return;
      try {
        setLoading(true);
        const response = await fetch(`https://aditi-backend-x0fe.onrender.com/api/customer/${user.id}/latest-assessment`);
        const data = await response.json();
        if (!response.ok && response.status !== 404) { // 404 is okay, means no assessment yet
          throw new Error(data.error || 'Failed to fetch assessment.');
        }
        setAssessmentData(data.assessment);
        setError(null);
      } catch (err) {
        setError(err.message);
        setAssessmentData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchAssessment();
    // This effect re-runs whenever the user object changes. After a quiz, the assessment
    // data on the server is updated, but the user object here is the same.
    // To force a refresh after the quiz, the parent component (`CustomerAuth`)
    // could briefly set user to null and then back, or pass a "refresh key".
    // For now, this will work correctly on page load.
  }, [user]);

  const canRetakeQuiz = () => {
    if (!assessmentData) return true;
    const lastAssessmentDate = new Date(assessmentData.createdAt);
    const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
    return (new Date().getTime() - lastAssessmentDate.getTime()) > thirtyDaysInMs;
  };

  const isQuizEnabled = canRetakeQuiz();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <p className="text-red-500">Error: {error}</p>
      </div>
    );
  }
  
  // Logic for CustomerFinalDecision page is removed as per previous request.

  // Handle manual review state
  if (assessmentData && assessmentData.status === "Manual Review") {
      if (manualReviewView === 'overview') {
        return <ManualReviewPage assessment={assessmentData} user={user} onNavigate={() => setManualReviewView('actions')} onLogout={onLogout} />;
      } else if (manualReviewView === 'actions') {
        return <CustomerReviewActions assessment={assessmentData} user={user} onBack={() => setManualReviewView('overview')} onLogout={onLogout} />;
      }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Welcome, {user.fname}!</h1>
          <button
            className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>

        {!assessmentData ? (
          <div className="text-center bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">Start Your Assessment</h2>
            <p className="text-gray-600 mb-6">You haven't completed an assessment yet. Please begin the quiz to get your ADITI credit score.</p>
            <button
              onClick={onRetakeQuiz}
              className="bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-6 rounded-lg font-semibold text-lg transition"
            >
              Begin Assessment
            </button>
          </div>
        ) : (
          <QuizResult
            scoreData={{
              score: assessmentData.score,
              breakdown: assessmentData.breakdown,
              answers: assessmentData.answers,
            }}
            // FIXED: Pass the assessment status to the QuizResult component
            status={assessmentData.status}
            language={assessmentData.language || 'en'}
            onRetakeQuiz={onRetakeQuiz}
            isQuizEnabled={isQuizEnabled}
          />
        )}
      </div>
    </div>
  );
}