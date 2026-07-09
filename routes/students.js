import { prisma } from "../db.js";
import express from "express";
import jwt from "jsonwebtoken";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateToken);

router.post("/add-student", async(req, res) =>{
    const {name, surname, reg_no, course, phone} = req.body;

    try{
        if (!name || !reg_no || !phone){
            return res.status(400).json("Missing required fields")
        }
        
        const student_reg = await prisma.student.findUnique({
            where: {reg_no}
        })

        if (student_reg){
            return res.status(409).json("student already exists")
        }
        let targetClientId = req.user.clientId;

        // Admin Context Switching (so admins can add students to specific schools)
        if (req.user.role === "admin" && req.query.targetClient) {
            targetClientId = parseInt(req.query.targetClient);
        }
        
        const student = await prisma.student.create({
          data: {
            name,
            surname,
            reg_no,
            course,
            phone,
            user: {
              connect: { id: req.user.id }
            }
          }
        })
        res.status(201).json(student)
    }
    catch(error){
        res.status(400).json(error.message)
    }
})

router.get("/all-students", async(req, res) => {
    try {
        let queryClientId = req.user.clientId;

        // Admin Context Switching
        if (req.user.role === "admin" && req.query.targetClient) {
            queryClientId = parseInt(req.query.targetClient);
        }

        const students = await prisma.student.findMany({
            where: { clientId: queryClientId }
        });

        return res.status(200).json(students);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

router.get("/get/specific-student/:reg_no", async(req, res) => {
    const reg_no = req.params.reg_no;
    try{
        // get request for specific student
        const student = await prisma.student.findUnique({
            where: {reg_no}
        })
        res.status(200).json(student)

    } catch(error){
        res.status(400).json(error.message)
    }
})

router.put("/update/specific-student/:reg_no", async(req, res) =>{
    // Upddating the details of a single student
    const reg_no = req.params.reg_no;
    const specific_student = await prisma.student.findUnique({
        where: {reg_no}
    })
    if (!specific_student){
        return res.status(404).json("Student with that registration does not exist")
    }
    const {name, surname, course, phone} = req.body;
    try{
        const student = await prisma.student.update({
            where: {reg_no},
            data: {
                name,
                surname,
                course,
                phone
            }
        })
        res.status(200).json(student)
    }
    catch(error){
        res.status(400).json(error.message)
    }
})

router.delete("/delete/specific-student/:reg_no", async(req, res) =>{
    const reg_no = req.params.reg_no;
    try{
        const specific_student = await prisma.student.findUnique({
            where: {reg_no}
        })
        if(!specific_student){
            return res.status(404).json("Student with that registration does not exist")
        }
        const student = await prisma.student.delete({
            where:{reg_no}
        })
        res.status(200).json("Successfully deleted student")
    } catch(error){
        res.status(400).json(error.message)
    }

})


// api/update/specific-student/:reg_no
export default router
