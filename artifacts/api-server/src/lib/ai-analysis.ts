import type { AssessmentAnswers, Scores } from "./scoring";
import {
  extractPersonalityTraits,
  extractCareerInterests,
  extractSkills,
} from "./scoring";

export interface CareerRecommendation {
  career: string;
  compatibility: number;
  whyItMatches: string;
  requiredSkills: string[];
  missingSkills: string[];
  certifications: string[];
  growthPotential: string;
  salaryRange: string;
}

export interface RoadmapPlan {
  skills: string[];
  courses: string[];
  certifications: string[];
  activities: string[];
  targets: string[];
}

export interface AIReport {
  executiveSummary: string;
  personalityProfile: string;
  aptitudeProfile: string;
  careerInterestProfile: string;
  workStyleAnalysis: string;
  strengthAnalysis: string;
  weaknessAnalysis: string;
  hiddenPotential: string;
  blindSpots: string;
  confidenceScore: number;
  skillGapAnalysis: string;
  careerGrowthPotential: string;
  riskFactors: string;
  developmentRecommendations: string;
  topCareers: CareerRecommendation[];
  careersToAvoid: { career: string; reason: string }[];
  roadmap30Day: RoadmapPlan;
  roadmap90Day: RoadmapPlan;
  roadmap6Month: RoadmapPlan;
  roadmap1Year: RoadmapPlan;
}

interface UserInfo {
  fullName: string;
  age: number;
  gender: string;
  education: string;
  stream: string;
  occupation: string;
  city: string;
  state: string;
}

export async function generateAIReport(
  userInfo: UserInfo,
  answers: AssessmentAnswers,
  scores: Scores
): Promise<AIReport> {
  const personalityTraits = extractPersonalityTraits(answers.personality);
  const careerInterests = extractCareerInterests(answers.careerInterest);
  const skills = extractSkills(answers.skills);

  const prompt = `Career counselor generating a personalized report. Return ONLY valid JSON — no markdown, no extra text.

PROFILE: ${userInfo.fullName}, ${userInfo.age}y, ${userInfo.gender}, ${userInfo.education} in ${userInfo.stream}, ${userInfo.occupation}, ${userInfo.city} ${userInfo.state}

SCORES(/100): Personality=${scores.personalityScore} Aptitude=${scores.aptitudeScore} Interest=${scores.interestScore} WorkStyle=${scores.workStyleScore} Skills=${scores.skillScore} Overall=${scores.overallScore}

PERSONALITY TRAITS(/100): Leadership=${personalityTraits.leadership} Confidence=${personalityTraits.confidence} Communication=${personalityTraits.communication} Discipline=${personalityTraits.discipline} Teamwork=${personalityTraits.teamwork} EmotionalStability=${personalityTraits.emotionalStability} Adaptability=${personalityTraits.adaptability} DecisionMaking=${personalityTraits.decisionMaking} Responsibility=${personalityTraits.responsibility} RiskTolerance=${personalityTraits.riskTolerance}

INTERESTS(/100): Banking=${careerInterests.banking} Govt=${careerInterests.governmentJobs} Tech=${careerInterests.technology} Business=${careerInterests.business} Healthcare=${careerInterests.healthcare} Teaching=${careerInterests.teaching} Marketing=${careerInterests.marketing} Sales=${careerInterests.sales} Design=${careerInterests.design} Management=${careerInterests.management} Finance=${careerInterests.finance} Entrepreneurship=${careerInterests.entrepreneurship}

SKILLS(/100): Communication=${skills.communication} Computer=${skills.computerSkills} Excel=${skills.excel} Writing=${skills.writing} Coding=${skills.coding} Sales=${skills.sales} Management=${skills.management} PublicSpeaking=${skills.publicSpeaking} Research=${skills.research}

Return this exact JSON (no comments, arrays have exactly the specified count):

{
  "executiveSummary": "2 paragraphs. Name the person. Reference specific scores and top traits. Identify top career direction.",
  "personalityProfile": "1 paragraph. Highlight top 3 and bottom 2 traits by score. What it means for career.",
  "aptitudeProfile": "1 paragraph. What aptitude score ${scores.aptitudeScore} means for analytical work.",
  "careerInterestProfile": "1 paragraph. Top 3 interest areas and what the pattern reveals.",
  "workStyleAnalysis": "1 paragraph. Based on workStyle score ${scores.workStyleScore}: office vs remote, team vs solo, stable vs risky.",
  "strengthAnalysis": "3 strengths with evidence from actual scores.",
  "weaknessAnalysis": "2 growth areas from lower scores, framed constructively.",
  "hiddenPotential": "1 paragraph. Non-obvious strength combos from the data.",
  "blindSpots": "1 paragraph. Where overconfidence or blind spots may exist.",
  "confidenceScore": <integer 40-95>,
  "skillGapAnalysis": "Top 2 careers: skills they have vs need. Priority gaps.",
  "careerGrowthPotential": "1 paragraph. Realistic 1/3/5-year trajectory.",
  "riskFactors": "2 specific risks based on their data.",
  "developmentRecommendations": "4 specific actionable steps for this person.",
  "topCareers": [
    {"career":"title","compatibility":<70-98>,"whyItMatches":"1-2 sentences","requiredSkills":["s1","s2","s3"],"missingSkills":["g1","g2"],"certifications":["c1"],"growthPotential":"High/Medium — reason","salaryRange":"₹X LPA – ₹Y LPA"}
  ],
  "careersToAvoid": [
    {"career":"title","reason":"why based on their data"}
  ],
  "roadmap30Day": {"skills":["s1","s2"],"courses":["course+platform"],"certifications":["cert"],"activities":["activity"],"targets":["goal"]},
  "roadmap90Day": {"skills":["s1","s2"],"courses":["course"],"certifications":["cert"],"activities":["activity"],"targets":["goal"]},
  "roadmap6Month": {"skills":["s1"],"courses":["course"],"certifications":["cert"],"activities":["activity"],"targets":["goal"]},
  "roadmap1Year": {"skills":["s1"],"courses":["course"],"certifications":["cert"],"activities":["activity"],"targets":["goal"]}
}

topCareers: exactly 7 items. careersToAvoid: exactly 3 items. Return ONLY the JSON object.`;

  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey) throw new Error("NVIDIA_API_KEY is not set");

  const nvidiaRes = await fetch(
    "https://integrate.api.nvidia.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-8b-instruct",
        messages: [
          {
            role: "system",
            content: "You are an elite career counselor generating highly personalized career reports. Return only valid JSON, no markdown, no extra text.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 1,
        top_p: 0.95,
        max_tokens: 4000,
        chat_template_kwargs: { thinking: false },
        stream: false,
      }),
    }
  );

  if (!nvidiaRes.ok) {
    const errText = await nvidiaRes.text();
    throw new Error(`NVIDIA API error ${nvidiaRes.status}: ${errText}`);
  }

  const nvidiaData = await nvidiaRes.json() as any;
  const content: string = nvidiaData?.choices?.[0]?.message?.content ?? "";
  const cleanContent = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

  try {
    return JSON.parse(cleanContent) as AIReport;
  } catch {
    throw new Error(`Failed to parse AI response: ${cleanContent.slice(0, 200)}`);
  }
}
