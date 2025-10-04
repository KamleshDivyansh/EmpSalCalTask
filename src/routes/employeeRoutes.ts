import { Router } from "express";
import { createEmployee, getEmployee } from "../controllers/employeeController";
import { authMiddleware, permit } from "../middleware/auth";

const router = Router();

router.post("/", authMiddleware, permit("admin", "hr"), createEmployee);
router.get("/:id", authMiddleware, getEmployee);

export default router;
