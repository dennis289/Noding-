// routes/clients.js
import express from 'express';
import { prisma } from '../db.js';
// Import your custom gatekeepers
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

// 1. Stack the protective middlewares right at the front gate
router.post("/add-client", authorizeRoles('admin'), async (req, res) => {
    const { name } = req.body;

    try {
        // 2. Validate input presence
        if (!name) {
            return res.status(400).json({ error: "Missing required fields" });
        }
        
        // 3. Verify uniqueness on the CLIENT model, not students
        const existingClient = await prisma.client.findFirst({
            where: { name: name }
        });

        if (existingClient) {
            return res.status(409).json({ error: "Client organization already exists" });
        }

        // 4. Create the new independent Client record
        const newClient = await prisma.client.create({
            data: {
                name: name
            }
        });

        // 5. Return success
        return res.status(201).json(newClient);
    }
    catch (error) {
        // Catch system/database anomalies safely
        return res.status(500).json({ error: error.message });
    }
});

export default router;