import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { platformsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const platforms = await db.select().from(platformsTable);
    res.json(
      platforms.map((p) => ({
        ...p,
        accessToken: undefined,
        accessSecret: undefined,
        metadata: undefined,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to get platforms");
    res.status(500).json({ error: "Failed to get platforms" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { platform, username, accessToken, accessSecret, metadata } =
      req.body as {
        platform: string;
        username: string;
        accessToken: string;
        accessSecret?: string | null;
        metadata?: Record<string, string> | null;
      };

    if (!platform || !username || !accessToken) {
      return res
        .status(400)
        .json({ error: "platform, username, and accessToken are required" });
    }

    const existing = await db
      .select()
      .from(platformsTable)
      .where(eq(platformsTable.platform, platform));

    let result;
    if (existing.length > 0) {
      [result] = await db
        .update(platformsTable)
        .set({
          username,
          accessToken,
          accessSecret: accessSecret ?? null,
          metadata: metadata ?? null,
          connected: true,
        })
        .where(eq(platformsTable.platform, platform))
        .returning();
    } else {
      [result] = await db
        .insert(platformsTable)
        .values({
          platform,
          username,
          accessToken,
          accessSecret: accessSecret ?? null,
          metadata: metadata ?? null,
          connected: true,
        })
        .returning();
    }

    res.status(201).json({
      ...result,
      accessToken: undefined,
      accessSecret: undefined,
      metadata: undefined,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to connect platform");
    res.status(500).json({ error: "Failed to connect platform" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(platformsTable).where(eq(platformsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to disconnect platform");
    res.status(500).json({ error: "Failed to disconnect platform" });
  }
});

export default router;
