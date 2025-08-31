// src/utils/questionLoader.js
export const loadQuestions = async (lang = 'en') => {
  switch (lang) {
    case 'hi':
      // Dynamically import the Hindi questions
      const { questions: questionsHin } = await import('./questionshin.js');
      return questionsHin;
    case 'te':
      // Dynamically import the Telugu questions
      const { questions: questionsTel } = await import('./questionstel.js');
      return questionsTel;
    case 'en':
    default:
      // Dynamically import the English questions
      const { questions: questionsEng } = await import('./questions.js');
      return questionsEng;
  }
};