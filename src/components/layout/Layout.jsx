import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { TaskModalProvider } from '../../context/TaskModalContext';
import { WorkspaceProvider } from '../../context/WorkspaceContext';
import BottomNavigation from './BottomNavigation';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <WorkspaceProvider>
      <TaskModalProvider>
        <div className="min-h-screen bg-appBg">
          <Sidebar
            collapsed={sidebarCollapsed}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onToggleCollapsed={() => setSidebarCollapsed((current) => !current)}
          />
          <div className={`min-h-screen transition-[padding] duration-200 ${sidebarCollapsed ? 'lg:pl-[60px]' : 'lg:pl-[240px]'}`}>
            <Navbar
              sidebarCollapsed={sidebarCollapsed}
              onMenuClick={() => setMobileSidebarOpen(true)}
              onToggleSidebar={() => setSidebarCollapsed((current) => !current)}
            />
            <main className="px-4 py-6 pb-28 lg:px-8 lg:pb-10">
              <Outlet />
            </main>
          </div>
          <BottomNavigation />
        </div>
      </TaskModalProvider>
    </WorkspaceProvider>
  );
}
