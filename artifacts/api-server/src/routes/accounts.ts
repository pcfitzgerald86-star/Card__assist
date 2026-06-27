import { Router } from "express";
import { db, accountsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const accounts = await db.select().from(accountsTable).orderBy(accountsTable.createdAt);
  res.json(accounts.map(mapAccount));
});

router.post("/", async (req, res) => {
  const { label, accountType, bankName, accountHolderName, bsb, accountNumber, iban, swiftBic, routingNumber, currency, balance, isDefault, notes } = req.body;
  if (!label || !accountType || !currency) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [account] = await db.insert(accountsTable).values({
    label,
    accountType,
    bankName,
    accountHolderName,
    bsb,
    accountNumber,
    iban,
    swiftBic,
    routingNumber,
    currency,
    balance: balance?.toString() ?? "0",
    isDefault: isDefault ?? false,
    notes,
  }).returning();
  res.status(201).json(mapAccount(account));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [account] = await db.select().from(accountsTable).where(eq(accountsTable.id, id));
  if (!account) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapAccount(account));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { label, bankName, balance, isDefault, notes } = req.body;
  const update: Record<string, unknown> = {};
  if (label !== undefined) update.label = label;
  if (bankName !== undefined) update.bankName = bankName;
  if (balance !== undefined) update.balance = balance.toString();
  if (isDefault !== undefined) update.isDefault = isDefault;
  if (notes !== undefined) update.notes = notes;
  const [account] = await db.update(accountsTable).set(update).where(eq(accountsTable.id, id)).returning();
  if (!account) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapAccount(account));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(accountsTable).where(eq(accountsTable.id, id));
  res.status(204).send();
});

function mapAccount(account: typeof accountsTable.$inferSelect) {
  return {
    id: account.id,
    label: account.label,
    accountType: account.accountType,
    bankName: account.bankName ?? null,
    accountHolderName: account.accountHolderName ?? null,
    bsb: account.bsb ?? null,
    accountNumber: account.accountNumber ?? null,
    iban: account.iban ?? null,
    swiftBic: account.swiftBic ?? null,
    routingNumber: account.routingNumber ?? null,
    currency: account.currency,
    balance: parseFloat(account.balance ?? "0"),
    isDefault: account.isDefault,
    notes: account.notes ?? null,
    createdAt: account.createdAt.toISOString(),
  };
}

export default router;
