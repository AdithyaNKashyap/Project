import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaTasks, FaProjectDiagram, FaPlus, FaCalendarAlt } from 'react-icons/fa';
import { format, parseISO, isToday, isTomorrow, isThisWeek } from 'date-fns';
import TaskForm from '../components/tasks/TaskForm';
import { toast } from 'react-toastify';
import taskService from '../services/taskService';
import '../styles/dashboard.css';

// Format date into day, month, and weekday
const formatDate = (dateString) => {
  if (!dateString) return { day: '--', month: '---', weekday: '---' };
  
  try {
    const date = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    if (isNaN(date.getTime())) return { day: '--', month: '---', weekday: '---' };
    
    return {
      day: format(date, 'd'),
      month: format(date, 'MMM'),
      weekday: format(date, 'EEE')
    };
  } catch (error) {
    console.error('Error formatting date:', error);
    return { day: '--', month: '---', weekday: '---' };
  }
};

// Format time in 12-hour format with AM/PM
const formatTime = (timeString) => {
  if (!timeString) return '--:--';
  
  try {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  } catch (error) {
    console.error('Error formatting time:', error);
    return '--:--';
  }
};

const Dashboard = () => {
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch recent tasks on component mount
  useEffect(() => {
    const fetchRecentTasks = async () => {
      try {
        setLoading(true);
        const recentTasks = await taskService.getRecentTasks();
        
        if (!recentTasks || !Array.isArray(recentTasks)) {
          console.warn('Invalid recent tasks data received:', recentTasks);
          setTasks([]);
          return;
        }
        
        // Get the 5 most recent tasks
        const limitedTasks = recentTasks.slice(0, 5);
        setTasks(limitedTasks);
        setError(null);
      } catch (err) {
        console.error('Error fetching recent tasks:', err);
        const errorMessage = err.response?.data?.message || err.message || 'Failed to load recent tasks';
        setError(errorMessage);
        toast.error(errorMessage);
        setTasks([]); // Clear tasks on error
      } finally {
        setLoading(false);
      }
    };

    fetchRecentTasks();
  }, []);

  const handleAddTask = async (newTask) => {
    try {
      // Ensure required fields are present
      if (!newTask.title || !newTask.dueDate) {
        toast.error('Title and due date are required');
        return false;
      }
      
      // Set default values if not provided
      const taskToCreate = {
        ...newTask,
        status: newTask.status || 'pending',
        priority: newTask.priority || 'medium',
        description: newTask.description || '',
        project: newTask.project || 'General'
      };
      
      const createdTask = await taskService.createTask(taskToCreate);
      
      // Update the tasks list with the new task
      setTasks(prevTasks => [createdTask, ...prevTasks]);
      
      // Refresh the tasks list to ensure we have the latest data
      const updatedTasks = await taskService.getTasks();
      const sortedTasks = [...updatedTasks].sort((a, b) => {
        const dateA = new Date(`${a.dueDate}T${a.dueTime || '23:59'}`);
        const dateB = new Date(`${b.dueDate}T${b.dueTime || '23:59'}`);
        return dateA - dateB;
      });
      setTasks(sortedTasks);
      
      toast.success('Task created successfully!');
      return true;
    } catch (error) {
      console.error('Error creating task:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create task';
      toast.error(errorMessage);
      return false;
    }
  };

  // Fetch task statistics
  const [stats, setStats] = useState([
    { label: 'Total Tasks', value: 0, icon: <FaTasks /> },
    { label: 'In Progress', value: 0, icon: <FaTasks /> },
    { label: 'Completed', value: 0, icon: <FaTasks /> },
    { label: 'Projects', value: 0, icon: <FaProjectDiagram /> },
  ]);

  // Fetch task statistics
  useEffect(() => {
    const fetchTaskStats = async () => {
      try {
        const allTasks = await taskService.getTasks();
        const completedTasks = allTasks.filter(task => task.status === 'completed');
        const inProgressTasks = allTasks.filter(task => task.status === 'in-progress');
        
        // Count unique projects
        const projects = new Set(allTasks.map(task => task.project).filter(Boolean));
        
        setStats([
          { label: 'Total Tasks', value: allTasks.length, icon: <FaTasks /> },
          { label: 'In Progress', value: inProgressTasks.length, icon: <FaTasks /> },
          { label: 'Completed', value: completedTasks.length, icon: <FaTasks /> },
          { label: 'Projects', value: projects.size, icon: <FaProjectDiagram /> },
        ]);
      } catch (error) {
        console.error('Error fetching task stats:', error);
        toast.error('Failed to load task statistics');
      }
    };
    
    fetchTaskStats();
  }, [tasks]);

  // Get top 3 upcoming deadlines
  const upcomingDeadlines = [...tasks]
    .filter(task => task.dueDate && (new Date(task.dueDate) >= new Date()))
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);

  // Format date and time for display
  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return 'No due date';
    
    try {
      const date = new Date(dateTimeString);
      if (isNaN(date.getTime())) return 'Invalid date';
      
      // Format date as "Mon, 15 Oct"
      const options = { weekday: 'short', day: 'numeric', month: 'short' };
      const formattedDate = date.toLocaleDateString('en-US', options);
      
      // Format time as "2:30 PM"
      const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
      const formattedTime = date.toLocaleTimeString('en-US', timeOptions);
      
      return `${formattedDate} • ${formattedTime}`;
    } catch (error) {
      console.error('Error formatting date/time:', error);
      return 'Invalid date';
    }
  };
  
  // Get priority class for styling
  const getPriorityClass = (priority) => {
    if (!priority) return 'priority-medium';
    return `priority-${priority.toLowerCase()}`;
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="dashboard-actions">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowTaskForm(true)}
          >
            <FaPlus /> Add Task
          </button>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-sections">
        <div className="recent-tasks">
          <div className="section-header">
            <h2>Recent Tasks</h2>
            <Link to="/tasks" className="view-all">View All</Link>
          </div>
          <div className="task-list">
            {loading ? (
              <div className="loading-message">
                <div className="spinner-border spinner-border-sm me-2" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                Loading recent tasks...
              </div>
            ) : tasks.length > 0 ? (
              tasks.map((task) => (
                <div key={task._id || task.id} className="task-item">
                  <div className="task-info">
                    <h4 className="task-title">{task.title || 'Untitled Task'}</h4>
                    <div className="task-meta">
                      <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                        {task.priority ? task.priority.charAt(0).toUpperCase() + task.priority.slice(1).toLowerCase() : ''}
                      </span>
                      <span className="due-date">
                        <FaCalendarAlt className="me-1" />
                        {formatDateTime(task.dueDate)}
                      </span>
                    </div>
                  </div>
                  <div className="task-status">
                    <span className={`status-badge status-${task.status?.toLowerCase() || 'pending'}`}>
                      {task.status || 'Pending'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-tasks text-muted p-3 text-center">
                <p className="mb-2">No recent tasks found</p>
                <button 
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => setShowTaskForm(true)}
                >
                  Create Your First Task
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="upcoming-deadlines">
          <div className="section-header">
            <h2>Upcoming Deadlines</h2>
            <Link to="/tasks/upcoming" className="view-all">View All</Link>
          </div>
          <div className="deadline-list">
            {upcomingDeadlines.length > 0 ? (
              upcomingDeadlines.map((task) => {
                const { day, month, weekday } = formatDate(task.dueDate);
                const formattedTime = formatTime(task.dueTime);
                
                return (
                  <div key={task.id} className="deadline-item">
                    <div className="deadline-date">
                      <span className="day">{day}</span>
                      <span className="month">{month}</span>
                    </div>
                    <div className="deadline-info">
                      <h4>{task.title}</h4>
                      <div className="deadline-meta">
                        <span className="project">{task.project}</span>
                        <span className="time">
                          <i className="far fa-clock"></i> {formattedTime}
                        </span>
                      </div>
                      {task.priority && (
                        <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1).toLowerCase()}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-deadlines">
                <p>No upcoming deadlines</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <TaskForm 
        show={showTaskForm}
        handleClose={() => setShowTaskForm(false)}
        onTaskCreated={handleAddTask}
      />
    </div>
  );
};

export default Dashboard;
