import { prisma } from "../db.js";
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { authenticateToken, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateToken, authorizeRoles('admin'));

router.post("/provision-client", async (req,res) =>{
    const {clientName, user_name, user_password, user_email} = req.body;

    if(!clientName || !user_password || !user_email){
        return res.status(400).json("Missing required fields");
    }
    
    try{
        const client = await prisma.client.findUnique({
            where: {name: clientName}
        })
        if (client){
            return res.status(409).json("Client already exists");
        }
    } catch(error){
     console.log("Creating the new client");   
    }

    try{
        const result = await prisma.$transaction(async (tx) => {

            // create new client
            const newClient = await tx.client.create({
                data: { name: clientName}
            })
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
            return {newClient, newClientUser};
        })
        res.status(201).json({message: "Client created successfully",
             client: { id: result.newClient.id, name: result.newClient.name},
             admin_user:
             {
                 id: result.newClientUser.id,
                 email: result.newClientUser.email,
                 name: result.newClientUser.name
             }
            })
    }
    catch(error){
        res.status(400).json(error.message)
    }
})

export default router
