import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  ClipboardList,
  Users,
  ShieldCheck,
  User,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const navItems = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['VOLUNTEER', 'COORDINATOR', 'ADMIN'],
  },
  {
    to: '/my-activities',
    label: 'My Activities',
    icon: Activity,
    roles: ['VOLUNTEER', 'COORDINATOR', 'ADMIN'],
  },
  {
    to: '/activities',
    label: 'Manage Activities',
    icon: ClipboardList,
    roles: ['COORDINATOR'],
  },
  {
    to: '/users',
    label: 'Users',
    icon: Users,
    roles: ['COORDINATOR', 'ADMIN'],
  },
  {
    to: '/promotions',
    label: 'Promotions',
    icon: ShieldCheck,
    roles: ['ADMIN'],
  },
  {
    to: '/profile',
    label: 'Profile',
    icon: User,
    roles: ['VOLUNTEER', 'COORDINATOR', 'ADMIN'],
  },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { user } = useAuth();

  const visibleItems = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-gray-200 bg-white transition-all duration-300 ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-gray-100 px-4">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
              <span className="text-sm font-bold text-white">D</span>
            </div>
            <span className="text-base font-bold text-gray-900">DocPilot</span>
          </div>
        )}
        {collapsed && (
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
            <span className="text-sm font-bold text-white">D</span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-gray-100 p-3">
        <button
          onClick={onToggle}
          className="flex w-full items-center justify-center rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-50 hover:text-gray-600"
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>
    </aside>
  );
}
