import express from "express";
import { 
  getTasks, 
  createTask, 
  updateTask, 
  deleteTask,
  getRecentTasks,
  getTaskStats 
} from "../controllers/taskController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all routes with authMiddleware
router.use(authMiddleware);

// Base route: /api/tasks

// GET /api/tasks - Get all tasks for the logged-in user
router.get("/", getTasks);

// POST /api/tasks - Create a new task
router.post("/", createTask);

// GET /api/tasks/recent - Get 5 most recent tasks
router.get("/recent", getRecentTasks);

// GET /api/tasks/stats - Get task statistics
router.get("/stats", getTaskStats);

// Task by ID routes
router
  .route("/:id")
  .put(updateTask)     // PUT /api/tasks/:id - Update a task
  .delete(deleteTask); // DELETE /api/tasks/:id - Delete a task

// Update task status
router.put("/:id/status", updateTaskStatus); // PUT /api/tasks/:id/status - Update task status

export default router;
