import { db } from "@workspace/db";
import { questionsTable } from "@workspace/db";

const personalityQuestions = [
  { key: "p_1", text: "I naturally take charge in group situations.", section: "personality" },
  { key: "p_2", text: "I enjoy motivating others to achieve goals.", section: "personality" },
  { key: "p_3", text: "I am comfortable making decisions that affect a team.", section: "personality" },
  { key: "p_4", text: "I often initiate projects without waiting for instructions.", section: "personality" },
  { key: "p_5", text: "I am seen as a leader by my peers.", section: "personality" },
  { key: "p_6", text: "I believe in my ability to succeed in challenging tasks.", section: "personality" },
  { key: "p_7", text: "I speak confidently in front of large groups.", section: "personality" },
  { key: "p_8", text: "I handle criticism without feeling discouraged.", section: "personality" },
  { key: "p_9", text: "I feel certain about my future career path.", section: "personality" },
  { key: "p_10", text: "I present my ideas with clarity and conviction.", section: "personality" },
  { key: "p_11", text: "I express my thoughts clearly in conversations.", section: "personality" },
  { key: "p_12", text: "I listen attentively before responding.", section: "personality" },
  { key: "p_13", text: "I can explain complex ideas in simple terms.", section: "personality" },
  { key: "p_14", text: "I am good at reading non-verbal cues in others.", section: "personality" },
  { key: "p_15", text: "I adapt my communication style to different audiences.", section: "personality" },
  { key: "p_16", text: "I follow through on commitments consistently.", section: "personality" },
  { key: "p_17", text: "I maintain a structured daily routine.", section: "personality" },
  { key: "p_18", text: "I complete tasks before deadlines without reminders.", section: "personality" },
  { key: "p_19", text: "I avoid distractions when working on important tasks.", section: "personality" },
  { key: "p_20", text: "I hold myself accountable for my results.", section: "personality" },
  { key: "p_21", text: "I enjoy collaborating with others on projects.", section: "personality" },
  { key: "p_22", text: "I value the input of team members equally.", section: "personality" },
  { key: "p_23", text: "I resolve team conflicts constructively.", section: "personality" },
  { key: "p_24", text: "I support team members when they struggle.", section: "personality" },
  { key: "p_25", text: "I put team success above personal recognition.", section: "personality" },
  { key: "p_26", text: "I remain calm during stressful situations.", section: "personality" },
  { key: "p_27", text: "I manage my emotions effectively under pressure.", section: "personality" },
  { key: "p_28", text: "I recover quickly from setbacks and disappointments.", section: "personality" },
  { key: "p_29", text: "I maintain composure during conflicts.", section: "personality" },
  { key: "p_30", text: "I feel emotionally balanced in most situations.", section: "personality" },
  { key: "p_31", text: "I adjust well to unexpected changes in plans.", section: "personality" },
  { key: "p_32", text: "I embrace new methods and ways of working.", section: "personality" },
  { key: "p_33", text: "I thrive in environments that change rapidly.", section: "personality" },
  { key: "p_34", text: "I learn new tools and technologies easily.", section: "personality" },
  { key: "p_35", text: "I am comfortable stepping outside my comfort zone.", section: "personality" },
  { key: "p_36", text: "I make decisions quickly when needed.", section: "personality" },
  { key: "p_37", text: "I consider multiple options before deciding.", section: "personality" },
  { key: "p_38", text: "I stand by my decisions even under pressure.", section: "personality" },
  { key: "p_39", text: "I make sound choices with limited information.", section: "personality" },
  { key: "p_40", text: "I learn from past decisions to improve future ones.", section: "personality" },
  { key: "p_41", text: "I take ownership of my mistakes.", section: "personality" },
  { key: "p_42", text: "I complete assigned tasks with high quality.", section: "personality" },
  { key: "p_43", text: "I am dependable in professional commitments.", section: "personality" },
  { key: "p_44", text: "I proactively address issues before they escalate.", section: "personality" },
  { key: "p_45", text: "I take pride in delivering excellent work.", section: "personality" },
  { key: "p_46", text: "I am comfortable with uncertain outcomes.", section: "personality" },
  { key: "p_47", text: "I take calculated risks to achieve bigger goals.", section: "personality" },
  { key: "p_48", text: "I see failure as a learning opportunity.", section: "personality" },
  { key: "p_49", text: "I invest in new ideas even when outcomes are unclear.", section: "personality" },
  { key: "p_50", text: "I pursue opportunities others might consider risky.", section: "personality" },
];

const aptitudeQuestions = [
  {
    key: "a_1", text: "If all Zips are Zaps, and some Zaps are Zops, then some Zips are definitely Zops.",
    options: ["True", "False", "Cannot be determined", "Both True and False"],
    section: "aptitude",
  },
  {
    key: "a_2", text: "A train travels 240 km in 3 hours. What is its average speed in km/h?",
    options: ["60", "80", "70", "90"],
    section: "aptitude",
  },
  {
    key: "a_3", text: "What comes next in the series: 2, 6, 12, 20, 30, ?",
    options: ["40", "42", "44", "36"],
    section: "aptitude",
  },
  {
    key: "a_4", text: "If MANGO is coded as OCPIQ, how is APPLE coded?",
    options: ["CRNNG", "CRRNG", "BQQMF", "CRNNF"],
    section: "aptitude",
  },
  {
    key: "a_5", text: "A shopkeeper buys an item for ₹500 and sells it for ₹650. What is the profit percentage?",
    options: ["25%", "30%", "20%", "15%"],
    section: "aptitude",
  },
  {
    key: "a_6", text: "If it takes 5 machines 5 minutes to make 5 widgets, how long does it take 100 machines to make 100 widgets?",
    options: ["100 minutes", "5 minutes", "10 minutes", "1 minute"],
    section: "aptitude",
  },
  {
    key: "a_7", text: "Which word does NOT belong: Cat, Dog, Sparrow, Whale, Eagle?",
    options: ["Cat", "Whale", "Sparrow", "Eagle"],
    section: "aptitude",
  },
  {
    key: "a_8", text: "A man walks 5 km North, turns East and walks 3 km, then turns South and walks 5 km. How far is he from his starting point?",
    options: ["3 km", "5 km", "8 km", "13 km"],
    section: "aptitude",
  },
  {
    key: "a_9", text: "Find the odd one out: 144, 169, 196, 225, 256, 288",
    options: ["288", "196", "169", "256"],
    section: "aptitude",
  },
  {
    key: "a_10", text: "If 6 workers can build a wall in 12 days, how many days will 9 workers take?",
    options: ["8 days", "6 days", "10 days", "18 days"],
    section: "aptitude",
  },
  {
    key: "a_11", text: "Choose the correctly spelt word:",
    options: ["Accomodation", "Accommodation", "Acommodation", "Accommodaton"],
    section: "aptitude",
  },
  {
    key: "a_12", text: "A is the father of B. B is the sister of C. C is the mother of D. What is A to D?",
    options: ["Uncle", "Grandfather", "Father", "Brother"],
    section: "aptitude",
  },
  {
    key: "a_13", text: "What is 15% of 320?",
    options: ["48", "54", "42", "60"],
    section: "aptitude",
  },
  {
    key: "a_14", text: "Select the analogy: Book : Library :: Painting : ?",
    options: ["Canvas", "Museum", "Artist", "Gallery"],
    section: "aptitude",
  },
  {
    key: "a_15", text: "In a row of 40 students, Riya is 15th from the right. What is her position from the left?",
    options: ["25th", "26th", "24th", "27th"],
    section: "aptitude",
  },
  {
    key: "a_16", text: "Choose the word that is opposite in meaning to CONCEAL:",
    options: ["Hide", "Reveal", "Cover", "Mask"],
    section: "aptitude",
  },
  {
    key: "a_17", text: "Two pipes can fill a tank in 10 and 15 hours respectively. How long to fill it together?",
    options: ["5 hours", "6 hours", "8 hours", "4 hours"],
    section: "aptitude",
  },
  {
    key: "a_18", text: "Complete the series: ACE, BDF, CEG, ?",
    options: ["DGH", "DFH", "EFH", "DEF"],
    section: "aptitude",
  },
  {
    key: "a_19", text: "Which number replaces the question mark: 3, 9, 27, 81, ?",
    options: ["162", "243", "324", "108"],
    section: "aptitude",
  },
  {
    key: "a_20", text: "A and B together earn ₹1800/day. A alone earns ₹1200/day. B's daily earnings are:",
    options: ["₹600", "₹500", "₹700", "₹400"],
    section: "aptitude",
  },
];

const careerInterestQuestions = [
  { key: "ci_1", text: "I am interested in working with banking products and financial services.", section: "careerInterest" },
  { key: "ci_2", text: "I find the banking sector's stability and structure appealing.", section: "careerInterest" },
  { key: "ci_3", text: "I want to serve the public through government roles.", section: "careerInterest" },
  { key: "ci_4", text: "I am interested in competitive government exams (UPSC, SSC, Banking).", section: "careerInterest" },
  { key: "ci_5", text: "I enjoy working with technology, software, or data systems.", section: "careerInterest" },
  { key: "ci_6", text: "I am excited about the future of AI, coding, and digital innovation.", section: "careerInterest" },
  { key: "ci_7", text: "I am interested in starting or growing a business.", section: "careerInterest" },
  { key: "ci_8", text: "I enjoy understanding market dynamics and business strategies.", section: "careerInterest" },
  { key: "ci_9", text: "I am drawn to healthcare, medicine, or helping people stay healthy.", section: "careerInterest" },
  { key: "ci_10", text: "I find medical science and patient care deeply meaningful.", section: "careerInterest" },
  { key: "ci_11", text: "I enjoy explaining concepts and helping others learn.", section: "careerInterest" },
  { key: "ci_12", text: "I find teaching, coaching, or mentoring rewarding.", section: "careerInterest" },
  { key: "ci_13", text: "I enjoy creating and executing marketing campaigns.", section: "careerInterest" },
  { key: "ci_14", text: "I am interested in brand building, digital marketing, and content creation.", section: "careerInterest" },
  { key: "ci_15", text: "I am motivated by achieving sales targets and building client relationships.", section: "careerInterest" },
  { key: "ci_16", text: "I enjoy persuading others and closing deals.", section: "careerInterest" },
  { key: "ci_17", text: "I am interested in visual design, UI/UX, or creative arts.", section: "careerInterest" },
  { key: "ci_18", text: "I enjoy creating aesthetically pleasing products or experiences.", section: "careerInterest" },
  { key: "ci_19", text: "I enjoy organizing teams, projects, and resources.", section: "careerInterest" },
  { key: "ci_20", text: "I find management and operational leadership fulfilling.", section: "careerInterest" },
  { key: "ci_21", text: "I am interested in financial analysis, investment, or accounting.", section: "careerInterest" },
  { key: "ci_22", text: "I enjoy working with numbers and financial data.", section: "careerInterest" },
  { key: "ci_23", text: "I want to build my own ventures and disrupt industries.", section: "careerInterest" },
  { key: "ci_24", text: "I am motivated by the freedom and risk of entrepreneurship.", section: "careerInterest" },
];

const workStyleQuestions = [
  { key: "ws_1", text: "I prefer working remotely from home vs. from an office environment.", section: "workStyle" },
  { key: "ws_2", text: "I prefer collaborative team projects vs. working independently.", section: "workStyle" },
  { key: "ws_3", text: "I prefer structured schedules with clear processes vs. flexible and unstructured work.", section: "workStyle" },
  { key: "ws_4", text: "I prefer stable, predictable career paths vs. high-risk, high-reward opportunities.", section: "workStyle" },
  { key: "ws_5", text: "I prefer leading and directing others vs. executing tasks assigned to me.", section: "workStyle" },
  { key: "ws_6", text: "I prefer slow and methodical work vs. fast-paced and dynamic environments.", section: "workStyle" },
  { key: "ws_7", text: "I prefer specializing deeply in one area vs. being a generalist across many areas.", section: "workStyle" },
  { key: "ws_8", text: "I prefer working with data and logic vs. working with people and relationships.", section: "workStyle" },
  { key: "ws_9", text: "I prefer creativity and innovation vs. following established systems.", section: "workStyle" },
  { key: "ws_10", text: "I prefer short-term results vs. long-term strategic planning.", section: "workStyle" },
];

const skillQuestions = [
  { key: "sk_1", text: "I communicate my ideas clearly and persuasively in writing.", section: "skills" },
  { key: "sk_2", text: "I communicate effectively in verbal conversations and presentations.", section: "skills" },
  { key: "sk_3", text: "I am comfortable using computers and digital tools for work.", section: "skills" },
  { key: "sk_4", text: "I can quickly learn and use new software applications.", section: "skills" },
  { key: "sk_5", text: "I use Excel or spreadsheets regularly for data management.", section: "skills" },
  { key: "sk_6", text: "I can perform advanced Excel functions (VLOOKUP, Pivot Tables, etc.).", section: "skills" },
  { key: "sk_7", text: "I write professional documents, reports, or articles with ease.", section: "skills" },
  { key: "sk_8", text: "I am skilled at crafting clear, structured written content.", section: "skills" },
  { key: "sk_9", text: "I have experience writing code in one or more programming languages.", section: "skills" },
  { key: "sk_10", text: "I can solve technical problems using programming or scripting.", section: "skills" },
  { key: "sk_11", text: "I have experience in sales, business development, or customer acquisition.", section: "skills" },
  { key: "sk_12", text: "I can persuade customers and close deals effectively.", section: "skills" },
  { key: "sk_13", text: "I have managed teams or projects in a professional context.", section: "skills" },
  { key: "sk_14", text: "I can plan, delegate, and track work across a team effectively.", section: "skills" },
  { key: "sk_15", text: "I am comfortable speaking in front of large audiences.", section: "skills" },
  { key: "sk_16", text: "I deliver impactful presentations with confidence.", section: "skills" },
  { key: "sk_17", text: "I am skilled at gathering, analyzing, and synthesizing information.", section: "skills" },
  { key: "sk_18", text: "I can conduct thorough research and produce accurate insights.", section: "skills" },
];

export async function seedQuestions() {
  const existingCount = await db.$count(questionsTable);
  if (existingCount > 0) return;

  const allQuestions = [
    ...personalityQuestions.map((q, i) => ({
      section: q.section,
      questionKey: q.key,
      questionText: q.text,
      questionType: "likert",
      options: ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"],
      weight: 1.0,
    })),
    ...aptitudeQuestions.map((q) => ({
      section: q.section,
      questionKey: q.key,
      questionText: q.text,
      questionType: "mcq",
      options: q.options,
      weight: 1.0,
    })),
    ...careerInterestQuestions.map((q) => ({
      section: q.section,
      questionKey: q.key,
      questionText: q.text,
      questionType: "likert",
      options: ["Not Interested", "Slightly Interested", "Neutral", "Interested", "Very Interested"],
      weight: 1.0,
    })),
    ...workStyleQuestions.map((q) => ({
      section: q.section,
      questionKey: q.key,
      questionText: q.text,
      questionType: "likert",
      options: ["Strongly Left", "Left", "Neutral", "Right", "Strongly Right"],
      weight: 1.0,
    })),
    ...skillQuestions.map((q) => ({
      section: q.section,
      questionKey: q.key,
      questionText: q.text,
      questionType: "likert",
      options: ["Very Low", "Low", "Moderate", "High", "Very High"],
      weight: 1.0,
    })),
  ];

  await db.insert(questionsTable).values(allQuestions);
}

export async function seedDefaultSettings() {
  const { settingsTable } = await import("@workspace/db");
  const existingCount = await db.$count(settingsTable);
  if (existingCount > 0) return;
  await db.insert(settingsTable).values({
    adminPassword: "panditain@2024",
    telegramBotToken: null,
    telegramChatId: null,
  });
}
