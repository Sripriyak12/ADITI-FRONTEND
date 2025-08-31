// CustomerAuth.jsx
import React, { useState } from "react";
import CustomerRegister from "./CustomerRegister";
import CustomerLogin from "./CustomerLogin";
import CustomerDashboard from "./CustomerDashboard";
import Quiz from "./Quiz";
// 🔹 Your updated score calculation functions
import { calculateFinalScore, buildBreakdown } from "../utils/score";

// CONFIRMED: `user`, `setUser`, `setRole`, and `onLogout` are correctly received as props from App.jsx.
export default function CustomerAuth({ user, setUser, setRole, onLogout }) {
  const [isRegister, setIsRegister] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registerError, setRegisterError] = useState(null);
  const [loginError, setLoginError] = useState(null);

  // 🔹 New states for language selection
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [language, setLanguage] = useState('en'); // default to English

  const handleRegister = async (formData) => {
    setRegisterError(null);
    setLoading(true);
    try {
      const response = await fetch('https://aditi-backend-x0fe.onrender.com/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to register.');
      }
      setUser(null);
      setIsRegister(false);
      setRegisterError(null);
      alert("Registration successful! Please log in.");
    } catch (err) {
      setRegisterError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (formData) => {
    setLoginError(null);
    setLoading(true);
    try {
      const response = await fetch('https://aditi-backend-x0fe.onrender.com/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Login failed.');
      }
      // CONFIRMED: `setUser` is a function passed from App.jsx and is used correctly here.
      setUser(data.customer);
      setLoginError(null);

      if (data.latestAssessment) {
        setIsQuizActive(false);
        setShowWelcome(false);
        setShowLanguageSelector(false); // Ensure this is false for existing users
      } else {
        // For new users, show the language selector first
        setShowLanguageSelector(true);
      }
    } catch (err) {
      setLoginError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuizComplete = async (answers) => {
    setLoading(true);
    try {
      // 🔹 The score.js functions are now updated to handle the new `answers` structure
      const finalScore = calculateFinalScore(answers);
      const breakdown = buildBreakdown(answers);

      const assessmentData = {
        customerId: user.id,
        score: Math.round(finalScore),
        answers: answers,
        breakdown: breakdown,
        language: language,
      };

      const response = await fetch('https://aditi-backend-x0fe.onrender.com/api/assessment/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(assessmentData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit assessment.');
      }

      setIsQuizActive(false);
      setShowWelcome(false);
      setShowLanguageSelector(false);

    } catch (err) {
      setLoginError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  // 🔹 New handler for when a user selects a language
  const handleLanguageSelect = (lang) => {
    setLanguage(lang);
    setShowLanguageSelector(false);
    setShowWelcome(true);
  };

  // 🔹 New UI component for language selection
  if (showLanguageSelector) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 px-4">
        <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-xl text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Select Your Language
          </h2>
          <p className="text-gray-600 mb-6">
            Please choose the language for your assessment.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => handleLanguageSelect('en')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition"
            >
              English
            </button>
            <button
              onClick={() => handleLanguageSelect('hi')}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition"
            >
              हिन्दी (Hindi)
            </button>
            <button
              onClick={() => handleLanguageSelect('te')}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition"
            >
              తెలుగు (Telugu)
            </button>
          </div>
        </div>
      </div>
    );
  }


  if (showWelcome) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 px-4">
        <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-xl text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Welcome {user?.fname} {user?.lname} 🎉
          </h2>
          <p className="text-gray-600 mb-6">
            We’re excited to have you here! Let’s begin your assessment to
            calculate your creditworthiness score.
          </p>
          <button
            onClick={() => {
              setShowWelcome(false);
              setIsQuizActive(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow-md transition"
          >
            Begin Assessment
          </button>
        </div>
      </div>
    );
  }

  if (user) {
    if (isQuizActive) {
      // CONFIRMED: The prop name `onQuizComplete` is correctly passed to the Quiz component.
      // This will prevent the "onQuizComplete is not a function" error.
      return <Quiz onQuizComplete={handleQuizComplete} language={language} />;
    } else {
      // The `onRetakeQuiz` prop is passed to CustomerDashboard.
      // This function allows the user to start the quiz again from the dashboard.
      return <CustomerDashboard user={user} onRetakeQuiz={() => setIsQuizActive(true)} onLogout={onLogout} />;
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-2xl">
        {isRegister ? (
          <CustomerRegister
            onBack={() => {
              setIsRegister(false);
              setRegisterError(null);
            }}
            onRegister={handleRegister}
            loading={loading}
            error={registerError}
          />
        ) : (
          <CustomerLogin
            onBack={() => setRole(null)}
            onLogin={handleLogin}
            loading={loading}
            error={loginError}
            onRegisterClick={() => setIsRegister(true)}
          />
        )}
      </div>
    </div>
  );
}