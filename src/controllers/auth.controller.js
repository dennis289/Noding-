/**
 * controllers/auth.controller.js — Registration & login logic.
 *
 * These handlers are public (no auth middleware in auth.routes.js): they are
 * how a user obtains a token in the first place.
 */
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";

/**
 * POST /api/auth/create/user — Register a new user.
 * Requires email, password and the organisationCode of the client to join.
 *
 * MAINTAINER NOTE: the client lookup below runs but its result is never used —
 * the created user is NOT linked to `client` (no clientId is set) and an
 * invalid organisationCode is not rejected. If registration is meant to attach
 * the user to that client, add `clientId: client.id` to the create() data and
 * return 404 when `client` is null.
 */
export const register = async (req, res) => {
    const { name, email, password, phone, role, organisationCode } = req.body ?? {};
    if (!email || !password || !organisationCode) {
        return res.status(400).json("Email, password and organisation code are required");
    }

    // Look up the client the user is trying to join (see note above).
    const client = await prisma.client.findUnique({
        where: { organisationCode: organisationCode.trim() }
    });
    // Reject duplicate accounts (email is unique).
    const existing_user = await prisma.user.findUnique({
        where: { email }
    });
    if (existing_user) {
        return res.status(409).json("User already exists");
    }
    // Never store the raw password — hash it with bcrypt (cost factor 10).
    const hashed_password = await bcrypt.hash(password, 10);

    try {
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashed_password,
                // Role is hard-coded to "user"; any `role` sent by the client is ignored
                // so callers can't self-assign "admin".
                role: "user"
            }
        });
        // Return only safe fields — never echo the password hash back.
        res.status(201).json({ message: "User created successfully", user: { id: user.id, email: user.email } });
    }
    catch (error) {
        res.status(400).json(error.message);
    }
};

/**
 * POST /api/auth/login — Verify credentials and issue a JWT.
 * The token encodes { id, email, role } and expires in 2 hours; it is what
 * authenticateToken later verifies on protected routes.
 */
export const login = async (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
        return res.status(400).json("Email and password are required");
    }
    try {
        const user = await prisma.user.findUnique({
            where: { email }
        });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        // Compare the plaintext attempt against the stored bcrypt hash.
        const validatePassword = await bcrypt.compare(password, user.password);
        if (!validatePassword) {
            return res.status(401).json({ error: "Invalid password" });
        }
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_TOKEN,
            { expiresIn: "2h" }
        );
        res.status(200).json({ message: "User logged in successfully", token });
    } catch (error) {
        res.status(400).json(error.message);
    }
};
