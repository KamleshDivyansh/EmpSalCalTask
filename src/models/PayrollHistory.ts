import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database";

export class PayrollHistory extends Model {
    public id!: number;
    public month!: string;
    public totalPayout!: number;
    public detailJson!: string;
}

PayrollHistory.init(
    {
        id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
        month: { type: DataTypes.STRING, allowNull: false },
        totalPayout: { type: DataTypes.FLOAT, allowNull: false },
        detailJson: { type: DataTypes.TEXT("long"), allowNull: false }
    },
    { sequelize, tableName: "payroll_histories", timestamps: true, indexes: [{ fields: ["month"] }] }
);

export default PayrollHistory;
