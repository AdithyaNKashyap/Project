import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with auth token
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true // Important for sending cookies with requests
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Helper function to format task data
const formatTaskData = (task) => ({
  ...task,
  dueDate: task.dueDate ? new Date(task.dueDate) : null
});

const taskService = {
  // Get all tasks with optional filters
  getTasks: async (filters = {}) => {
    try {
      const response = await api.get('/tasks', { params: filters });
      if (!response.data) {
        console.warn('No data received from tasks API');
        return [];
      }
      const tasks = Array.isArray(response.data) ? response.data : response.data.tasks || [];
      return tasks.map(formatTaskData);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error.response?.data || error.message;
    }
  },

  // Get recent tasks (5 most recent)
  getRecentTasks: async (limit = 5) => {
    try {
      const response = await api.get('/tasks/recent', { 
        params: { limit }
      });
      if (!response.data) {
        console.warn('No data received from recent tasks API');
        return [];
      }
      const tasks = Array.isArray(response.data) ? response.data : [];
      return tasks.map(formatTaskData);
    } catch (error) {
      console.error('Error fetching recent tasks:', error);
      throw error.response?.data || error.message;
    }
  },

  // Get a single task by ID
  getTaskById: async (id) => {
    try {
      const response = await api.get(`/tasks/${id}`);
      return formatTaskData(response.data);
    } catch (error) {
      console.error(`Error fetching task ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  // Create a new task
  createTask: async (taskData) => {
    try {
      // Format the task data to match backend expectations
      const formattedTask = {
        title: taskData.title,
        description: taskData.description || '',
        priority: taskData.priority || 'medium',
        dueDate: taskData.dueDate, // Should be in ISO 8601 format
        status: taskData.status || 'pending',
        project: taskData.project || 'General'
      };
      
      const response = await api.post('/tasks', formattedTask);
      return formatTaskData(response.data);
    } catch (error) {
      console.error('Error creating task:', error);
      throw error.response?.data || error.message;
    }
  },

  // Update an existing task
  updateTask: async (id, taskData) => {
    try {
      const response = await api.put(`/tasks/${id}`, taskData);
      return formatTaskData(response.data);
    } catch (error) {
      console.error(`Error updating task ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  // Update task status
  updateTaskStatus: async (id, status) => {
    try {
      const response = await api.put(`/tasks/${id}`, { status });
      return formatTaskData(response.data);
    } catch (error) {
      console.error(`Error updating task status ${id}:`, error);
      throw error.response?.data?.message || error.message || 'Failed to update task status';
    }
  },

  // Delete a task
  deleteTask: async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      return id;
    } catch (error) {
      console.error(`Error deleting task ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  // Get tasks statistics
  getTaskStats: async () => {
    try {
      const response = await api.get('/tasks/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching task stats:', error);
      throw error.response?.data || error.message;
    }
  }

  
};

export default taskService;
