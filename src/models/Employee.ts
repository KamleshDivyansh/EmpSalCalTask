import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database";
import User from "./User";

export class Employee extends Model {
    public id!: number;
    public userId!: number;
    public basicSalary!: number;
    public hra!: number;
    public allowances!: number;
    public otherDeductions!: number;
}

Employee.init(
    {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            autoIncrement: true,
            primaryKey: true
        },
        userId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
            unique: true
        },
        basicSalary: {
            type: DataTypes.FLOAT,
            allowNull: false
        },
        hra: {
            type: DataTypes.FLOAT,
            defaultValue: 0
        },
        allowances: {
            type: DataTypes.FLOAT,
            defaultValue: 0
        },
        otherDeductions: {
            type: DataTypes.FLOAT,
            defaultValue: 0
        }
    },
    {
        sequelize,
        tableName: "employees",
        timestamps: true
    }
);

Employee.belongsTo(User, {
    foreignKey: "userId",
    as: "user"
});
User.hasOne(Employee, {
    foreignKey: "userId",
    as: "employee"
});

export default Employee;
