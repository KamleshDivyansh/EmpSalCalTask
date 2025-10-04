import { Op } from "sequelize";
import Employee from "../models/Employee";
import Attendance from "../models/Attendance";
import { getWorkingDaysInMonth } from "../utils/dateUtils";

const TAX_SLABS = [
    { upTo: 25000, rate: 0 },
    { upTo: 50000, rate: 0.05 },
    { upTo: 100000, rate: 0.1 },
    { upTo: Infinity, rate: 0.2 }
];

function calculateTax(grossMonthly: number): number {
    let remaining = grossMonthly;
    let prevLimit = 0;
    let tax = 0;
    for (const slab of TAX_SLABS) {
        const slabCap = slab.upTo;
        const taxableInSlab = Math.max(0, Math.min(remaining, slabCap - prevLimit));
        if (taxableInSlab <= 0) {
            prevLimit = slabCap;
            continue;
        }
        tax += taxableInSlab * slab.rate;
        remaining -= taxableInSlab;
        prevLimit = slabCap;
        if (remaining <= 0) break;
    }
    return Number(tax.toFixed(2));
}

export async function calculateEmployeeSalaryForMonth(employeeId: number, month: string) {
    const [yearStr, monthStr] = month.split("-");
    const year = Number(yearStr);
    const m = Number(monthStr);

    const employee = await Employee.findByPk(employeeId);
    if (!employee) throw new Error("Employee not found");

    const grossSalary = Number(employee.basicSalary) + Number(employee.hra) + Number(employee.allowances);
    const pf = Number((employee.basicSalary * 0.12).toFixed(2));

    const workingDaysDates = getWorkingDaysInMonth(year, m);
    const workingDaysCount = workingDaysDates.length;

    const from = `${month}-01`;
    const to = new Date(year, m, 0).toISOString().slice(0, 10);

    const attendances = await Attendance.findAll({
        where: {
            employeeId,
            date: {
                [Op.between]: [from, to]
            }
        }
    });

    let fullDays = 0;
    let halfDays = 0;

    const attendMap: Record<string, number> = {};
    attendances.forEach(a => {
        const d = (a.getDataValue("date") as string);
        const hrs = a.getDataValue("hoursWorked") as number;
        attendMap[d] = hrs;
    });

    for (const d of workingDaysDates) {
        const key = d.toISOString().slice(0, 10);
        const hrs = attendMap[key];
        if (hrs === undefined) {
            continue;
        }
        if (hrs < 8) halfDays += 1;
        else fullDays += 1;
    }

    const dailyWage = Number((grossSalary / workingDaysCount).toFixed(2));
    const fullDaySalary = dailyWage;
    const halfDaySalary = Number((dailyWage / 2).toFixed(2));

    const totalSalaryBeforeDeductions =
        Number((fullDays * fullDaySalary + halfDays * halfDaySalary).toFixed(2));

    const tax = calculateTax(totalSalaryBeforeDeductions);

    const netSalary = Number(
        (
            totalSalaryBeforeDeductions -
            tax -
            pf -
            (employee.otherDeductions || 0)
        ).toFixed(2)
    );

    return {
        employeeId,
        month,
        grossSalary,
        pf,
        tax,
        workingDaysCount,
        fullDays,
        halfDays,
        dailyWage,
        fullDaySalary,
        halfDaySalary,
        totalSalaryBeforeDeductions,
        otherDeductions: Number(employee.otherDeductions || 0),
        netSalary
    };
}

export async function calculateSalariesForAll(month: string) {
    const all = await Employee.findAll();
    const results = [];
    for (const e of all) {
        const r = await calculateEmployeeSalaryForMonth(e.id, month);
        results.push(r);
    }
    return results;
}
