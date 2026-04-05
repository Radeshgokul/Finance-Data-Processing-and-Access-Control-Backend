import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Home, List, Users as UsersIcon, LogOut, Activity } from 'lucide-react';

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home, roles: ['VIEWER', 'ANALYST', 'ADMIN'] },
    { name: 'Records', href: '/records', icon: List, roles: ['ANALYST', 'ADMIN'] },
    { name: 'Users', href: '/users', icon: UsersIcon, roles: ['ADMIN'] },
  ];

  const filteredNav = navigation.filter(item => user?.role && item.roles.includes(user.role));

  return (
    <div className="min-h-screen flex text-slate-200">
      {/* Modern Glass Sidebar */}
      <div className="w-72 glass border-r border-slate-800/50 hidden md:flex md:flex-col relative z-20">
        <div className="flex items-center justify-center h-20 border-b border-slate-700/50 px-6">
          <Activity className="h-8 w-8 text-blue-500 mr-3" />
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 font-sans tracking-wide">
            FinancePulse
          </span>
        </div>
        <div className="flex-1 overflow-y-auto py-6 px-4">
          <nav className="space-y-2">
            {filteredNav.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 
                    ${isActive 
                      ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'}`}
                >
                  <item.icon className={`mr-3 flex-shrink-0 h-5 w-5 transition-colors duration-200 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-400'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-700/50">
          <div className="flex items-center justify-between p-3 glass rounded-xl bg-slate-800/50">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-white">{user?.name}</span>
              <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider">{user?.role}</span>
            </div>
            <button 
              onClick={logout}
              className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-red-500/20 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="glass border-b border-slate-800/50 sticky top-0 z-30">
          <div className="flex justify-between items-center px-8 py-5">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {location.pathname === '/' ? 'Overview' : location.pathname.substring(1).charAt(0).toUpperCase() + location.pathname.substring(2)}
            </h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
