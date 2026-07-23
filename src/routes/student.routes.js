/**
 * routes/student.routes.js — Student CRUD endpoints.
 *
 * Mounted at /api/students in server.js.
 * router.use(authenticateToken) means every route requires a valid token;
 * there is no role gate, so any logged-in user may manage students within
 * their own client (admins can cross clients via ?targetClient — see controller).
 */
import express from "express";
import { authenticateToken } from "../middleware/requireAuth.js";
import {
    addStudent,
    getAllStudents,
    getStudent,
    updateStudent,
    deleteStudent
} from "../controllers/student.controller.js";

const router = express.Router();

// Every student route requires authentication.
router.use(authenticateToken);

router.post("/add-student", addStudent);
router.get("/all-students", getAllStudents);
router.get("/get/specific-student/:reg_no", getStudent);
router.put("/update/specific-student/:reg_no", updateStudent);
router.delete("/delete/specific-student/:reg_no", deleteStudent);

export default router;
