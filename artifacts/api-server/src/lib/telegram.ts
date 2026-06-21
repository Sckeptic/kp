import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

async function getSettings() {
  const [settings] = await db.select().from(settingsTable).limit(1);
  return settings;
}

export async function sendTelegramMessage(text: string): Promise<void> {
  const settings = await getSettings();
  if (!settings?.telegramBotToken || !settings?.telegramChatId) {
    return;
  }

  const url = `https://api.telegram.org/bot${settings.telegramBotToken}/sendMessage`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: settings.telegramChatId,
      text,
      parse_mode: "HTML",
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Telegram API error: ${err}`);
  }
}

export async function testTelegramConnection(): Promise<{ success: boolean; message: string }> {
  const settings = await getSettings();
  if (!settings?.telegramBotToken || !settings?.telegramChatId) {
    return { success: false, message: "Telegram bot token and chat ID are not configured." };
  }

  try {
    await sendTelegramMessage(
      "✅ <b>Panditain Career Platform</b>\n\nTelegram integration test successful! You will receive assessment reports here."
    );
    return { success: true, message: "Test message sent successfully." };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export function formatAssessmentMessage(
  userInfo: {
    fullName: string;
    age: number;
    gender: string;
    education: string;
    occupation: string;
    city: string;
    state: string;
    phone: string;
    email?: string | null;
  },
  scores: {
    personalityScore: number | null;
    aptitudeScore: number | null;
    interestScore: number | null;
    workStyleScore: number | null;
    skillScore: number | null;
    overallScore: number | null;
  },
  topCareers: Array<{ career: string; compatibility: number }>
): string {
  const topThree = topCareers
    .slice(0, 3)
    .map((c, i) => `  ${i + 1}. ${c.career} (${c.compatibility}%)`)
    .join("\n");

  return `🎯 <b>New Career Assessment — Panditain</b>

👤 <b>User Details</b>
Name: ${userInfo.fullName}
Age: ${userInfo.age} | Gender: ${userInfo.gender}
Education: ${userInfo.education}
Occupation: ${userInfo.occupation}
Location: ${userInfo.city}, ${userInfo.state}
Phone: ${userInfo.phone}
${userInfo.email ? `Email: ${userInfo.email}` : "Email: Not provided"}

📊 <b>Assessment Scores</b>
Personality: ${scores.personalityScore ?? 0}/100
Aptitude: ${scores.aptitudeScore ?? 0}/100
Career Interest: ${scores.interestScore ?? 0}/100
Work Style: ${scores.workStyleScore ?? 0}/100
Skills: ${scores.skillScore ?? 0}/100
<b>Overall Score: ${scores.overallScore ?? 0}/100</b>

🏆 <b>Top 3 Career Recommendations</b>
${topThree}

🕐 Submitted: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`;
}
