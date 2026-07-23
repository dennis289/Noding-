/**
 * controllers/provision.controller.js — Admin provisioning of clients.
 *
 * "Provisioning" = an admin creating a whole client organisation together with
 * its first user in one atomic step, plus read/rename of existing clients.
 * All routes here are admin-only (see provision.routes.js).
 *
 * Compare with client.controller.js, which only creates the client and also
 * assigns an organisationCode. These two paths overlap and could be unified
 * later; kept separate for now to preserve existing behavior.
 */
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";

/**
 * POST /api/admin/provision-client
 * Creates a client AND its first user inside a single transaction, so a
 * failure to create the user rolls back the client (no orphaned client).
 */
export const provisionClient = async (req, res) => {
    const { clientName, user_name, user_password, user_email } = req.body;

    if (!clientName || !user_password || !user_email) {
        return res.status(400).json("Missing required fields");
    }

    // Pre-check for an existing client of the same name.
    // MAINTAINER NOTE: this catch only logs and then falls through to creation —
    // it does NOT stop the request on a real DB error. The unique constraint in
    // the transaction below is the actual safety net.
    try {
        const client = await prisma.client.findUnique({
            where: { name: clientName }
        });
        if (client) {
            return res.status(409).json("Client already exists");
        }
    } catch (error) {
        console.log("Create the new client");
    }

    try {
        // $transaction: both creates succeed together or neither is committed.
        const result = await prisma.$transaction(async (tx) => {
            const newClient = await tx.client.create({
                data: { name: clientName }
            });
            const hashedPassword = await bcrypt.hash(user_password, 10);

            const newClientUser = await tx.user.create({
                data: {
                    name: user_name,
                    email: user_email,
                    password: hashedPassword,
                    role: "user",
                    clientId: newClient.id
                }
            });
            return { newClient, newClientUser };
        });
        res.status(201).json({
            message: "Client created successfully",
            client: { id: result.newClient.id, name: result.newClient.name },
            // Named admin_user for the response, though role above is "user".
            admin_user: {
                id: result.newClientUser.id,
                email: result.newClientUser.email,
                name: result.newClientUser.name
            }
        });
    }
    catch (error) {
        res.status(400).json(error.message);
    }
};

/**
 * GET /api/admin/obtain-client — List every client.
 */
export const getClients = async (req, res) => {
    try {
        const clients = await prisma.client.findMany();
        res.status(200).json(clients);
    }
    catch (error) {
        res.status(400).json(error.message);
    }
};

/**
 * GET /api/admin/obtain-client/:id — Fetch a single client by numeric id.
 */
export const getClient = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const client = await prisma.client.findUnique({
            where: { id }
        });
        res.status(200).json(client);
    }
    catch (error) {
        res.status(400).json(error.message);
    }
};

/**
 * PUT /api/admin/provision-client/:id — Rename an existing client.
 *
 * MAINTAINER NOTE: unlike getClient above, this does not parseInt(id). If the
 * Client.id column is an Int, Prisma will reject the string — add
 * `const id = parseInt(req.params.id)` if you hit that error.
 */
export const updateClient = async (req, res) => {
    const id = req.params.id;
    const { name } = req.body;
    try {
        const client = await prisma.client.update({
            where: { id },
            data: { name }
        });
        res.status(200).json(client);
    }
    catch (error) {
        res.status(400).json(error.message);
    }
};
