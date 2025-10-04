import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";
import dotenv from "dotenv";
dotenv.config();

interface TokenPayload {
    userId: number;
    role: string;
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
        const token = req.cookies?.[process.env.COOKIE_NAME || "token"];
        if (!token) return res.status(401).json({ message: "Not authenticated" });
        const payload = jwt.verify(token, process.env.JWT_SECRET || "secret") as TokenPayload;
        const user = await User.findByPk(payload.userId);
        if (!user) return res.status(401).json({ message: "User not found" });
        (req as any).user = { id: user.id, role: user.role, name: user.name, email: user.email };
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid token", error: (err as Error).message });
    }
}

export function permit(...allowedRoles: string[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;
        if (!user) return res.status(401).json({ message: "Unauthenticated" });
        if (!allowedRoles.includes(user.role)) {
            return res.status(403).json({ message: "Forbidden" });
        }
        next();
    };
}
