/**
 * routes/provision.routes.js — Admin client-provisioning endpoints.
 *
 * Mounted at /api/admin in server.js.
 * The single router.use() below applies BOTH guards to every route: the caller
 * must be authenticated AND have the 'admin' role.
 */
import express from "express";
import { authenticateToken, authorizeRoles } from "../middleware/requireAuth.js";
import {
    provisionClient,
    getClients,
    getClient,
    updateClient
} from "../controllers/provision.controller.js";

const router = express.Router();

// Auth + admin role required for everything in this router.
router.use(authenticateToken, authorizeRoles("admin"));

router.post("/provision-client", provisionClient);     // create client + first user
router.get("/obtain-client", getClients);              // list all clients
router.get("/obtain-client/:id", getClient);           // get one client
router.put("/provision-client/:id", updateClient);     // rename a client

export default router;
