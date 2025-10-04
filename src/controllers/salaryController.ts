import { Request, Response } from "express";
import { calculateEmployeeSalaryForMonth, calculateSalariesForAll } from "../services/salaryService";
import Employee from "../models/Employee";
import User from "../models/User";

export async function calculateSalaryHandler(req: Request, res: Response) {
  const { month, employeeId } = req.body;
  if (!month) return res.status(400).json({ message: "month required (YYYY-MM)" });

  try {
    if (employeeId) {
      const result = await calculateEmployeeSalaryForMonth(Number(employeeId), month);
      const emp = await Employee.findByPk(Number(employeeId));
      const user = await User.findByPk(emp!.userId);
      return res.json({ ...result, employeeName: user!.name, email: user!.email });
    } else {
      const results = await calculateSalariesForAll(month);
      const enriched = await Promise.all(results.map(async r => {
        const emp = await Employee.findByPk(r.employeeId);
        const user = await User.findByPk(emp!.userId);
        return { ...r, employeeName: user!.name, email: user!.email };
      }));
      return res.json(enriched);
    }
  } catch (err) {
    return res.status(500).json({ message: "Calculation failed", error: (err as Error).message });
  }
}

export async function getSalaryHandler(req: Request, res: Response) {
  const employeeId = Number(req.params.employeeId);
  const month = (req.query.month as string) || new Date().toISOString().slice(0, 7);
  const user = (req as any).user;

  try {
    const emp = await Employee.findByPk(employeeId);
    if (!emp) return res.status(404).json({ message: "Employee not found" });
    if (user.role === "employee" && emp.userId !== user.id) return res.status(403).json({ message: "Forbidden" });

    const result = await calculateEmployeeSalaryForMonth(employeeId, month);
    const owner = await User.findByPk(emp.userId);
    res.json({ ...result, employeeName: owner!.name, email: owner!.email });
  } catch (err) {
    res.status(500).json({ message: "Failed", error: (err as Error).message });
  }
}
