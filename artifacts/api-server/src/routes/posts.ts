import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { postsTable, platformsTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { publishToAllPlatforms } from "./publish";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const { status } = req.query;
    let posts;
    if (status && typeof status === "string") {
      posts = await db
        .select()
        .from(postsTable)
        .where(eq(postsTable.status, status))
        .orderBy(desc(postsTable.createdAt));
    } else {
      posts = await db
        .select()
        .from(postsTable)
        .orderBy(desc(postsTable.createdAt));
    }
    res.json(posts);
  } catch (err) {
    req.log.error({ err }, "Failed to get posts");
    res.status(500).json({ error: "Failed to get posts" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const all = await db.select().from(postsTable);
    const posted = all.filter((p) => p.status === "posted");
    const drafts = all.filter((p) => p.status === "draft");
    const queued = all.filter((p) => p.status === "queued");
    const activityDates = posted.map((p) =>
      p.postedAt
        ? new Date(p.postedAt).toISOString().slice(0, 10)
        : new Date(p.createdAt).toISOString().slice(0, 10),
    );
    res.json({
      totalPosts: posted.length,
      totalDrafts: drafts.length,
      totalQueued: queued.length,
      activityDates,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [post] = await db
      .select()
      .from(postsTable)
      .where(eq(postsTable.id, id));
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (err) {
    req.log.error({ err }, "Failed to get post");
    res.status(500).json({ error: "Failed to get post" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { content, status, platforms, scheduledAt } = req.body as {
      content: string;
      status: string;
      platforms: string[];
      scheduledAt?: string | null;
    };
    if (!content || !status || !Array.isArray(platforms)) {
      return res
        .status(400)
        .json({ error: "content, status, and platforms are required" });
    }

    let publishResults: any[] = [];

    if (status === "posted") {
      const connections = await db.select().from(platformsTable);
      publishResults = await publishToAllPlatforms(
        connections as any,
        content,
        platforms,
      );
      req.log.info({ publishResults }, "Publish results");
    }

    const [post] = await db
      .insert(postsTable)
      .values({
        content,
        status,
        platforms,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        postedAt: status === "posted" ? new Date() : null,
      })
      .returning();

    if (publishResults.length > 0) {
      res.setHeader("X-Publish-Results", JSON.stringify(publishResults));
    }
    res.status(201).json(post);
  } catch (err) {
    req.log.error({ err }, "Failed to create post");
    res.status(500).json({ error: "Failed to create post" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = req.body as {
      content?: string;
      status?: string;
      platforms?: string[];
      scheduledAt?: string | null;
    };
    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };
    if (body.content !== undefined) updateData.content = body.content;
    if (body.status !== undefined) {
      updateData.status = body.status;
      if (body.status === "posted") {
        updateData.postedAt = new Date();
      }
    }
    if (body.platforms !== undefined) updateData.platforms = body.platforms;
    if (body.scheduledAt !== undefined) {
      updateData.scheduledAt = body.scheduledAt
        ? new Date(body.scheduledAt)
        : null;
    }
    const [post] = await db
      .update(postsTable)
      .set(updateData)
      .where(eq(postsTable.id, id))
      .returning();
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  } catch (err) {
    req.log.error({ err }, "Failed to update post");
    res.status(500).json({ error: "Failed to update post" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(postsTable).where(eq(postsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete post");
    res.status(500).json({ error: "Failed to delete post" });
  }
});

router.post("/:id/publish", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db
      .select()
      .from(postsTable)
      .where(eq(postsTable.id, id));
    if (!existing) return res.status(404).json({ error: "Post not found" });

    const connections = await db.select().from(platformsTable);
    const publishResults = await publishToAllPlatforms(
      connections as any,
      existing.content,
      existing.platforms as string[],
    );

    req.log.info({ publishResults }, "Publish results");

    const [post] = await db
      .update(postsTable)
      .set({ status: "posted", postedAt: new Date(), updatedAt: new Date() })
      .where(eq(postsTable.id, id))
      .returning();

    res.setHeader("X-Publish-Results", JSON.stringify(publishResults));
    res.json(post);
  } catch (err) {
    req.log.error({ err }, "Failed to publish post");
    res.status(500).json({ error: "Failed to publish post" });
  }
});

export default router;
