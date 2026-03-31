import { pgTable, serial, text, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const platformsTable = pgTable("platform_connections", {
  id: serial("id").primaryKey(),
  platform: text("platform").notNull(),
  username: text("username").notNull(),
  accessToken: text("access_token").notNull(),
  accessSecret: text("access_secret"),
  metadata: jsonb("metadata"),
  connected: boolean("connected").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPlatformSchema = createInsertSchema(platformsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertPlatform = z.infer<typeof insertPlatformSchema>;
export type PlatformConnection = typeof platformsTable.$inferSelect;
