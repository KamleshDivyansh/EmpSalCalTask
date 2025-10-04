import { Request, Response } from "express";
import { calculateSalariesForAll } from "../services/salaryService";
import PayrollHistory from "../models/PayrollHistory";

export async function distributePayroll(req: Request, res: Response) {
    const { month } = req.body;
    if (!month) return res.status(400).json({ message: "month required (YYYY-MM)" });

    try {
        const results = await calculateSalariesForAll(month);
        let total = 0;
        const perEmployee = results.map(r => {
            total += r.netSalary;
            return {
                employeeId: r.employeeId,
                netSalary: r.netSalary,
                grossSalary: r.grossSalary,
                tax: r.tax,
                pf: r.pf,
                details: r
            };
        });

        const rec = await PayrollHistory.create({
            month,
            totalPayout: Number(total.toFixed(2)),
            detailJson: JSON.stringify(perEmployee)
        });

        return res.json({ message: "Payroll distributed (recorded)", payrollId: rec.id, totalPayout: rec.totalPayout });
    } catch (err) {
        return res.status(500).json({ message: "Payroll failed", error: (err as Error).message });
    }
}

export async function payrollHistory(req: Request, res: Response) {
    const month = req.query.month as string | undefined;
    const where: any = {};
    if (month) where.month = month;
    const recs = await PayrollHistory.findAll({ where, order: [["createdAt", "DESC"]] });
    res.json(recs.map(r => ({ id: r.id, month: r.month, totalPayout: r.totalPayout, details: JSON.parse(r.detailJson) })));
}
