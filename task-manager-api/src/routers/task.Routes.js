import express from "express";
import {
    createTask,
    getTask,
    getTasks,
    updateTask,
    deleteTask,
} from "../controllers/taskController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

//Because every single task route requires the user to be logged in, we can apply the `proctect` middleware to all routes at once alike this:
router.use(protect);
//now define the routes
router.route("/").get(getTasks).post(createTask);
router.route("/").get(getTask).put(updateTask).delete(deleteTask);

export default router;