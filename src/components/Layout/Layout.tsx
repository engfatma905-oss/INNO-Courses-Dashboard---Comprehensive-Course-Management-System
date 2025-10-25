import React from 'react';
import { Outlet } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import Sidebar from './Sidebar';
import Header from './Header';

interface LayoutProps {
  children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { state, toggleSidebar } = useApp();
  const { sidebarCollapsed } = state;

  return (
    <div className="flex h-screen bg-[#FAFCFF]">
      {/* Sidebar */}
      <Sidebar isCollapsed={sidebarCollapsed} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header onToggleSidebar={toggleSidebar} isCollapsed={sidebarCollapsed} />
        
        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
};

export default Layout;
