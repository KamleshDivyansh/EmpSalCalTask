import { Router } from "express";
import { calculateSalaryHandler, getSalaryHandler } from "../controllers/salaryController";
import { authMiddleware, permit } from "../middleware/auth";

const router = Router();

router.post("/calculate", authMiddleware, permit("admin", "hr"), calculateSalaryHandler);
router.get("/:employeeId", authMiddleware, getSalaryHandler);

export default router;
