/**
 * controllers/client.controller.js — Client (organisation) creation.
 *
 * A "client" is a tenant/organisation. Users join one via its organisationCode.
 * Only admins reach this handler (see client.routes.js).
 */
import { prisma } from "../lib/prisma.js";
import generateOrgCode from "../utils/generateOrgCode.js";

/**
 * POST /api/clients/add-client — Create a new client organisation.
 * Generates a guaranteed-unique organisationCode by regenerating on collision.
 */
export const createClient = async (req, res) => {
    const { name } = req.body;

    try {
        // Validate input presence.
        if (!name) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        // Don't allow two organisations with the same name.
        const existingClient = await prisma.client.findFirst({
            where: { name: name }
        });

        if (existingClient) {
            return res.status(409).json({ error: "Client organization already exists" });
        }

        // Generate a code, then keep regenerating until it doesn't already exist.
        // The generator is random, so collisions are rare but must be handled.
        let organisationCode = generateOrgCode();
        let isUnique = false;

        while (!isUnique) {
            const clientWithCode = await prisma.client.findUnique({
                where: { organisationCode: organisationCode }
            });
            if (clientWithCode) {
                organisationCode = generateOrgCode();
            } else {
                isUnique = true;
            }
        }

        const newClient = await prisma.client.create({
            data: {
                name: name,
                organisationCode: organisationCode
            }
        });

        return res.status(201).json({
            message: "Client organization created successfully",
            client: {
                id: newClient.id,
                name: newClient.name,
                organisationCode: newClient.organisationCode
            }
        });
    }
    catch (error) {
        // Unexpected DB/system failure.
        return res.status(500).json({ error: error.message });
    }
};
