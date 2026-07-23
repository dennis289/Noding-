/**
 * routes/auth.routes.js — Public authentication endpoints.
 *
 * Mounted at /api/auth in server.js. No auth middleware here on purpose:
 * these routes are how a user gets a token.
 */
import express from "express";
import { register, login } from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/create/user", register); // POST /api/auth/create/user
router.post("/login", login);          // POST /api/auth/login

export default router;
