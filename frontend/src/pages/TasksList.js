import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { 
  FaArrowLeft, 
  FaFilter, 
  FaSearch, 
  FaTrash, 
  FaEdit, 
  FaCheck, 
  FaCalendarAlt,
  FaTag,
  FaProjectDiagram
} from 'react-icons/fa';
import { format, parseISO, isAfter, isToday, isTomorrow, isThisWeek } from 'date-fns';
import { toast } from 'react-toastify';
import taskService from '../services/taskService';
import '../styles/tasksList.css';

const TasksList = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    priority: '',
    project: '',
    status: ''
  });

  const [searchParams] = useSearchParams();
  const view = searchParams.get('view') || 'all';

  // Get the title based on the current view
  const getTitle = () => {
    switch (view) {
      case 'upcoming':
        return 'Upcoming Tasks';
      case 'recent':
        return 'Recently Updated Tasks';
      case 'all':
      default:
        return 'All Tasks';
    }
  };

  // Format date for display
  const formatTaskDate = (dateString) => {
    if (!dateString) return 'No due date';
    
    try {
      const date = parseISO(dateString);
      if (isNaN(date.getTime())) return 'Invalid date';
      
      if (isToday(date)) {
        return `Today at ${format(date, 'h:mm a')}`;
      } else if (isTomorrow(date)) {
        return `Tomorrow at ${format(date, 'h:mm a')}`;
      } else if (isThisWeek(date)) {
        return format(date, 'EEEE, MMM d \a\t h:mm a');
      }
      
      return format(date, 'MMM d, yyyy \a\t h:mm a');
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  // Get priority class for styling
  const getPriorityClass = (priority) => {
    if (!priority) return 'priority-medium';
    return `priority-${priority.toLowerCase()}`;
  };

  // Get status class for styling
  const getStatusClass = (status) => {
    if (!status) return 'status-pending';
    return `status-${status.toLowerCase().replace(' ', '-')}`;
  };

  // Fetch tasks based on view
  const fetchTasks = async () => {
    try {
      setLoading(true);
      let tasksData = [];
      
      if (view === 'recent') {
        tasksData = await taskService.getRecentTasks();
      } else {
        tasksData = await taskService.getTasks();
        
        // Filter for upcoming tasks (not completed and due in the future)
        if (view === 'upcoming') {
          const now = new Date();
          tasksData = tasksData.filter(task => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return (task.status === 'pending' || task.status === 'in-progress') && 
                   isAfter(dueDate, now);
          });
          
          // Sort by due date (soonest first)
          tasksData.sort((a, b) => {
            return new Date(a.dueDate) - new Date(b.dueDate);
          });
        }
      }
      
      // Apply search and other filters
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        tasksData = tasksData.filter(task =>
          task.title.toLowerCase().includes(searchLower) ||
          (task.description && task.description.toLowerCase().includes(searchLower))
        );
      }
      
      if (filters.priority) {
        tasksData = tasksData.filter(task => task.priority?.toLowerCase() === filters.priority.toLowerCase());
      }
      
      if (filters.status) {
        tasksData = tasksData.filter(task => task.status?.toLowerCase() === filters.status.toLowerCase());
      }
      
      setTasks(tasksData);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error(error.message || 'Failed to load tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle task status update
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskService.updateTaskStatus(taskId, newStatus);
      await fetchTasks(); // Refresh the task list
      toast.success('Task updated successfully');
    } catch (error) {
      console.error('Error updating task status:', error);
      toast.error(error.message || 'Failed to update task');
    }
  };

  // Handle task deletion
  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(taskId);
        setTasks(tasks.filter(task => task.id !== taskId));
        toast.success('Task deleted successfully');
      } catch (error) {
        console.error('Error deleting task:', error);
        toast.error(error.message || 'Failed to delete task');
      }
    }
  };

  // Initial fetch and on filter change
  useEffect(() => {
    fetchTasks();
  }, [view, searchTerm, filters.priority, filters.project, filters.status]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="tasks-list-container">
      <div className="tasks-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h1>{getTitle()}</h1>
      </div>

      <div className="tasks-filters mb-4">
        <div className="row g-3">
          <div className="col-md-6">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                className="form-control"
                placeholder="Search tasks by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-6">
            <div className="row g-2">
              <div className="col-md-4">
                <div className="filter-group">
                  <label className="form-label">Priority</label>
                  <select 
                    className="form-select form-select-sm"
                    name="priority" 
                    value={filters.priority}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Priorities</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
              
              <div className="col-md-4">
                <div className="filter-group">
                  <label className="form-label">Status</label>
                  <select 
                    className="form-select form-select-sm"
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              
              <div className="col-md-4">
                <div className="filter-group">
                  <label className="form-label">Sort By</label>
                  <select 
                    className="form-select form-select-sm"
                    value={filters.sortBy}
                    onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                  >
                    <option value="dueDate-asc">Due Date (Earliest First)</option>
                    <option value="dueDate-desc">Due Date (Latest First)</option>
                    <option value="priority-desc">Priority (High to Low)</option>
                    <option value="priority-asc">Priority (Low to High)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="tasks-grid">
        {loading ? (
          <div className="loading-message">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading tasks...</p>
          </div>
        ) : tasks.length > 0 ? (
          tasks.map(task => (
            <div key={task._id || task.id} className="task-card">
              <div className="task-card-header">
                <h3 className="task-title">{task.title}</h3>
                <div className="task-priority">
                  <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
                    {task.priority ? task.priority.charAt(0).toUpperCase() + task.priority.slice(1).toLowerCase() : ''}
                  </span>
                </div>
              </div>
              
              <div className="task-details">
                {task.description && (
                  <p className="task-description">
                    {task.description.length > 150 
                      ? `${task.description.substring(0, 150)}...` 
                      : task.description}
                  </p>
                )}
                
                <div className="task-meta">
                  {task.project && (
                    <div className="meta-item">
                      <FaProjectDiagram className="meta-icon" />
                      <span>{task.project}</span>
                    </div>
                  )}
                  
                  <div className="meta-item">
                    <FaCalendarAlt className="meta-icon" />
                    <span>{formatTaskDate(task.dueDate)}</span>
                  </div>
                  
                  <div className="meta-item status">
                    <div className={`status-badge ${getStatusClass(task.status)}`}>
                      {task.status ? task.status.replace('-', ' ') : 'pending'}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="task-actions">
                <div className="d-flex gap-2">
                  <Link 
                    to={`/tasks/edit/${task._id || task.id}`}
                    className="btn btn-sm btn-outline-primary"
                    title="Edit task"
                  >
                    <FaEdit className="me-1" /> Edit
                  </Link>
                  <button 
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDeleteTask(task._id || task.id)}
                    title="Delete task"
                  >
                    <FaTrash className="me-1" /> Delete
                  </button>
                  <button 
                    className={`btn btn-sm ${task.status === 'completed' ? 'btn-success' : 'btn-outline-secondary'}`}
                    onClick={() => handleStatusChange(task._id || task.id, task.status === 'completed' ? 'pending' : 'completed')}
                    title={task.status === 'completed' ? 'Mark as pending' : 'Mark as complete'}
                  >
                    <FaCheck className="me-1" /> {task.status === 'completed' ? 'Completed' : 'Complete'}
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-tasks">
            <p>No tasks found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TasksList;
