import { Menu, PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTaskModal } from '../../context/TaskModalContext';
import TaskAlertMenu from '../notifications/TaskAlertMenu';
import ProfileDropdown from '../profile/ProfileDropdown';

const titles = {
  '/dashboard': 'Dashboard',
  '/tasks/daily': 'Daily Task',
  '/tasks/weekly': 'Weekly Task',
  '/planner/monthly': 'Monthly Planner',
  '/planner/annual': 'Annual Planner',
  '/progress-report': 'Progress Report',
  '/achievements': 'Achievement',
  '/profile': 'Profile',
  '/settings': 'Settings'
};

export default function Navbar({ sidebarCollapsed, onMenuClick, onToggleSidebar }) {
  const { openTaskModal } = useTaskModal();
  const location = useLocation();
  const title = titles[location.pathname] || 'TaskFlow Planner';

  return (
    <header className="sticky top-0 z-20 h-14 border-b border-line bg-appBg/95 backdrop-blur-sm">
      <div className="flex h-full items-center justify-between gap-4 px-4 lg:px-5">
        {/* Left */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            onClick={onMenuClick}
            className="rounded-md p-1.5 text-textSecondary hover:bg-cardBg hover:text-textPrimary lg:hidden"
            aria-label="Buka sidebar"
          >
            <Menu size={18} />
          </button>

          <button
            onClick={onToggleSidebar}
            className="hidden rounded-md border border-line bg-cardBg p-1.5 text-textSecondary hover:bg-surface2 hover:text-textPrimary lg:inline-flex"
            aria-label={sidebarCollapsed ? 'Buka sidebar' : 'Tutup sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold leading-none text-textPrimary">
              {title}
            </h1>
            <p className="mt-0.5 hidden text-[11px] text-textSecondary lg:block">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-1.5">
          <TaskAlertMenu />

          <button
            onClick={() => openTaskModal()}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-primaryHover"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">Tambah</span>
          </button>

          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
