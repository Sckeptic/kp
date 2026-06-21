import PDFDocument from "pdfkit";
import type { Assessment, Report } from "@workspace/db";

export function generatePDF(
  assessment: Assessment,
  report: Report & {
    topCareers: Array<{
      career: string;
      compatibility: number;
      whyItMatches: string;
      requiredSkills: string[];
      missingSkills: string[];
      certifications: string[];
      growthPotential: string;
      salaryRange: string;
    }>;
    careersToAvoid: Array<{ career: string; reason: string }>;
    roadmap30Day: { skills: string[]; courses: string[]; certifications: string[]; activities: string[]; targets: string[] };
    roadmap90Day: { skills: string[]; courses: string[]; certifications: string[]; activities: string[]; targets: string[] };
    roadmap6Month: { skills: string[]; courses: string[]; certifications: string[]; activities: string[]; targets: string[] };
    roadmap1Year: { skills: string[]; courses: string[]; certifications: string[]; activities: string[]; targets: string[] };
  }
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const colors = {
      primary: "#1a237e",
      gold: "#c49a1a",
      dark: "#1a1a2e",
      text: "#333333",
      muted: "#666666",
      light: "#f5f5f5",
    };

    const addSection = (title: string, content: string) => {
      doc.moveDown(0.5);
      doc
        .fillColor(colors.primary)
        .fontSize(13)
        .font("Helvetica-Bold")
        .text(title.toUpperCase(), { underline: false });
      doc
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .strokeColor(colors.gold)
        .lineWidth(1)
        .stroke();
      doc.moveDown(0.3);
      doc.fillColor(colors.text).fontSize(10).font("Helvetica").text(content, { align: "justify" });
      doc.moveDown(0.5);
    };

    const addBullets = (items: string[]) => {
      for (const item of items) {
        doc.fillColor(colors.text).fontSize(10).font("Helvetica").text(`• ${item}`, { indent: 10 });
      }
    };

    doc
      .fillColor(colors.primary)
      .rect(0, 0, 595, 120)
      .fill();

    doc
      .fillColor("#ffffff")
      .fontSize(24)
      .font("Helvetica-Bold")
      .text("PANDITAIN", 50, 30, { align: "center" });

    doc
      .fillColor(colors.gold)
      .fontSize(12)
      .font("Helvetica")
      .text("Private Career Guidance Platform", 50, 60, { align: "center" });

    doc
      .fillColor("#ffffff")
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("CAREER ASSESSMENT REPORT", 50, 85, { align: "center" });

    doc.moveDown(4);

    doc
      .fillColor(colors.primary)
      .fontSize(14)
      .font("Helvetica-Bold")
      .text("CANDIDATE PROFILE");
    doc.moveDown(0.3);

    const profileFields = [
      ["Name", assessment.fullName],
      ["Age", String(assessment.age)],
      ["Gender", assessment.gender],
      ["Education", `${assessment.education} — ${assessment.stream}`],
      ["Occupation", assessment.occupation],
      ["Location", `${assessment.city}, ${assessment.state}`],
      ["Phone", assessment.phone],
      ...(assessment.email ? [["Email", assessment.email]] : []),
      ["Assessment Date", new Date(assessment.createdAt).toLocaleDateString("en-IN")],
    ];

    for (const [label, value] of profileFields) {
      doc
        .fillColor(colors.primary)
        .fontSize(10)
        .font("Helvetica-Bold")
        .text(`${label}: `, { continued: true })
        .fillColor(colors.text)
        .font("Helvetica")
        .text(value);
    }

    doc.moveDown(0.5);

    doc
      .fillColor(colors.primary)
      .fontSize(14)
      .font("Helvetica-Bold")
      .text("ASSESSMENT SCORES");
    doc.moveDown(0.3);

    const scores = [
      ["Personality Score", assessment.personalityScore],
      ["Aptitude Score", assessment.aptitudeScore],
      ["Career Interest Score", assessment.interestScore],
      ["Work Style Score", assessment.workStyleScore],
      ["Skill Score", assessment.skillScore],
      ["OVERALL SCORE", assessment.overallScore],
    ];

    for (const [label, score] of scores) {
      const val = score ?? 0;
      const isOverall = label === "OVERALL SCORE";
      doc
        .fillColor(isOverall ? colors.gold : colors.primary)
        .fontSize(isOverall ? 11 : 10)
        .font("Helvetica-Bold")
        .text(`${label}: ${val}/100`);
    }

    doc.addPage();

    addSection("Executive Summary", report.executiveSummary);
    addSection("Personality Profile", report.personalityProfile);
    addSection("Aptitude Profile", report.aptitudeProfile);
    addSection("Career Interest Profile", report.careerInterestProfile);
    addSection("Work Style Analysis", report.workStyleAnalysis);
    addSection("Strength Analysis", report.strengthAnalysis);
    addSection("Weakness Analysis", report.weaknessAnalysis);
    addSection("Hidden Potential", report.hiddenPotential);
    addSection("Blind Spot Analysis", report.blindSpots);

    doc.moveDown(0.5);
    doc.fillColor(colors.primary).fontSize(13).font("Helvetica-Bold").text("CONFIDENCE SCORE");
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor(colors.gold).lineWidth(1).stroke();
    doc.moveDown(0.3);
    doc.fillColor(colors.text).fontSize(10).font("Helvetica").text(`${report.confidenceScore}/100`);
    doc.moveDown(0.5);

    addSection("Skill Gap Analysis", report.skillGapAnalysis);
    addSection("Career Growth Potential", report.careerGrowthPotential);
    addSection("Risk Factors", report.riskFactors);
    addSection("Development Recommendations", report.developmentRecommendations);

    doc.addPage();

    doc.fillColor(colors.primary).fontSize(14).font("Helvetica-Bold").text("TOP 10 CAREER RECOMMENDATIONS");
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor(colors.gold).lineWidth(2).stroke();
    doc.moveDown(0.5);

    for (let i = 0; i < report.topCareers.length; i++) {
      const c = report.topCareers[i];
      doc.fillColor(colors.primary).fontSize(11).font("Helvetica-Bold").text(`${i + 1}. ${c.career} — ${c.compatibility}% Match`);
      doc.fillColor(colors.text).fontSize(10).font("Helvetica").text(c.whyItMatches, { align: "justify" });
      doc.fontSize(9).fillColor(colors.muted);
      doc.text(`Required Skills: ${c.requiredSkills.join(", ")}`);
      doc.text(`Missing Skills: ${c.missingSkills.join(", ")}`);
      doc.text(`Certifications: ${c.certifications.join(", ")}`);
      doc.text(`Growth Potential: ${c.growthPotential} | Salary: ${c.salaryRange}`);
      doc.moveDown(0.4);
    }

    doc.moveDown(0.5);
    doc.fillColor(colors.primary).fontSize(14).font("Helvetica-Bold").text("TOP 5 CAREERS TO AVOID");
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor(colors.gold).lineWidth(2).stroke();
    doc.moveDown(0.3);

    for (const c of report.careersToAvoid) {
      doc.fillColor(colors.primary).fontSize(10).font("Helvetica-Bold").text(`• ${c.career}`);
      doc.fillColor(colors.text).fontSize(9).font("Helvetica").text(c.reason, { indent: 10 });
      doc.moveDown(0.3);
    }

    doc.addPage();

    doc.fillColor(colors.primary).fontSize(14).font("Helvetica-Bold").text("PERSONALISED ROADMAP");
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor(colors.gold).lineWidth(2).stroke();
    doc.moveDown(0.5);

    const roadmaps: [string, typeof report.roadmap30Day][] = [
      ["30-Day Plan", report.roadmap30Day],
      ["90-Day Plan", report.roadmap90Day],
      ["6-Month Plan", report.roadmap6Month],
      ["1-Year Plan", report.roadmap1Year],
    ];

    for (const [label, plan] of roadmaps) {
      doc.fillColor(colors.primary).fontSize(12).font("Helvetica-Bold").text(label);
      doc.moveDown(0.2);

      const sections: [string, string[]][] = [
        ["Skills to Learn", plan.skills],
        ["Courses", plan.courses],
        ["Certifications", plan.certifications],
        ["Practice Activities", plan.activities],
        ["Targets", plan.targets],
      ];

      for (const [sectionLabel, items] of sections) {
        doc.fillColor(colors.primary).fontSize(9).font("Helvetica-Bold").text(sectionLabel + ":");
        addBullets(items);
      }
      doc.moveDown(0.5);
    }

    doc
      .fillColor(colors.muted)
      .fontSize(8)
      .text(
        `Generated by Panditain Career Guidance Platform — ${new Date().toLocaleDateString("en-IN")} — Confidential`,
        50,
        doc.page.height - 40,
        { align: "center" }
      );

    doc.end();
  });
}
