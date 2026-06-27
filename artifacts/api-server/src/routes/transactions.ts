import { Router } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, desc, and, isNull, or } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const cardId = req.query.cardId ? parseInt(req.query.cardId as string) : undefined;
  const accountId = req.query.accountId ? parseInt(req.query.accountId as string) : undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
  const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

  let query = db.select().from(transactionsTable).orderBy(desc(transactionsTable.date));

  const conditions = [];
  if (cardId !== undefined) conditions.push(eq(transactionsTable.cardId, cardId));
  if (accountId !== undefined) conditions.push(eq(transactionsTable.accountId, accountId));

  const rows = conditions.length > 0
    ? await db.select().from(transactionsTable).where(and(...conditions)).orderBy(desc(transactionsTable.date)).limit(limit).offset(offset)
    : await db.select().from(transactionsTable).orderBy(desc(transactionsTable.date)).limit(limit).offset(offset);

  res.json(rows.map(mapTransaction));
});

router.post("/", async (req, res) => {
  const { cardId, accountId, amount, currency, type, category, description, merchant, date } = req.body;
  if (amount === undefined || !currency || !type || !category || !description || !date) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [tx] = await db.insert(transactionsTable).values({
    cardId: cardId ?? null,
    accountId: accountId ?? null,
    amount: amount.toString(),
    currency,
    type,
    category,
    description,
    merchant: merchant ?? null,
    date,
  }).returning();
  res.status(201).json(mapTransaction(tx));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [tx] = await db.select().from(transactionsTable).where(eq(transactionsTable.id, id));
  if (!tx) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapTransaction(tx));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(transactionsTable).where(eq(transactionsTable.id, id));
  res.status(204).send();
});

function mapTransaction(tx: typeof transactionsTable.$inferSelect) {
  return {
    id: tx.id,
    cardId: tx.cardId ?? null,
    accountId: tx.accountId ?? null,
    amount: parseFloat(tx.amount ?? "0"),
    currency: tx.currency,
    type: tx.type,
    category: tx.category,
    description: tx.description,
    merchant: tx.merchant ?? null,
    date: tx.date,
    createdAt: tx.createdAt.toISOString(),
  };
}

export default router;
