import { Router } from "express";
import { markAttendance } from "../controllers/attendanceController";
import { authMiddleware, permit } from "../middleware/auth";

const router = Router();

router.post("/mark", authMiddleware, permit("employee"), markAttendance);

export default router;
