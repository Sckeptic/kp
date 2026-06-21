import { pgTable, serial, text, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const questionsTable = pgTable("questions", {
  id: serial("id").primaryKey(),
  section: text("section").notNull(),
  questionKey: text("question_key").notNull().unique(),
  questionText: text("question_text").notNull(),
  questionType: text("question_type").notNull(),
  options: text("options").array().notNull().default([]),
  weight: real("weight").notNull().default(1.0),
});

export const insertQuestionSchema = createInsertSchema(questionsTable).omit({ id: true });
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questionsTable.$inferSelect;
