export interface AssessmentAnswers {
  personality: Record<string, number>;
  aptitude: Record<string, number>;
  careerInterest: Record<string, number>;
  workStyle: Record<string, number>;
  skills: Record<string, number>;
}

export interface Scores {
  personalityScore: number;
  aptitudeScore: number;
  interestScore: number;
  workStyleScore: number;
  skillScore: number;
  overallScore: number;
}

function averageScore(answers: Record<string, number>, maxPerQuestion: number): number {
  const values = Object.values(answers);
  if (values.length === 0) return 0;
  const sum = values.reduce((a, b) => a + b, 0);
  const avg = sum / values.length;
  return Math.round((avg / maxPerQuestion) * 100 * 10) / 10;
}

function aptitudeScore(answers: Record<string, number>): number {
  const values = Object.values(answers);
  if (values.length === 0) return 0;
  const correct = values.filter((v) => v === 1).length;
  return Math.round((correct / values.length) * 100 * 10) / 10;
}

export function calculateScores(answers: AssessmentAnswers): Scores {
  const personalityScore = averageScore(answers.personality, 5);
  const aptScore = aptitudeScore(answers.aptitude);
  const interestScore = averageScore(answers.careerInterest, 5);
  const workStyleScore = averageScore(answers.workStyle, 5);
  const skillScore = averageScore(answers.skills, 5);

  const overallScore = Math.round(
    (personalityScore * 0.25 +
      aptScore * 0.25 +
      interestScore * 0.15 +
      workStyleScore * 0.15 +
      skillScore * 0.20) *
      10
  ) / 10;

  return {
    personalityScore,
    aptitudeScore: aptScore,
    interestScore,
    workStyleScore,
    skillScore,
    overallScore,
  };
}

export interface PersonalityTraits {
  leadership: number;
  confidence: number;
  communication: number;
  discipline: number;
  teamwork: number;
  emotionalStability: number;
  adaptability: number;
  decisionMaking: number;
  responsibility: number;
  riskTolerance: number;
}

export function extractPersonalityTraits(personality: Record<string, number>): PersonalityTraits {
  const groups: Record<keyof PersonalityTraits, string[]> = {
    leadership: ["p_1", "p_2", "p_3", "p_4", "p_5"],
    confidence: ["p_6", "p_7", "p_8", "p_9", "p_10"],
    communication: ["p_11", "p_12", "p_13", "p_14", "p_15"],
    discipline: ["p_16", "p_17", "p_18", "p_19", "p_20"],
    teamwork: ["p_21", "p_22", "p_23", "p_24", "p_25"],
    emotionalStability: ["p_26", "p_27", "p_28", "p_29", "p_30"],
    adaptability: ["p_31", "p_32", "p_33", "p_34", "p_35"],
    decisionMaking: ["p_36", "p_37", "p_38", "p_39", "p_40"],
    responsibility: ["p_41", "p_42", "p_43", "p_44", "p_45"],
    riskTolerance: ["p_46", "p_47", "p_48", "p_49", "p_50"],
  };

  const result: Record<string, number> = {};
  for (const [trait, keys] of Object.entries(groups)) {
    const vals = keys.map((k) => personality[k] ?? 3);
    result[trait] = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length / 5) * 100);
  }
  return result as unknown as PersonalityTraits;
}

export interface CareerInterestBreakdown {
  banking: number;
  governmentJobs: number;
  technology: number;
  business: number;
  healthcare: number;
  teaching: number;
  marketing: number;
  sales: number;
  design: number;
  management: number;
  finance: number;
  entrepreneurship: number;
}

export function extractCareerInterests(careerInterest: Record<string, number>): CareerInterestBreakdown {
  const groups: Record<keyof CareerInterestBreakdown, string[]> = {
    banking: ["ci_1", "ci_2"],
    governmentJobs: ["ci_3", "ci_4"],
    technology: ["ci_5", "ci_6"],
    business: ["ci_7", "ci_8"],
    healthcare: ["ci_9", "ci_10"],
    teaching: ["ci_11", "ci_12"],
    marketing: ["ci_13", "ci_14"],
    sales: ["ci_15", "ci_16"],
    design: ["ci_17", "ci_18"],
    management: ["ci_19", "ci_20"],
    finance: ["ci_21", "ci_22"],
    entrepreneurship: ["ci_23", "ci_24"],
  };

  const result: Record<string, number> = {};
  for (const [area, keys] of Object.entries(groups)) {
    const vals = keys.map((k) => careerInterest[k] ?? 3);
    result[area] = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length / 5) * 100);
  }
  return result as unknown as CareerInterestBreakdown;
}

export interface SkillBreakdown {
  communication: number;
  computerSkills: number;
  excel: number;
  writing: number;
  coding: number;
  sales: number;
  management: number;
  publicSpeaking: number;
  research: number;
}

export function extractSkills(skills: Record<string, number>): SkillBreakdown {
  const groups: Record<keyof SkillBreakdown, string[]> = {
    communication: ["sk_1", "sk_2"],
    computerSkills: ["sk_3", "sk_4"],
    excel: ["sk_5", "sk_6"],
    writing: ["sk_7", "sk_8"],
    coding: ["sk_9", "sk_10"],
    sales: ["sk_11", "sk_12"],
    management: ["sk_13", "sk_14"],
    publicSpeaking: ["sk_15", "sk_16"],
    research: ["sk_17", "sk_18"],
  };

  const result: Record<string, number> = {};
  for (const [skill, keys] of Object.entries(groups)) {
    const vals = keys.map((k) => skills[k] ?? 3);
    result[skill] = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length / 5) * 100);
  }
  return result as unknown as SkillBreakdown;
}
