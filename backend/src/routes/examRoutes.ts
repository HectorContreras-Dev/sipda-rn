import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import { listExams, saveExamResult } from "../controllers/examController";

const router = Router();

router.use(authMiddleware);

router.get("/", listExams);
router.post("/:type/results", saveExamResult);

export default router;