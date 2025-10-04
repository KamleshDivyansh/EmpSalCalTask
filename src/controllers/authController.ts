import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User";
import dotenv from "dotenv";
dotenv.config();

const COOKIE_NAME = process.env.COOKIE_NAME || "token";

export async function login(req: Request, res: Response) {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET || "secret", {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    });

    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 7
    });

    res.json({ message: "Logged in", user: { id: user.id, email: user.email, role: user.role, name: user.name } });
}

export async function logout(req: Request, res: Response) {
    res.clearCookie(COOKIE_NAME);
    res.json({ message: "Logged out" });
}

export async function register(req: Request, res: Response) {
    const { email, password, role, name } = req.body;
    if (!email || !password || !name) return res.status(400).json({ message: "Missing fields" });
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: "Email already in use" });
    const hashed = await bcrypt.hash(password, 10);
    const u = await User.create({ email, password: hashed, role: role || "employee", name });
    res.status(201).json({ id: u.id, email: u.email, role: u.role, name: u.name });
}
