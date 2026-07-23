/**
 * controllers/student.controller.js — Student CRUD logic.
 *
 * Every handler runs behind authenticateToken (see student.routes.js), so
 * req.user is always present here. Regular users act within their own client
 * (req.user.clientId); admins may target another client via the
 * ?targetClient=<id> query param ("admin context switching").
 */
import { prisma } from "../lib/prisma.js";

/**
 * POST /api/students/add-student — Create a student.
 * reg_no is unique, so a duplicate returns 409.
 */
export const addStudent = async (req, res) => {
    const { name, surname, reg_no, course, phone } = req.body;

    try {
        if (!name || !reg_no || !phone) {
            return res.status(400).json("Missing required fields");
        }

        const student_reg = await prisma.student.findUnique({
            where: { reg_no }
        });

        if (student_reg) {
            return res.status(409).json("student already exists");
        }
        // Default: attach the student to the caller's own client.
        let targetClientId = req.user.clientId;

        // Admins may add students to a specific client via ?targetClient=<id>.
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
                // Links the student to the creating user (and, through them, the client).
                user: {
                    connect: { id: req.user.id }
                }
            }
        });
        res.status(201).json(student);
    }
    catch (error) {
        res.status(400).json(error.message);
    }
};

/**
 * GET /api/students/all-students — List students in the caller's client
 * (or in ?targetClient=<id> when an admin overrides it).
 */
export const getAllStudents = async (req, res) => {
    try {
        let queryClientId = req.user.clientId;

        // Admin context switching (see file header).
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
};

/**
 * GET /api/students/get/specific-student/:reg_no — Fetch one student by reg_no.
 */
export const getStudent = async (req, res) => {
    const reg_no = req.params.reg_no;
    try {
        const student = await prisma.student.findUnique({
            where: { reg_no }
        });
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json(error.message);
    }
};

/**
 * PUT /api/students/update/specific-student/:reg_no — Update mutable fields
 * (name, surname, course, phone). reg_no itself is not changed.
 */
export const updateStudent = async (req, res) => {
    const reg_no = req.params.reg_no;
    // Confirm the student exists before attempting the update.
    const specific_student = await prisma.student.findUnique({
        where: { reg_no }
    });
    if (!specific_student) {
        return res.status(404).json("Student with that registration does not exist");
    }
    const { name, surname, course, phone } = req.body;
    try {
        const student = await prisma.student.update({
            where: { reg_no },
            data: {
                name,
                surname,
                course,
                phone
            }
        });
        res.status(200).json(student);
    }
    catch (error) {
        res.status(400).json(error.message);
    }
};

/**
 * DELETE /api/students/delete/specific-student/:reg_no — Remove a student.
 */
export const deleteStudent = async (req, res) => {
    const reg_no = req.params.reg_no;
    try {
        const specific_student = await prisma.student.findUnique({
            where: { reg_no }
        });
        if (!specific_student) {
            return res.status(404).json("Student with that registration does not exist");
        }
        await prisma.student.delete({
            where: { reg_no }
        });
        res.status(200).json("Successfully deleted student");
    } catch (error) {
        res.status(400).json(error.message);
    }
};
