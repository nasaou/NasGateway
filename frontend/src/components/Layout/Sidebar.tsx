import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Route, 
  Key, 
  ScrollText, 
  Settings,
  Zap,
  FileText
} from 'lucide-react';

interface SidebarProps {
  onNavigate?: () => void;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Endpoints', href: '/endpoints', icon: Route },
  { name: 'API Keys', href: '/api-keys', icon: Key },
  { name: 'Live Logs', href: '/logs', icon: ScrollText },
  { name: 'Documentation', href: '/docs', icon: FileText },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar({ onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full w-64 flex-col bg-sidebar-bg border-r border-sidebar-border animate-slide-in">
      {/* Logo Section */}
      <div className="flex h-14 sm:h-16 items-center gap-3 px-4 sm:px-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-md bg-primary transition-transform duration-200 hover:scale-110">
            <Zap className="h-3 w-3 sm:h-5 sm:w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-white">NasGateway</h1>
            <p className="text-xs text-white/70 hidden sm:block">API Management</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 sm:space-y-2 p-3 sm:p-4">
        {navigation.map((item, index) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={onNavigate}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''} text-white/90 hover:text-white`
            }
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <item.icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
            <span className="font-medium text-sm sm:text-base">{item.name}</span>
          </NavLink>
        ))}
      </nav>

    </div>
  );
}