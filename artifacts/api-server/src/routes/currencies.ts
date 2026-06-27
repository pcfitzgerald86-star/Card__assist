import { Router } from "express";

const router = Router();

const CURRENCIES = [
  { code: "AUD", name: "Australian Dollar", symbol: "A$", rateToAUD: 1.0, flag: "AU" },
  { code: "USD", name: "US Dollar", symbol: "$", rateToAUD: 1.54, flag: "US" },
  { code: "EUR", name: "Euro", symbol: "€", rateToAUD: 1.68, flag: "EU" },
  { code: "GBP", name: "British Pound", symbol: "£", rateToAUD: 1.97, flag: "GB" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", rateToAUD: 0.0102, flag: "JP" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", rateToAUD: 0.212, flag: "CN" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", rateToAUD: 1.12, flag: "CA" },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$", rateToAUD: 0.89, flag: "NZ" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", rateToAUD: 1.14, flag: "SG" },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$", rateToAUD: 0.197, flag: "HK" },
  { code: "INR", name: "Indian Rupee", symbol: "₹", rateToAUD: 0.0183, flag: "IN" },
  { code: "CHF", name: "Swiss Franc", symbol: "Fr", rateToAUD: 1.73, flag: "CH" },
  { code: "SEK", name: "Swedish Krona", symbol: "kr", rateToAUD: 0.146, flag: "SE" },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", rateToAUD: 0.346, flag: "MY" },
  { code: "THB", name: "Thai Baht", symbol: "฿", rateToAUD: 0.044, flag: "TH" },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ", rateToAUD: 0.42, flag: "AE" },
];

router.get("/", async (req, res) => {
  res.json(CURRENCIES);
});

export default router;
