// ================= SCORE CALCULATION =================
export function calculateFinalScore(data) {
  // --- Core Feature Calculation ---
  const on_time_bills = data.utility_on_time?.value || 0;
  const final_utility_score = Math.max(0, 10 - (12 - on_time_bills) * 1.5);

  const employment_val = data.employment_stability?.value || 0;
  const residence_val = data.residence_stability?.value || 0;
  const sim_age_months = data.sim_age_months?.value || 0;
  let sim_age_points = sim_age_months >= 24 ? 10 : sim_age_months >= 18 ? 6 : 2;

  let base_stability = employment_val * 4 + residence_val * 4 + (sim_age_points / 10) * 2;
  if (final_utility_score > 8) base_stability += 2;
  const stability_score = Math.min(10, base_stability);

  const avg_monthly_spend = data.avg_monthly_spend?.value || 0;
  let digital_spend_index =
    avg_monthly_spend >= 25000
      ? 95
      : avg_monthly_spend >= 10000
      ? 75
      : avg_monthly_spend >= 5000
      ? 50
      : 25;

  const normalized_utility = on_time_bills / 12;
  const subscription_val = data.subscription_payment_method?.value || 0;
  const recharge_consistency_score =
    normalized_utility * 0.7 + subscription_val * 0.3;

  // --- UPDATED PSYCHOMETRIC CALCULATION ---
  const core_psycho_ids = [
    "loan_goal_value",
    "debt_to_income_ratio",
  ];

  const psycho_vals = core_psycho_ids.map(id => data[id]?.value).filter(val => val !== undefined);

  for (const key in data) {
    if (key.startsWith("dynamic_question_")) {
      psycho_vals.push(data[key]?.value);
    }
  }

  const psychometric_score = psycho_vals.length > 0
    ? psycho_vals.reduce((a, b) => a + b, 0) / psycho_vals.length
    : 0;

  // --- ADJUSTED FINAL WEIGHTS FOR BETTER BALANCE ---
  const weights = {
    final_utility_score: 30, // Reduced from 40
    stability_score: 20,
    psychometric_score: 30, // Increased from 20
    digital_spend_index: 10,
    recharge_consistency_score: 10
  };

  // --- FINAL MODEL CALCULATION ---
  const probability_good =
    (final_utility_score / 10) * weights.final_utility_score +
    (stability_score / 10) * weights.stability_score +
    psychometric_score * weights.psychometric_score +
    (digital_spend_index / 100) * weights.digital_spend_index +
    recharge_consistency_score * weights.recharge_consistency_score;

  const finalScore = Math.floor(300 + 600 * (probability_good / 100));
  
  return Math.max(300, Math.min(finalScore, 900));
}


// ================= SCORE BREAKDOWN =================
export function buildBreakdown(data) {
  // --- Re-calculate all the core feature scores, accessing the nested `value` ---
  const on_time_bills = data.utility_on_time?.value || 0;
  const final_utility_score = Math.max(0, 10 - (12 - on_time_bills) * 1.5);

  const employment_val = data.employment_stability?.value || 0;
  const residence_val = data.residence_stability?.value || 0;
  const sim_age_months = data.sim_age_months?.value || 0;
  let sim_age_points = sim_age_months >= 24 ? 10 : sim_age_months >= 18 ? 6 : 2;
  let base_stability = employment_val * 4 + residence_val * 4 + (sim_age_points / 10) * 2;
  if (final_utility_score > 8) base_stability += 2;
  const stability_score = Math.min(10, base_stability);

  // --- UPDATED PSYCHOMETRIC CALCULATION (to match the main function) ---
  const core_psycho_ids = [
    "loan_goal_value",
    "debt_to_income_ratio",
  ];
  const psycho_vals = core_psycho_ids.map(id => data[id]?.value).filter(val => val !== undefined);
  for (const key in data) {
    if (key.startsWith("dynamic_question_")) {
      psycho_vals.push(data[key]?.value);
    }
  }
  const psychometric_score = psycho_vals.length > 0
    ? psycho_vals.reduce((a, b) => a + b, 0) / psycho_vals.length
    : 0;

  const avg_monthly_spend = data.avg_monthly_spend?.value || 0;
  const digital_spend_index =
    avg_monthly_spend >= 25000
      ? 95
      : avg_monthly_spend >= 10000
      ? 75
      : avg_monthly_spend >= 5000
      ? 50
      : 25;

  const normalized_utility = on_time_bills / 12;
  const subscription_val = data.subscription_payment_method?.value || 0;
  const recharge_consistency_score =
    normalized_utility * 0.7 + subscription_val * 0.3;

  // --- Return the percentages for the UI, now perfectly consistent ---
  return {
    utility: (final_utility_score / 10) * 100, // Represents "Payment Discipline"
    stability: (stability_score / 10) * 100, // Represents "Profile Stability"
    psycho: psychometric_score * 100, // Represents "Financial Habits"
    digital: digital_spend_index, // The digital spend score is already a percentage
    recharge: recharge_consistency_score * 100, // Represents "Digital Engagement"
  };
}