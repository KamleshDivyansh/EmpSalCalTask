import { Router } from "express";
import { distributePayroll, payrollHistory } from "../controllers/payrollController";
import { authMiddleware, permit } from "../middleware/auth";

const router = Router();

router.post("/distribute", authMiddleware, permit("admin", "hr"), distributePayroll);
router.get("/history", authMiddleware, permit("admin", "hr"), payrollHistory);

export default router;
