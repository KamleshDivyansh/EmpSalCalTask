export function getWorkingDaysInMonth(year: number, month: number): Date[] {
    const dates: Date[] = [];
    const d = new Date(year, month - 1, 1);
    while (d.getMonth() === month - 1) {
        const day = d.getDay();
        if (day !== 0 && day !== 6) {
            dates.push(new Date(d));
        }
        d.setDate(d.getDate() + 1);
    }
    return dates;
}
