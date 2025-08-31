// utils/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";

// Make sure to set your API key in an environment variable
// e.g., create a `.env` file with: VITE_GEMINI_API_KEY=your_api_key_here
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Initialize Gemini
const genAI = new GoogleGenerativeAI(API_KEY);

// Function to analyze text (e.g. customer answers, risk explanation, etc.)
export async function analyzeWithGemini(prompt) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (err) {
    console.error("Gemini API error:", err);
    return "Sorry, I could not process your request at this time.";
  }
}
