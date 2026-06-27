import { Router, type IRouter } from "express";
import healthRouter from "./health";
import cardsRouter from "./cards";
import accountsRouter from "./accounts";
import transactionsRouter from "./transactions";
import currenciesRouter from "./currencies";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/cards", cardsRouter);
router.use("/accounts", accountsRouter);
router.use("/transactions", transactionsRouter);
router.use("/currencies", currenciesRouter);
router.use("/dashboard", dashboardRouter);

export default router;
