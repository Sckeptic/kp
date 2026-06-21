import { Router } from "express";
import { db } from "@workspace/db";
import { questionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateQuestionParams, UpdateQuestionBody } from "@workspace/api-zod";

const router = Router();

router.get("/questions", async (_req, res) => {
  const questions = await db.select().from(questionsTable).orderBy(questionsTable.id);

  const grouped = {
    personality: questions.filter((q) => q.section === "personality"),
    aptitude: questions.filter((q) => q.section === "aptitude"),
    careerInterest: questions.filter((q) => q.section === "careerInterest"),
    workStyle: questions.filter((q) => q.section === "workStyle"),
    skills: questions.filter((q) => q.section === "skills"),
  };

  res.json(grouped);
});

router.put("/questions/:id", async (req, res) => {
  const params = UpdateQuestionParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const body = UpdateQuestionBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (body.data.questionText !== undefined) updateData.questionText = body.data.questionText;
  if (body.data.options !== undefined) updateData.options = body.data.options;
  if (body.data.weight !== undefined) updateData.weight = body.data.weight;

  const [updated] = await db
    .update(questionsTable)
    .set(updateData)
    .where(eq(questionsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Question not found" });
    return;
  }

  res.json(updated);
});

export default router;
