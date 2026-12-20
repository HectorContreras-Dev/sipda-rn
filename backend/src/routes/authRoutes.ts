import { Router } from "express";
import { register, login, me, updateMe, deleteAccount } from "../controllers/authController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authMiddleware, me);
router.delete("/me", authMiddleware, deleteAccount);
router.patch("/me", authMiddleware, updateMe);

export default router;