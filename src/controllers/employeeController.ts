import { Request, Response } from "express";
import Employee from "../models/Employee";
import User from "../models/User";

export async function createEmployee(req: Request, res: Response) {
    const { userId, basicSalary, hra, allowances, otherDeductions } = req.body;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const emp = await Employee.create({
        userId,
        basicSalary: Number(basicSalary),
        hra: Number(hra || 0),
        allowances: Number(allowances || 0),
        otherDeductions: Number(otherDeductions || 0)
    });

    res.status(201).json(emp);
}

export async function getEmployee(req: Request, res: Response) {
    const id = Number(req.params.id);
    const user = (req as any).user;
    const employee = await Employee.findByPk(id, { include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }] });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    if (user.role === "employee") {
        if (employee.userId !== user.id) {
            return res.status(403).json({ message: "Forbidden" });
        }
    }
    res.json(employee);
}
