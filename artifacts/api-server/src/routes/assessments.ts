import { Router } from "express";
import { db } from "@workspace/db";
import { assessmentsTable, reportsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { calculateScores } from "../lib/scoring";
import { generateAIReport } from "../lib/ai-analysis";
import { sendTelegramMessage, formatAssessmentMessage } from "../lib/telegram";
import { generatePDF } from "../lib/pdf-generator";
import {
  CreateAssessmentBody,
  GetAssessmentParams,
  AnalyzeAssessmentParams,
  GetReportParams,
} from "@workspace/api-zod";

const router = Router();

router.post("/assessments", async (req, res) => {
  const parsed = CreateAssessmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userInfo, answers } = parsed.data as any;
  const scores = calculateScores(answers);

  const [assessment] = await db
    .insert(assessmentsTable)
    .values({
      fullName: userInfo.fullName,
      age: userInfo.age,
      gender: userInfo.gender,
      education: userInfo.education,
      stream: userInfo.stream,
      occupation: userInfo.occupation,
      city: userInfo.city,
      state: userInfo.state,
      phone: userInfo.phone,
      email: userInfo.email ?? null,
      answers,
      personalityScore: scores.personalityScore,
      aptitudeScore: scores.aptitudeScore,
      interestScore: scores.interestScore,
      workStyleScore: scores.workStyleScore,
      skillScore: scores.skillScore,
      overallScore: scores.overallScore,
      status: "pending",
    })
    .returning();

  res.status(201).json({
    ...assessment,
    createdAt: assessment.createdAt.toISOString(),
  });
});

router.get("/assessments/:id", async (req, res) => {
  const params = GetAssessmentParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [assessment] = await db
    .select()
    .from(assessmentsTable)
    .where(eq(assessmentsTable.id, params.data.id));

  if (!assessment) {
    res.status(404).json({ error: "Assessment not found" });
    return;
  }

  const [report] = await db
    .select()
    .from(reportsTable)
    .where(eq(reportsTable.assessmentId, assessment.id));

  res.json({
    ...assessment,
    createdAt: assessment.createdAt.toISOString(),
    report: report
      ? {
          ...report,
          createdAt: report.createdAt.toISOString(),
        }
      : null,
  });
});

router.post("/assessments/:id/analyze", async (req, res) => {
  const params = AnalyzeAssessmentParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [assessment] = await db
    .select()
    .from(assessmentsTable)
    .where(eq(assessmentsTable.id, params.data.id));

  if (!assessment) {
    res.status(404).json({ error: "Assessment not found" });
    return;
  }

  if (assessment.status === "analyzing") {
    res.status(202).json({ message: "Analysis already in progress" });
    return;
  }

  await db
    .update(assessmentsTable)
    .set({ status: "analyzing" })
    .where(eq(assessmentsTable.id, assessment.id));

  res.status(202).json({ message: "Analysis started" });

  const scores = {
    personalityScore: assessment.personalityScore ?? 0,
    aptitudeScore: assessment.aptitudeScore ?? 0,
    interestScore: assessment.interestScore ?? 0,
    workStyleScore: assessment.workStyleScore ?? 0,
    skillScore: assessment.skillScore ?? 0,
    overallScore: assessment.overallScore ?? 0,
  };

  (async () => {
    let aiReport;
    try {
      aiReport = await generateAIReport(
        {
          fullName: assessment.fullName,
          age: assessment.age,
          gender: assessment.gender,
          education: assessment.education,
          stream: assessment.stream,
          occupation: assessment.occupation,
          city: assessment.city,
          state: assessment.state,
        },
        assessment.answers as any,
        scores
      );
    } catch (err) {
      req.log.error({ err }, "AI analysis failed");
      await db
        .update(assessmentsTable)
        .set({ status: "failed" })
        .where(eq(assessmentsTable.id, assessment.id));
      return;
    }

    const existingReport = await db
      .select()
      .from(reportsTable)
      .where(eq(reportsTable.assessmentId, assessment.id));

    if (existingReport.length > 0) {
      await db
        .update(reportsTable)
        .set({
          executiveSummary: aiReport.executiveSummary,
          personalityProfile: aiReport.personalityProfile,
          aptitudeProfile: aiReport.aptitudeProfile,
          careerInterestProfile: aiReport.careerInterestProfile,
          workStyleAnalysis: aiReport.workStyleAnalysis,
          strengthAnalysis: aiReport.strengthAnalysis,
          weaknessAnalysis: aiReport.weaknessAnalysis,
          hiddenPotential: aiReport.hiddenPotential,
          blindSpots: aiReport.blindSpots,
          confidenceScore: aiReport.confidenceScore,
          skillGapAnalysis: aiReport.skillGapAnalysis,
          careerGrowthPotential: aiReport.careerGrowthPotential,
          riskFactors: aiReport.riskFactors,
          developmentRecommendations: aiReport.developmentRecommendations,
          topCareers: aiReport.topCareers as any,
          careersToAvoid: aiReport.careersToAvoid as any,
          roadmap30Day: aiReport.roadmap30Day as any,
          roadmap90Day: aiReport.roadmap90Day as any,
          roadmap6Month: aiReport.roadmap6Month as any,
          roadmap1Year: aiReport.roadmap1Year as any,
        })
        .where(eq(reportsTable.assessmentId, assessment.id));
    } else {
      await db
        .insert(reportsTable)
        .values({
          assessmentId: assessment.id,
          executiveSummary: aiReport.executiveSummary,
          personalityProfile: aiReport.personalityProfile,
          aptitudeProfile: aiReport.aptitudeProfile,
          careerInterestProfile: aiReport.careerInterestProfile,
          workStyleAnalysis: aiReport.workStyleAnalysis,
          strengthAnalysis: aiReport.strengthAnalysis,
          weaknessAnalysis: aiReport.weaknessAnalysis,
          hiddenPotential: aiReport.hiddenPotential,
          blindSpots: aiReport.blindSpots,
          confidenceScore: aiReport.confidenceScore,
          skillGapAnalysis: aiReport.skillGapAnalysis,
          careerGrowthPotential: aiReport.careerGrowthPotential,
          riskFactors: aiReport.riskFactors,
          developmentRecommendations: aiReport.developmentRecommendations,
          topCareers: aiReport.topCareers as any,
          careersToAvoid: aiReport.careersToAvoid as any,
          roadmap30Day: aiReport.roadmap30Day as any,
          roadmap90Day: aiReport.roadmap90Day as any,
          roadmap6Month: aiReport.roadmap6Month as any,
          roadmap1Year: aiReport.roadmap1Year as any,
        });
    }

    await db
      .update(assessmentsTable)
      .set({ status: "completed" })
      .where(eq(assessmentsTable.id, assessment.id));

    try {
      await sendTelegramMessage(
        formatAssessmentMessage(assessment, scores, aiReport.topCareers)
      );
    } catch (err) {
      req.log.warn({ err }, "Telegram notification failed");
    }
  })().catch((err) => {
    req.log.error({ err }, "Background AI analysis error");
  });
});

router.get("/assessments/:id/report", async (req, res) => {
  const params = GetReportParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [assessment] = await db
    .select()
    .from(assessmentsTable)
    .where(eq(assessmentsTable.id, params.data.id));

  if (!assessment) {
    res.status(404).json({ error: "Assessment not found" });
    return;
  }

  const [report] = await db
    .select()
    .from(reportsTable)
    .where(eq(reportsTable.assessmentId, params.data.id));

  if (!report) {
    if (assessment.status === "analyzing" || assessment.status === "pending") {
      res.status(404).json({ error: "Report not ready yet", status: assessment.status });
    } else {
      res.status(404).json({ error: "Report not found" });
    }
    return;
  }

  res.json({
    ...report,
    createdAt: report.createdAt.toISOString(),
  });
});

router.get("/assessments/:id/pdf", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [assessment] = await db
    .select()
    .from(assessmentsTable)
    .where(eq(assessmentsTable.id, id));

  if (!assessment) {
    res.status(404).json({ error: "Assessment not found" });
    return;
  }

  const [report] = await db
    .select()
    .from(reportsTable)
    .where(eq(reportsTable.assessmentId, id));

  if (!report) {
    res.status(404).json({ error: "Report not generated yet" });
    return;
  }

  try {
    const pdfBuffer = await generatePDF(assessment, report as any);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="panditain-report-${assessment.fullName.replace(/\s+/g, "-")}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (err) {
    req.log.error({ err }, "PDF generation failed");
    res.status(500).json({ error: "PDF generation failed" });
  }
});

export default router;
