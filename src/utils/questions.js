// src/utils/questions.js
export const questions = [
  // Core Score Components (6 Questions)
  {
    id: "utility_on_time",
    question: "Thinking about your last 12 monthly bills (like electricity, rent), how many were paid perfectly on time?",
    options: [
      { text: "All 12 bills", value: 12 },
      { text: "10 to 11 bills", value: 10 },
      { text: "8 to 9 bills", value: 8 },
      { text: "7 bills or less", value: 6 },
    ],
  },
  {
    id: "employment_stability",
    question: "How long have you been with your current employer or in your current business?",
    options: [
      { text: "More than 5 years", value: 1.0 },
      { text: "3 to 5 years", value: 0.8 },
      { text: "1 to 3 years", value: 0.6 },
      { text: "Less than 1 year", value: 0.2 },
    ],
  },
  {
    id: "residence_stability",
    question: "How long have you lived at your current address?",
    options: [
      { text: "More than 5 years", value: 1.0 },
      { text: "3 to 5 years", value: 0.8 },
      { text: "1 to 3 years", value: 0.6 },
      { text: "Less than 1 year", value: 0.2 },
    ],
  },
  {
    id: "sim_age_months",
    question: "How long have you been using your current primary mobile number?",
    options: [
      { text: "More than 2 years", value: 24 },
      { text: "1 to 2 years", value: 18 },
      { text: "Less than 1 year", value: 6 },
    ],
  },
  {
    id: "avg_monthly_spend",
    question: "On average, what is your typical monthly spending using digital methods like UPI or wallets?",
    options: [
      { text: "More than ₹25,000", value: 25000 },
      { text: "₹10,000 to ₹25,000", value: 17500 },
      { text: "₹5,000 to ₹10,000", value: 7500 },
      { text: "Less than ₹5,000", value: 2500 },
    ],
  },
  {
    id: "subscription_payment_method",
    question: "How do you typically manage payments for subscriptions (like OTT, mobile plans)?",
    options: [
      { text: "They are on auto-pay from my bank/card", value: 1.0 },
      { text: "I pay them manually, but always on time", value: 0.8 },
      { text: "I sometimes miss the due date by a few days", value: 0.3 },
      { text: "I do not use any subscription services", value: 0.5 },
    ],
  },
  // Critical Financial Habits (2 Questions)
  {
    id: "loan_goal_value",
    question: "What's your primary goal for seeking this loan?",
    options: [
      { text: "To start or expand a business", value: 1.0 },
      { text: "For education or a skill course", value: 0.8 },
      { text: "For a personal emergency", value: 0.4 },
      { text: "To buy a luxury item", value: 0.1 },
    ],
  },
  {
    id: "debt_to_income_ratio",
    question: "Roughly what percentage of your monthly income goes towards paying off existing loans/EMIs?",
    options: [
      { text: "0% - I am debt-free", value: 1.0 },
      { text: "1% to 20%", value: 0.8 },
      { text: "21% to 40%", value: 0.5 },
      { text: "More than 40%", value: 0.1 },
    ],
  },
];