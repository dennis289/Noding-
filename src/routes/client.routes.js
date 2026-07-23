/**
 * routes/client.routes.js — Client organisation endpoints (admin only).
 *
 * Mounted at /api/clients in server.js.
 * router.use(authenticateToken) guards every route; each route additionally
 * requires the 'admin' role.
 */
import express from "express";
import { authenticateToken, authorizeRoles } from "../middleware/requireAuth.js";
import { createClient } from "../controllers/client.controller.js";

const router = express.Router();

// Must be logged in for anything in this router.
router.use(authenticateToken);

// POST /api/clients/add-client — admins only.
router.post("/add-client", authorizeRoles("admin"), createClient);

export default router;
