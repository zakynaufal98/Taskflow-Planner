import { BarChart3, CalendarDays, CheckSquare, LayoutDashboard, Trophy } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const items = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/tasks/daily', label: 'Daily', icon: CheckSquare },
  { to: '/planner/annual', label: 'Plan', icon: CalendarDays },
  { to: '/progress-report', label: 'Report', icon: BarChart3 },
  { to: '/achievements', label: 'Badge', icon: Trophy }
];

export default function BottomNavigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 border-t border-line bg-cardBg/95 backdrop-blur-sm px-2 pb-safe pt-1 lg:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 rounded-md py-2 text-[10px] font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-textSecondary hover:text-textPrimary'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${isActive ? 'bg-primary/10' : ''}`}>
                  <Icon size={17} />
                </span>
                {item.label}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
