import { Router } from "express";
import { db } from "@workspace/db";
import { assessmentsTable, reportsTable } from "@workspace/db";
import { eq, desc, ilike, count, avg, sql } from "drizzle-orm";
import { ListAssessmentsQueryParams, DeleteAssessmentParams } from "@workspace/api-zod";

const router = Router();

router.get("/assessments", async (req, res) => {
  const parsed = ListAssessmentsQueryParams.safeParse({
    search: req.query.search,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });

  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  const { search, page, limit } = parsed.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 20);
  const pageSize = limit ?? 20;

  let query = db.select().from(assessmentsTable);
  let countQuery = db.select({ count: count() }).from(assessmentsTable);

  if (search) {
    const searchFilter = ilike(assessmentsTable.fullName, `%${search}%`);
    query = query.where(searchFilter) as typeof query;
    countQuery = countQuery.where(searchFilter) as typeof countQuery;
  }

  const [items, [{ count: total }]] = await Promise.all([
    query.orderBy(desc(assessmentsTable.createdAt)).limit(pageSize).offset(offset),
    countQuery,
  ]);

  res.json({
    items: items.map((a) => ({ ...a, createdAt: a.createdAt.toISOString() })),
    total: Number(total),
    page: page ?? 1,
    limit: pageSize,
  });
});

router.delete("/assessments/:id", async (req, res) => {
  const params = DeleteAssessmentParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(assessmentsTable).where(eq(assessmentsTable.id, params.data.id));
  res.status(204).end();
});

router.get("/admin/stats", async (req, res) => {
  const [
    totalResult,
    completedResult,
    pendingResult,
    avgScoreResult,
    todayResult,
    weekResult,
  ] = await Promise.all([
    db.select({ count: count() }).from(assessmentsTable),
    db
      .select({ count: count() })
      .from(assessmentsTable)
      .where(eq(assessmentsTable.status, "completed")),
    db
      .select({ count: count() })
      .from(assessmentsTable)
      .where(sql`${assessmentsTable.status} IN ('pending', 'analyzing')`),
    db.select({ avg: avg(assessmentsTable.overallScore) }).from(assessmentsTable),
    db
      .select({ count: count() })
      .from(assessmentsTable)
      .where(sql`DATE(${assessmentsTable.createdAt}) = CURRENT_DATE`),
    db
      .select({ count: count() })
      .from(assessmentsTable)
      .where(sql`${assessmentsTable.createdAt} >= NOW() - INTERVAL '7 days'`),
  ]);

  const completedAssessments = await db
    .select({ id: assessmentsTable.id })
    .from(assessmentsTable)
    .where(eq(assessmentsTable.status, "completed"))
    .limit(100);

  const topCareersMap: Record<string, number> = {};
  const genderMap: Record<string, number> = {};
  const educationMap: Record<string, number> = {};
  const stateMap: Record<string, number> = {};

  if (completedAssessments.length > 0) {
    const ids = completedAssessments.map((a) => a.id);
    const reports = await db
      .select({ topCareers: reportsTable.topCareers })
      .from(reportsTable)
      .where(sql`${reportsTable.assessmentId} = ANY(${sql.raw(`ARRAY[${ids.join(",")}]`)})`);

    for (const r of reports) {
      const careers = r.topCareers as Array<{ career: string }>;
      if (careers?.length > 0 && careers[0]) {
        const career = careers[0].career;
        topCareersMap[career] = (topCareersMap[career] ?? 0) + 1;
      }
    }
  }

  const allAssessments = await db
    .select({
      gender: assessmentsTable.gender,
      education: assessmentsTable.education,
      state: assessmentsTable.state,
    })
    .from(assessmentsTable);

  for (const a of allAssessments) {
    genderMap[a.gender] = (genderMap[a.gender] ?? 0) + 1;
    educationMap[a.education] = (educationMap[a.education] ?? 0) + 1;
    stateMap[a.state] = (stateMap[a.state] ?? 0) + 1;
  }

  const topCareers = Object.entries(topCareersMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([career, count]) => ({ career, count }));

  const genderBreakdown = Object.entries(genderMap).map(([gender, count]) => ({ gender, count }));
  const educationBreakdown = Object.entries(educationMap).map(([education, count]) => ({ education, count }));
  const stateBreakdown = Object.entries(stateMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([state, count]) => ({ state, count }));

  res.json({
    totalSubmissions: Number(totalResult[0]?.count ?? 0),
    completedReports: Number(completedResult[0]?.count ?? 0),
    pendingAnalysis: Number(pendingResult[0]?.count ?? 0),
    avgOverallScore: Math.round(Number(avgScoreResult[0]?.avg ?? 0) * 10) / 10,
    submissionsToday: Number(todayResult[0]?.count ?? 0),
    submissionsThisWeek: Number(weekResult[0]?.count ?? 0),
    topCareers,
    genderBreakdown,
    educationBreakdown,
    stateBreakdown,
  });
});

router.get("/admin/export-csv", async (req, res) => {
  const assessments = await db
    .select()
    .from(assessmentsTable)
    .orderBy(desc(assessmentsTable.createdAt));

  const headers = [
    "ID", "Full Name", "Age", "Gender", "Education", "Stream", "Occupation",
    "City", "State", "Phone", "Email", "Personality Score", "Aptitude Score",
    "Interest Score", "Work Style Score", "Skill Score", "Overall Score",
    "Status", "Submitted At",
  ];

  const rows = assessments.map((a) =>
    [
      a.id, a.fullName, a.age, a.gender, a.education, a.stream, a.occupation,
      a.city, a.state, a.phone, a.email ?? "",
      a.personalityScore ?? 0, a.aptitudeScore ?? 0, a.interestScore ?? 0,
      a.workStyleScore ?? 0, a.skillScore ?? 0, a.overallScore ?? 0,
      a.status, a.createdAt.toISOString(),
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="panditain-submissions-${Date.now()}.csv"`);
  res.send(csv);
});

export default router;
