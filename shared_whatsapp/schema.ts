import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Configuration table for storing Evolution API settings for WhatsApp
export const configurationsWhatsapp = pgTable("configurations_whatsapp", {
  id: serial("id").primaryKey(),
  userIdWhatsapp: text("user_id_whatsapp").notNull().default("default"),
  apiUrlWhatsapp: text("api_url_whatsapp").notNull(),
  apiKeyWhatsapp: text("api_key_whatsapp").notNull(),
  instanceWhatsapp: text("instance_whatsapp").notNull(),
  updatedAtWhatsapp: timestamp("updated_at_whatsapp").defaultNow().notNull(),
});

export const insertConfigurationWhatsappSchema = createInsertSchema(configurationsWhatsapp).omit({
  id: true,
  updatedAtWhatsapp: true,
});

export type InsertConfigurationWhatsapp = z.infer<typeof insertConfigurationWhatsappSchema>;
export type ConfigurationWhatsapp = typeof configurationsWhatsapp.$inferSelect;

// Aliases for backwards compatibility
export const insertConfigurationSchema = insertConfigurationWhatsappSchema;
export type InsertConfiguration = InsertConfigurationWhatsapp;
export type Configuration = ConfigurationWhatsapp;
