import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaTasks, FaProjectDiagram, FaSignOutAlt } from 'react-icons/fa';
import '../../styles/sidebar.css';

const Sidebar = ({ isOpen, onLogout, onClose }) => {
  const location = useLocation();
  
  const navItems = [
    { path: '/', icon: <FaHome />, label: 'Dashboard' },
    { path: '/tasks', icon: <FaTasks />, label: 'Tasks' },
    { path: '/projects', icon: <FaProjectDiagram />, label: 'Projects' },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <button className="close-sidebar" onClick={onClose}>
        &times;
      </button>
      <div className="logo">TaskFlow</div>
      <nav className="nav-menu">
        <ul>
          {navItems.map((item) => (
            <li key={item.path} className={location.pathname === item.path ? 'active' : ''}>
              <Link to={item.path} className="nav-link">
                <span className="icon" title={item.label}>{item.icon}</span>
                <span className="label">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="sidebar-footer">
        <button className="logout-btn" onClick={onLogout}>
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
