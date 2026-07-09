import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";

const router = express.Router();

router.post("/create/user", async(req, res) => {
    const {name, email, password, phone, role} = req.body ?? {};
    if (!email || !password){
        return res.status(400).json("Email and password are required")
    }
    const existing_user = await prisma.user.findUnique({
        where:{email}
    })
    if(existing_user){
        return res.status(409).json("User already exists")
    }
    const hashed_password = await bcrypt.hash(password, 10);

    try{
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashed_password,  
                role : "user"
            }
        })
        res.status(201).json({message: "User created successfully", user: { id: user.id, email: user.email}})
    }
    catch(error){
        res.status(400).json(error.message)
    }
})

router.post("/login", async(req, res) => {
    const {email, password} = req.body ?? {};
    if (!email || !password){
        return res.status(400).json("Email and password are required")
    }
    try{
        const user = await prisma.user.findUnique({
        where:{email}
    })
    if(!user){
        return res.status(404).json({ error:"User not found"})
    }
    const validatePassword = await bcrypt.compare(password, user.password)
    if(!validatePassword){
        return res.status(401).json({ error:"Invalid password"})
    }
    const token = jwt.sign({id: user.id, email: user.email, role: user.role}, process.env.JWT_TOKEN, {expiresIn: "2h"})
    res.status(200).json({message: "User logged in successfully", token})
    } catch(error){
        res.status(400).json(error.message)
    }
    
    
})

export default router