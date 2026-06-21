import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { testTelegramConnection } from "../lib/telegram";
import { UpdateSettingsBody } from "@workspace/api-zod";

const router = Router();

async function getOrCreateSettings() {
  const [settings] = await db.select().from(settingsTable).limit(1);
  if (settings) return settings;
  const [created] = await db
    .insert(settingsTable)
    .values({ adminPassword: "panditain@2024" })
    .returning();
  return created;
}

router.get("/settings", async (_req, res) => {
  const settings = await getOrCreateSettings();
  res.json({
    ...settings,
    updatedAt: settings.updatedAt.toISOString(),
    telegramBotToken: settings.telegramBotToken ? "****" + settings.telegramBotToken.slice(-4) : null,
  });
});

router.put("/settings", async (req, res) => {
  const body = UpdateSettingsBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const current = await getOrCreateSettings();
  const updateData: Record<string, unknown> = { updatedAt: new Date() };

  if (body.data.adminPassword !== undefined) updateData.adminPassword = body.data.adminPassword;
  if (body.data.telegramChatId !== undefined) updateData.telegramChatId = body.data.telegramChatId;
  if (body.data.telegramBotToken !== undefined && !body.data.telegramBotToken.startsWith("****")) {
    updateData.telegramBotToken = body.data.telegramBotToken;
  }

  const [updated] = await db
    .update(settingsTable)
    .set(updateData)
    .where(eq(settingsTable.id, current.id))
    .returning();

  res.json({
    ...updated,
    updatedAt: updated.updatedAt.toISOString(),
    telegramBotToken: updated.telegramBotToken ? "****" + updated.telegramBotToken.slice(-4) : null,
  });
});

router.post("/settings/telegram-test", async (_req, res) => {
  const result = await testTelegramConnection();
  res.json(result);
});

export default router;
