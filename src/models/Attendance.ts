import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database";
import Employee from "./Employee";

export class Attendance extends Model {
    public id!: number;
    public employeeId!: number;
    public date!: Date;
    public hoursWorked!: number;
}

Attendance.init(
    {
        id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
        employeeId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        date: { type: DataTypes.DATEONLY, allowNull: false },
        hoursWorked: { type: DataTypes.FLOAT, allowNull: false }
    },
    { sequelize, tableName: "attendances", timestamps: true, indexes: [{ fields: ["employeeId", "date"], unique: true }] }
);

Attendance.belongsTo(Employee, { foreignKey: "employeeId", as: "employee" });
Employee.hasMany(Attendance, { foreignKey: "employeeId", as: "attendances" });

export default Attendance;
