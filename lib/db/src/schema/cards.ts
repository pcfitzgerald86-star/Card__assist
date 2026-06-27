import { pgTable, serial, text, integer, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const cardsTable = pgTable("cards", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  cardType: text("card_type").notNull(),
  network: text("network").notNull(),
  last4: text("last4").notNull(),
  holderName: text("holder_name"),
  expiryMonth: integer("expiry_month"),
  expiryYear: integer("expiry_year"),
  currency: text("currency").notNull().default("AUD"),
  balance: numeric("balance", { precision: 15, scale: 2 }).notNull().default("0"),
  creditLimit: numeric("credit_limit", { precision: 15, scale: 2 }),
  color: text("color").notNull().default("#1a1a2e"),
  isDefault: boolean("is_default").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCardSchema = createInsertSchema(cardsTable).omit({ id: true, createdAt: true });
export type InsertCard = z.infer<typeof insertCardSchema>;
export type Card = typeof cardsTable.$inferSelect;
