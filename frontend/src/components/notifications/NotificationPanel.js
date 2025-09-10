import React from 'react';
import { FiBell, FiCheck, FiClock, FiAlertCircle } from 'react-icons/fi';
import './NotificationPanel.css';

const NotificationPanel = ({ isOpen, onClose }) => {
  // Mock notifications data - replace with actual data from your backend
  const notifications = [
    {
      id: 1,
      title: 'New Task Assigned',
      message: 'You have been assigned a new task: Complete project proposal',
      time: '2 hours ago',
      read: false,
      type: 'task'
    },
    {
      id: 2,
      title: 'Deadline Approaching',
      message: 'Task "Update documentation" is due tomorrow',
      time: '5 hours ago',
      read: true,
      type: 'deadline'
    },
    {
      id: 3,
      title: 'Project Update',
      message: 'New updates available for project "Task Management"',
      time: '1 day ago',
      read: false,
      type: 'update'
    }
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'task':
        return <FiCheck className="notification-icon task" />;
      case 'deadline':
        return <FiClock className="notification-icon deadline" />;
      case 'update':
        return <FiAlertCircle className="notification-icon update" />;
      default:
        return <FiBell className="notification-icon default" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="notification-panel">
      <div className="notification-header">
        <h3>Notifications</h3>
        <span className="badge">{unreadCount} New</span>
        <button className="close-btn" onClick={onClose}>&times;</button>
      </div>
      <div className="notification-list">
        {notifications.length > 0 ? (
          notifications.map(notification => (
            <div 
              key={notification.id} 
              className={`notification-item ${!notification.read ? 'unread' : ''}`}
            >
              <div className="notification-icon-container">
                {getNotificationIcon(notification.type)}
              </div>
              <div className="notification-content">
                <h4>{notification.title}</h4>
                <p>{notification.message}</p>
                <span className="notification-time">{notification.time}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="no-notifications">
            <FiBell size={24} />
            <p>No new notifications</p>
          </div>
        )}
      </div>
      <div className="notification-footer">
        <button className="mark-all-read">Mark all as read</button>
        <button className="view-all">View all notifications</button>
      </div>
    </div>
  );
};

export default NotificationPanel;
