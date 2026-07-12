export function analyzeSkinScan() {
  return {
    disease_name: "Eczema",
    confidence_score: "91%",
    severity: "Moderate",
    recommendation: "Schedule dermatologist review and monitor symptoms."
  };
}

export function predictDisease(module = "General Symptoms Checker") {
  return {
    module,
    prediction: "Low Risk Pattern",
    confidence: "88%",
    explanation: "Demo model matched low-risk clinical features.",
    recommendation: "Confirm with a licensed clinician."
  };
}

export function generateFitnessPlan(goal = "Fitness Improvement") {
  return {
    goal,
    workout_plan: "4 strength sessions, 2 cardio sessions, 1 recovery day.",
    diet_plan: "High protein, high fiber meals with consistent hydration.",
    daily_targets: { steps: 9000, sleep: 7.5, water: 2.8 }
  };
}
