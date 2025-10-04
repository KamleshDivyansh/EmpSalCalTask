import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database";

export interface IUser {
    id?: number;
    email: string;
    password: string;
    role: "admin" | "hr" | "employee";
    name: string;
}

export class User extends Model<IUser> implements IUser {
    public id!: number;
    public email!: string;
    public password!: string;
    public role!: "admin" | "hr" | "employee";
    public name!: string;
}

User.init(
    {
        id: { 
            type: DataTypes.INTEGER.UNSIGNED, 
            autoIncrement: true, 
            primaryKey: true 
        },
        email: { 
            type: DataTypes.STRING, 
            allowNull: false, 
            unique: true 
        },
        password: { 
            type: DataTypes.STRING, 
            allowNull: false 
        },
        role: { 
            type: DataTypes.ENUM("admin", "hr", "employee"), 
            allowNull: false, 
            defaultValue: "employee" 
        },
        name: { 
            type: DataTypes.STRING, 
            allowNull: false 
        }
    },
    { 
        sequelize, 
        tableName: "users", 
        timestamps: true 
    }
);

export default User;
