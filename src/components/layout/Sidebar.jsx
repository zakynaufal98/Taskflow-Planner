import { BarChart3, Calendar, CalendarDays, CheckSquare, LayoutDashboard, Settings, Trophy, User, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import WorkspaceSwitcher from '../workspace/WorkspaceSwitcher';

const menus = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks/daily', label: 'Daily Task', icon: CheckSquare },
  { to: '/tasks/weekly', label: 'Weekly Task', icon: CalendarDays },
  { to: '/planner/monthly', label: 'Monthly Planner', icon: Calendar },
  { to: '/planner/annual', label: 'Annual Planner', icon: CalendarDays },
  { to: '/progress-report', label: 'Progress Report', icon: BarChart3 },
  { to: '/achievements', label: 'Achievement', icon: Trophy },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  return (
    <>
      {mobileOpen && (
        <button
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-label="Tutup sidebar"
        />
      )}
      <aside
        className={`
          fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-line bg-cardBg
          transition-all duration-200
          ${collapsed ? 'lg:w-[60px]' : 'lg:w-[240px]'}
          w-[240px]
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className={`flex h-14 shrink-0 items-center border-b border-line px-3 ${collapsed ? 'lg:justify-center' : 'justify-between'}`}>
          <div className={`flex items-center gap-2.5 ${collapsed ? 'lg:hidden' : ''}`}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-white">
              <CheckSquare size={14} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-none text-textPrimary">TaskFlow</p>
              <p className="mt-0.5 text-[10px] leading-none text-textSecondary">Planner</p>
            </div>
          </div>

          {/* Collapsed: icon only */}
          <span className={`h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-white ${collapsed ? 'hidden lg:flex' : 'hidden'}`}>
            <CheckSquare size={14} />
          </span>

          <button
            onClick={onCloseMobile}
            className="rounded-md p-1.5 text-textSecondary hover:bg-surface2 hover:text-textPrimary lg:hidden"
            aria-label="Tutup sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div className={`border-b border-line p-2.5 ${collapsed ? 'lg:hidden' : ''}`}>
          <WorkspaceSwitcher onSelect={onCloseMobile} />
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-2 pt-2.5">
          <div className="space-y-0.5">
            {menus.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group relative flex items-center rounded-md px-2.5 py-2 text-sm font-medium transition-colors
                    ${collapsed ? 'lg:justify-center lg:px-0' : 'gap-2.5'}
                    ${isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-textSecondary hover:bg-surface2 hover:text-textPrimary'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                      )}
                      <Icon size={16} className="shrink-0" />
                      <span className={collapsed ? 'lg:hidden' : ''}>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      </aside>
    </>
  );
}
