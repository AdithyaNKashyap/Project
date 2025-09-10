import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaCalendarAlt, FaProjectDiagram, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import taskService from '../services/taskService';
import '../styles/AllTasks.css';

const AllTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const tasksData = await taskService.getTasks();
        
        if (!tasksData || !Array.isArray(tasksData)) {
          throw new Error('Invalid tasks data received');
        }
        
        // Sort tasks by due date (soonest first)
        const sortedTasks = tasksData
          .filter(task => task && task.dueDate)
          .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
        
        setTasks(sortedTasks);
        setError(null);
      } catch (err) {
        console.error('Error fetching tasks:', err);
        const errorMessage = err.response?.data?.message || 'Failed to load tasks';
        setError(errorMessage);
        toast.error(errorMessage);
        setTasks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getPriorityClass = (priority) => {
    if (!priority) return 'priority-medium';
    return `priority-${priority.toLowerCase()}`;
  };

  if (loading) {
    return (
      <div className="all-tasks-container">
        <div className="all-tasks-header">
          <h1>All Tasks</h1>
        </div>
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="all-tasks-container">
      <div className="all-tasks-header">
        <Link to="/" className="back-button">
          <FaArrowLeft /> Back to Dashboard
        </Link>
        <h1>All Tasks</h1>
      </div>

      {error ? (
        <div className="error-message">
          <p>{error}</p>
        </div>
      ) : (
        <div className="tasks-grid">
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <div key={task._id || task.id} className="task-card">
                <div className="task-card-header">
                  <h3 className="task-title">{task.title || 'Untitled Task'}</h3>
                  <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                    {task.priority ? task.priority.charAt(0).toUpperCase() + task.priority.slice(1).toLowerCase() : 'Normal'}
                  </span>
                </div>
                
                <div className="task-details">
                  {task.project && (
                    <div className="task-detail">
                      <FaProjectDiagram className="detail-icon" />
                      <span>{task.project}</span>
                    </div>
                  )}
                  
                  <div className="task-detail">
                    <FaCalendarAlt className="detail-icon" />
                    <span>{formatDate(task.dueDate)}</span>
                  </div>
                  
                  {task.description && (
                    <p className="task-description">
                      {task.description.length > 100 
                        ? `${task.description.substring(0, 100)}...` 
                        : task.description}
                    </p>
                  )}
                </div>
                
                <div className="task-actions">
                  <Link to={`/tasks/${task._id || task.id}`} className="view-details">
                    View Details
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="no-tasks">
              <p>No tasks found. Create your first task to get started!</p>
              <Link to="/" className="btn btn-primary">
                Create Task
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AllTasks;
