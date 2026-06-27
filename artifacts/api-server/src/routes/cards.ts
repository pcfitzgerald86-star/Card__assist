import { Router } from "express";
import { db, cardsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const cards = await db.select().from(cardsTable).orderBy(cardsTable.createdAt);
  res.json(cards.map(mapCard));
});

router.post("/", async (req, res) => {
  const { label, cardType, network, last4, holderName, expiryMonth, expiryYear, currency, balance, creditLimit, color, isDefault, notes } = req.body;
  if (!label || !cardType || !network || !last4 || !currency) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [card] = await db.insert(cardsTable).values({
    label,
    cardType,
    network,
    last4,
    holderName,
    expiryMonth,
    expiryYear,
    currency,
    balance: balance?.toString() ?? "0",
    creditLimit: creditLimit?.toString() ?? null,
    color: color ?? "#1a1a2e",
    isDefault: isDefault ?? false,
    notes,
  }).returning();
  res.status(201).json(mapCard(card));
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [card] = await db.select().from(cardsTable).where(eq(cardsTable.id, id));
  if (!card) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapCard(card));
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { label, balance, creditLimit, color, isDefault, notes } = req.body;
  const update: Record<string, unknown> = {};
  if (label !== undefined) update.label = label;
  if (balance !== undefined) update.balance = balance.toString();
  if (creditLimit !== undefined) update.creditLimit = creditLimit?.toString() ?? null;
  if (color !== undefined) update.color = color;
  if (isDefault !== undefined) update.isDefault = isDefault;
  if (notes !== undefined) update.notes = notes;
  const [card] = await db.update(cardsTable).set(update).where(eq(cardsTable.id, id)).returning();
  if (!card) { res.status(404).json({ error: "Not found" }); return; }
  res.json(mapCard(card));
});

router.delete("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(cardsTable).where(eq(cardsTable.id, id));
  res.status(204).send();
});

function mapCard(card: typeof cardsTable.$inferSelect) {
  return {
    id: card.id,
    label: card.label,
    cardType: card.cardType,
    network: card.network,
    last4: card.last4,
    holderName: card.holderName ?? null,
    expiryMonth: card.expiryMonth ?? null,
    expiryYear: card.expiryYear ?? null,
    currency: card.currency,
    balance: parseFloat(card.balance ?? "0"),
    creditLimit: card.creditLimit != null ? parseFloat(card.creditLimit) : null,
    color: card.color,
    isDefault: card.isDefault,
    notes: card.notes ?? null,
    createdAt: card.createdAt.toISOString(),
  };
}

export default router;
