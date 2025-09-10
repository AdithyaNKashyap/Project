import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import Header from './Header';
import '../../styles/layout.css';

const AppLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="app-layout">
      <Header 
        user={user} 
        onMenuClick={toggleSidebar} 
        onLogout={handleLogout} 
      />
      <div className="main-content">
        <div className={`sidebar-overlay ${sidebarOpen ? 'active' : ''}`} onClick={closeSidebar} />
        <Sidebar isOpen={sidebarOpen} onLogout={handleLogout} onClose={closeSidebar} />
        <div className={`content ${!sidebarOpen ? 'expanded' : ''}`}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
