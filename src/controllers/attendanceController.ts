import { Request, Response } from "express";
import Attendance from "../models/Attendance";
import Employee from "../models/Employee";

export async function markAttendance(req: Request, res: Response) {
    const user = (req as any).user;
    const { date, hoursWorked } = req.body;

    const employee = await Employee.findOne({ where: { userId: user.id } });
    if (!employee) return res.status(404).json({ message: "Employee profile not found" });

    try {
        const [att, created] = await Attendance.findOrCreate({
            where: { employeeId: employee.id, date },
            defaults: { employeeId: employee.id, date, hoursWorked: Number(hoursWorked) }
        });
        if (!created) {
            att.set("hoursWorked", Number(hoursWorked));
            await att.save();
        }
        res.json(att);
    } catch (err) {
        res.status(400).json({ message: "Could not mark attendance", error: (err as Error).message });
    }
}
