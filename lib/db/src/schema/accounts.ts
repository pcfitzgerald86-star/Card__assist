import { pgTable, serial, text, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const accountsTable = pgTable("bank_accounts", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  accountType: text("account_type").notNull(),
  bankName: text("bank_name"),
  accountHolderName: text("account_holder_name"),
  bsb: text("bsb"),
  accountNumber: text("account_number"),
  iban: text("iban"),
  swiftBic: text("swift_bic"),
  routingNumber: text("routing_number"),
  currency: text("currency").notNull().default("AUD"),
  balance: numeric("balance", { precision: 15, scale: 2 }).notNull().default("0"),
  isDefault: boolean("is_default").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAccountSchema = createInsertSchema(accountsTable).omit({ id: true, createdAt: true });
export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type BankAccount = typeof accountsTable.$inferSelect;
