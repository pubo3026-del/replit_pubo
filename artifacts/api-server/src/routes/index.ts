import { Router, type IRouter } from "express";
import healthRouter from "./health";
import postsRouter from "./posts";
import platformsRouter from "./platforms";
import quotesRouter from "./quotes";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/posts", postsRouter);
router.use("/platforms", platformsRouter);
router.use("/quotes", quotesRouter);

export default router;
