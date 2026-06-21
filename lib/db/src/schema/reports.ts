import { pgTable, serial, integer, text, real, jsonb, timestamp } from "drizzle-orm/pg-core";
import { assessmentsTable } from "./assessments";

export const reportsTable = pgTable("reports", {
  id: serial("id").primaryKey(),
  assessmentId: integer("assessment_id").notNull().references(() => assessmentsTable.id, { onDelete: "cascade" }),
  executiveSummary: text("executive_summary").notNull(),
  personalityProfile: text("personality_profile").notNull(),
  aptitudeProfile: text("aptitude_profile").notNull(),
  careerInterestProfile: text("career_interest_profile").notNull(),
  workStyleAnalysis: text("work_style_analysis").notNull(),
  strengthAnalysis: text("strength_analysis").notNull(),
  weaknessAnalysis: text("weakness_analysis").notNull(),
  hiddenPotential: text("hidden_potential").notNull(),
  blindSpots: text("blind_spots").notNull(),
  confidenceScore: real("confidence_score").notNull(),
  skillGapAnalysis: text("skill_gap_analysis").notNull(),
  careerGrowthPotential: text("career_growth_potential").notNull(),
  riskFactors: text("risk_factors").notNull(),
  developmentRecommendations: text("development_recommendations").notNull(),
  topCareers: jsonb("top_careers").notNull(),
  careersToAvoid: jsonb("careers_to_avoid").notNull(),
  roadmap30Day: jsonb("roadmap_30_day").notNull(),
  roadmap90Day: jsonb("roadmap_90_day").notNull(),
  roadmap6Month: jsonb("roadmap_6_month").notNull(),
  roadmap1Year: jsonb("roadmap_1_year").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Report = typeof reportsTable.$inferSelect;
