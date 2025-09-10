const pool = require('../config/db').pool;

class Task {
  static async create({ user_id, title, description = '', status = 'todo', priority = 'medium', due_date = null }) {
    try {
      const [result] = await pool.query(
        `INSERT INTO tasks 
         (user_id, title, description, status, priority, due_date) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [user_id, title, description, status, priority, due_date]
      );
      
      // Return the created task
      const [task] = await pool.query('SELECT * FROM tasks WHERE id = ?', [result.insertId]);
      return task[0];
    } catch (error) {
      console.error('Error in create:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [id]);
      return rows[0];
    } catch (error) {
      console.error('Error in findById:', error);
      throw error;
    }
  }

  static async findByUser(userId) {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
      );
      return rows;
    } catch (error) {
      console.error('Error in findByUser:', error);
      throw error;
    }
  }

  static async update(id, updates) {
    const { title, description, status, priority, due_date } = updates;
    
    try {
      await pool.query(
        `UPDATE tasks 
         SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, updated_at = NOW() 
         WHERE id = ?`,
        [title, description, status, priority, due_date, id]
      );
      
      // Return the updated task
      const [task] = await pool.query('SELECT * FROM tasks WHERE id = ?', [id]);
      return task[0];
    } catch (error) {
      console.error('Error in update:', error);
      throw error;
    }
  }

  static async delete(id) {
    try {
      const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error in delete:', error);
      throw error;
    }
  }
}

module.exports = Task;
