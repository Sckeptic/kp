import { pgTable, serial, text, integer, real, jsonb, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const assessmentStatusEnum = pgEnum("assessment_status", [
  "pending",
  "analyzing",
  "completed",
  "failed",
]);

export const assessmentsTable = pgTable("assessments", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  education: text("education").notNull(),
  stream: text("stream").notNull(),
  occupation: text("occupation").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  answers: jsonb("answers").notNull(),
  personalityScore: real("personality_score"),
  aptitudeScore: real("aptitude_score"),
  interestScore: real("interest_score"),
  workStyleScore: real("work_style_score"),
  skillScore: real("skill_score"),
  overallScore: real("overall_score"),
  status: assessmentStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAssessmentSchema = createInsertSchema(assessmentsTable).omit({
  id: true,
  personalityScore: true,
  aptitudeScore: true,
  interestScore: true,
  workStyleScore: true,
  skillScore: true,
  overallScore: true,
  status: true,
  createdAt: true,
});

export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type Assessment = typeof assessmentsTable.$inferSelect;
