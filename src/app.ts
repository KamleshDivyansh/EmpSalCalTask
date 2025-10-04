import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import sequelize from "./config/database";
import { User } from "./models/User";
import { Employee } from "./models/Employee";
import { Attendance } from "./models/Attendance";
import { PayrollHistory } from "./models/PayrollHistory";

import authRoutes from "./routes/authRoutes";
import employeeRoutes from "./routes/employeeRoutes";
import attendanceRoutes from "./routes/attendanceRoutes";
import salaryRoutes from "./routes/salaryRoutes";
import payrollRoutes from "./routes/payrollRoutes";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRoutes);
app.use("/employees", employeeRoutes);
app.use("/attendance", attendanceRoutes);
app.use("/salary", salaryRoutes);
app.use("/payroll", payrollRoutes);

app.get("/", (req, res) => res.json({ status: "ok" }));

export async function initDb() {
    try {
        await sequelize.authenticate();
        console.log("DB OK");
        await sequelize.sync({ alter: true });
        console.log("DB synced");
        const admin = await User.findOne({ where: { role: "admin" } });
        if (!admin) {
            const bcrypt = await import("bcrypt");
            const hashed = await bcrypt.hash("admin123", 10);
            await User.create({ email: "admin@company.com", password: hashed, role: "admin", name: "Admin" });
            console.log("Created default admin (admin@company.com / admin123)");
        }
    } catch (err) {
        console.error("DB init failed", err);
        process.exit(1);
    }
}

export default app;
