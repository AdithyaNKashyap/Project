import React, { useState, useRef, useEffect } from 'react';
import { FiBell, FiSearch, FiUser } from 'react-icons/fi';
import { FaBars } from 'react-icons/fa';
import NotificationPanel from '../notifications/NotificationPanel';
import '../../styles/header.css';

const Header = ({ user, onMenuClick }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef(null);

  // Close notifications when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        // Check if the click is on the bell icon
        const notificationBtn = document.querySelector('.notification-btn');
        if (notificationBtn && !notificationBtn.contains(event.target)) {
          setShowNotifications(false);
        }
      }
    }

    // Add event listener when the component mounts
    document.addEventListener('mousedown', handleClickOutside);
    
    // Clean up the event listener when the component unmounts
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  // Mock unread notifications count - replace with actual data from your state/API
  const unreadCount = 3;

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="menu-button" onClick={onMenuClick}>
          <FaBars />
        </button>
      </div>
      <div className="search-bar">
        <FiSearch className="search-icon" />
        <input type="text" placeholder="Search..." />
      </div>
      <div className="header-actions">
        <div className="notification-container" ref={notificationRef}>
          <button 
            className={`notification-btn ${showNotifications ? 'active' : ''}`} 
            onClick={toggleNotifications}
            aria-label="Notifications"
          >
            <FiBell size={20} />
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </button>
          <NotificationPanel 
            isOpen={showNotifications} 
            onClose={() => setShowNotifications(false)} 
          />
        </div>
        <div className="user-profile">
          <div className="avatar">
            <FiUser size={20} />
          </div>
          <span className="username">
            {user?.name || user?.username || user?.email?.split('@')[0] || 'User'}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
