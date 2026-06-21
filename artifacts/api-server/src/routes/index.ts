import { Router, type IRouter } from "express";
import healthRouter from "./health";
import assessmentsRouter from "./assessments";
import adminRouter from "./admin";
import questionsRouter from "./questions";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(assessmentsRouter);
router.use(adminRouter);
router.use(questionsRouter);
router.use(settingsRouter);

export default router;
