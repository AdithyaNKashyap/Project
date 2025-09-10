import pool from "../config/db.js";

// Helper function to convert snake_case to camelCase
const toCamel = (data) => {
  if (!data) return data;
  
  if (Array.isArray(data)) {
    return data.map(item => toCamel(item));
  }
  
  if (typeof data === 'object') {
    return Object.entries(data).reduce((acc, [key, value]) => {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      acc[camelKey] = toCamel(value);
      return acc;
    }, {});
  }
  
  return data;
};

// Helper function to convert camelCase to snake_case
const toSnake = (data) => {
  if (!data) return data;
  
  if (Array.isArray(data)) {
    return data.map(item => toSnake(item));
  }
  
  if (typeof data === 'object') {
    return Object.entries(data).reduce((acc, [key, value]) => {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      acc[snakeKey] = toSnake(value);
      return acc;
    }, {});
  }
  
  return data;
};

// Validate priority value
const isValidPriority = (priority) => {
  return ['low', 'medium', 'high'].includes(priority);
};

// Common error response
const errorResponse = (res, status, message, error = null) => {
  const response = { success: false, message };
  if (error) response.error = error.message;
  return res.status(status).json(response);
};

// Get all tasks for the authenticated user
export async function getTasks(req, res) {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT 
         id, 
         title, 
         description, 
         status, 
         priority, 
         due_date AS dueDate, 
         created_at AS createdAt 
       FROM tasks 
       WHERE user_id = ? 
       ORDER BY created_at DESC`,
      [userId]
    );
    res.json({ success: true, data: toCamel(rows) });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    errorResponse(res, 500, 'Failed to fetch tasks', error);
  }
}

export async function createTask(req, res) {
  try {
    const userId = req.user.id;
    const { title, description, priority = 'medium', dueDate } = req.body;

    // Validate required fields
    if (!title) {
      return errorResponse(res, 400, 'Title is required');
    }
    if (!dueDate) {
      return errorResponse(res, 400, 'Due date is required');
    }

    // Validate priority
    if (priority && !isValidPriority(priority)) {
      return errorResponse(
        res, 
        400, 
        "Invalid priority. Must be 'low', 'medium', or 'high'"
      );
    }

    const [result] = await pool.query(
      `INSERT INTO tasks 
       (title, description, priority, due_date, user_id, status) 
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [
        title,
        description || null,
        priority,
        dueDate,
        userId
      ]
    );

    const [newTask] = await pool.query(
      `SELECT 
         id, 
         title, 
         description, 
         status, 
         priority, 
         due_date AS dueDate, 
         created_at AS createdAt 
       FROM tasks 
       WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({ 
      success: true, 
      data: toCamel(newTask[0]) 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

export async function updateTask(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const updateData = toSnake(req.body);

    // Verify task exists and belongs to user
    const [existingTask] = await pool.query(
      `SELECT * FROM tasks WHERE id = ? AND user_id = ?`,
      [id, userId]
    );

    if (!existingTask.length) {
      return errorResponse(res, 404, 'Task not found');
    }

    // Validate priority if provided
    if (updateData.priority && !isValidPriority(updateData.priority)) {
      return errorResponse(
        res, 
        400, 
        "Invalid priority. Must be 'low', 'medium', or 'high'"
      );
    }

    // Build dynamic update query
    const updates = [];
    const params = [];
    const validFields = ['title', 'description', 'status', 'priority', 'due_date'];

    validFields.forEach(field => {
      if (field in updateData) {
        updates.push(`${field} = ?`);
        params.push(updateData[field]);
      }
    });

    if (updates.length === 0) {
      return errorResponse(res, 400, 'No valid fields provided for update');
    }

    params.push(id, userId);

    await pool.query(
      `UPDATE tasks 
       SET ${updates.join(', ')} 
       WHERE id = ? AND user_id = ?`,
      params
    );

    // Return the updated task
    const [updatedTask] = await pool.query(
      `SELECT 
         id, 
         title, 
         description, 
         status, 
         priority, 
         due_date AS dueDate, 
         created_at AS createdAt 
       FROM tasks 
       WHERE id = ?`,
      [id]
    );

    res.json({ 
      success: true, 
      data: toCamel(updatedTask[0]) 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
}

export async function deleteTask(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Verify task exists and belongs to user
    const [existingTask] = await pool.query(
      `SELECT * FROM tasks WHERE id = ? AND user_id = ?`,
      [id, userId]
    );

    if (!existingTask.length) {
      return errorResponse(res, 404, 'Task not found');
    }

    await pool.query(
      `DELETE FROM tasks WHERE id = ? AND user_id = ?`,
      [id, userId]
    );

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting task:', error);
    errorResponse(res, 500, 'Failed to delete task', error);
  }
}

export async function getRecentTasks(req, res) {
  try {
    const userId = req.user.id;
    const [tasks] = await pool.query(
      `SELECT 
         id, 
         title, 
         description, 
         status, 
         priority, 
         due_date AS dueDate, 
         created_at AS createdAt 
       FROM tasks 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT 5`,
      [userId]
    );
    
    res.json({ 
      success: true, 
      data: toCamel(tasks) 
    });
  } catch (error) {
    console.error('Error fetching recent tasks:', error);
    errorResponse(res, 500, 'Failed to fetch recent tasks', error);
  }
}

export async function updateTaskStatus(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status } = req.body;

    // Validate status is provided
    if (!status) {
      return errorResponse(res, 400, 'Status is required');
    }

    // Validate status is one of the allowed values
    const validStatuses = ['pending', 'in_progress', 'completed'];
    if (!validStatuses.includes(status)) {
      return errorResponse(
        res, 
        400, 
        `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      );
    }

    // Update the task status
    const [result] = await pool.query(
      `UPDATE tasks 
       SET status = ? 
       WHERE id = ? AND user_id = ?`,
      [status, id, userId]
    );

    // Check if any rows were affected
    if (result.affectedRows === 0) {
      return errorResponse(res, 404, 'Task not found or not authorized');
    }

    // Fetch the updated task
    const [[updatedTask]] = await pool.query(
      `SELECT 
         id, 
         title, 
         description, 
         status, 
         priority, 
         due_date AS dueDate, 
         created_at AS createdAt 
       FROM tasks 
       WHERE id = ?`,
      [id]
    );

    res.json({
      success: true,
      data: toCamel(updatedTask)
    });

  } catch (error) {
    console.error('Error updating task status:', error);
    errorResponse(res, 500, 'Failed to update task status', error);
  }
}

export async function getTaskStats(req, res) {
  try {
    const userId = req.user.id;
    
    // Get total tasks count
    const [[{ totalTasks }]] = await pool.query(
      `SELECT COUNT(*) as totalTasks 
       FROM tasks 
       WHERE user_id = ?`,
      [userId]
    );
    
    // Get count by status
    const [statusCounts] = await pool.query(
      `SELECT 
         status, 
         COUNT(*) as count
       FROM tasks 
       WHERE user_id = ?
       GROUP BY status`,
      [userId]
    );
    
    // Get count by priority
    const [priorityCounts] = await pool.query(
      `SELECT 
         priority, 
         COUNT(*) as count
       FROM tasks 
       WHERE user_id = ?
       GROUP BY priority`,
      [userId]
    );
    
    // Get overdue tasks count
    const [[{ overdueTasks }]] = await pool.query(
      `SELECT COUNT(*) as overdueTasks 
       FROM tasks 
       WHERE user_id = ? 
       AND due_date < CURDATE() 
       AND status != 'completed'`,
      [userId]
    );
    
    // Get tasks due today
    const [[{ dueToday }]] = await pool.query(
      `SELECT COUNT(*) as dueToday 
       FROM tasks 
       WHERE user_id = ? 
       AND DATE(due_date) = CURDATE() 
       AND status != 'completed'`,
      [userId]
    );
    
    // Format the response
    const stats = {
      totalTasks: parseInt(totalTasks),
      byStatus: statusCounts.reduce((acc, { status, count }) => {
        acc[status] = parseInt(count);
        return acc;
      }, {}),
      byPriority: priorityCounts.reduce((acc, { priority, count }) => {
        acc[priority] = parseInt(count);
        return acc;
      }, {}),
      overdueTasks: parseInt(overdueTasks),
      dueToday: parseInt(dueToday)
    };
    
    res.json({
      success: true,
      data: toCamel(stats)
    });
    
  } catch (error) {
    console.error('Error fetching task stats:', error);
    errorResponse(res, 500, 'Failed to fetch task statistics', error);
  }
}

export {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getRecentTasks,
  getTaskStats,
  updateTaskStatus
};
