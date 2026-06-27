import { Router } from "express";
import { db, cardsTable, accountsTable, transactionsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router = Router();

const RATES: Record<string, number> = {
  AUD: 1.0, USD: 1.54, EUR: 1.68, GBP: 1.97, JPY: 0.0102,
  CNY: 0.212, CAD: 1.12, NZD: 0.89, SGD: 1.14, HKD: 0.197,
  INR: 0.0183, CHF: 1.73, SEK: 0.146, MYR: 0.346, THB: 0.044, AED: 0.42,
};

function toAUD(amount: number, currency: string): number {
  return amount * (RATES[currency] ?? 1.0);
}

router.get("/summary", async (req, res) => {
  const cards = await db.select().from(cardsTable);
  const accounts = await db.select().from(accountsTable);
  const transactions = await db.select().from(transactionsTable);

  const now = new Date();
  const thisMonthTxs = transactions.filter(tx => {
    const d = new Date(tx.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  let totalBalanceAUD = 0;
  const currencyMap: Record<string, number> = {};

  for (const card of cards) {
    const bal = parseFloat(card.balance ?? "0");
    totalBalanceAUD += toAUD(bal, card.currency);
    currencyMap[card.currency] = (currencyMap[card.currency] ?? 0) + bal;
  }
  for (const acc of accounts) {
    const bal = parseFloat(acc.balance ?? "0");
    totalBalanceAUD += toAUD(bal, acc.currency);
    currencyMap[acc.currency] = (currencyMap[acc.currency] ?? 0) + bal;
  }

  let totalSpentThisMonth = 0;
  let totalReceivedThisMonth = 0;
  for (const tx of thisMonthTxs) {
    const amt = parseFloat(tx.amount ?? "0");
    if (tx.type === "debit") totalSpentThisMonth += toAUD(amt, tx.currency);
    else if (tx.type === "credit") totalReceivedThisMonth += toAUD(amt, tx.currency);
  }

  const currencyBreakdown = Object.entries(currencyMap).map(([currency, balance]) => ({
    currency,
    balance,
    balanceAUD: toAUD(balance, currency),
  }));

  res.json({
    totalBalanceAUD: Math.round(totalBalanceAUD * 100) / 100,
    totalCards: cards.length,
    totalAccounts: accounts.length,
    totalTransactionsThisMonth: thisMonthTxs.length,
    totalSpentThisMonth: Math.round(totalSpentThisMonth * 100) / 100,
    totalReceivedThisMonth: Math.round(totalReceivedThisMonth * 100) / 100,
    currencyBreakdown,
  });
});

router.get("/recent-transactions", async (req, res) => {
  const txs = await db.select().from(transactionsTable).orderBy(desc(transactionsTable.date)).limit(10);
  res.json(txs.map(tx => ({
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
  })));
});

router.get("/spending-by-category", async (req, res) => {
  const txs = await db.select().from(transactionsTable);
  const debitTxs = txs.filter(tx => tx.type === "debit");

  const totalSpend = debitTxs.reduce((sum, tx) => sum + toAUD(parseFloat(tx.amount ?? "0"), tx.currency), 0);

  const grouped: Record<string, { total: number; count: number }> = {};
  for (const tx of debitTxs) {
    const cat = tx.category;
    if (!grouped[cat]) grouped[cat] = { total: 0, count: 0 };
    grouped[cat].total += toAUD(parseFloat(tx.amount ?? "0"), tx.currency);
    grouped[cat].count += 1;
  }

  const result = Object.entries(grouped).map(([category, { total, count }]) => ({
    category,
    total: Math.round(total * 100) / 100,
    count,
    percentage: totalSpend > 0 ? Math.round((total / totalSpend) * 10000) / 100 : 0,
  })).sort((a, b) => b.total - a.total);

  res.json(result);
});

export default router;
