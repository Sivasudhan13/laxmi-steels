import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  MessageSquareText,
  FileSpreadsheet,
  Receipt,
  Users,
  Star,
  Briefcase,
  Building2,
  FileEdit,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const sidebarItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/dashboard/products', label: 'Products', icon: Package },
  { to: '/admin/dashboard/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/dashboard/enquiries', label: 'Enquiries', icon: MessageSquareText },
  { to: '/admin/dashboard/quotations', label: 'Quotations', icon: FileSpreadsheet },
  { to: '/admin/dashboard/billing', label: 'Billing & Invoices', icon: Receipt },
  { to: '/admin/dashboard/customers', label: 'Customers', icon: Users },
  { to: '/admin/dashboard/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/dashboard/projects', label: 'Projects / Portfolio', icon: Briefcase },
  { to: '/admin/dashboard/company', label: 'Company Information', icon: Building2 },
  { to: '/admin/dashboard/content', label: 'Website Content', icon: FileEdit },
  { to: '/admin/dashboard/statistics', label: 'Statistics', icon: BarChart3 },
  { to: '/admin/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-charcoal text-ivory">
      <div className="flex items-center justify-between border-b border-ivory/10 px-5 py-4">
        <div>
          <span className="font-serif text-xl font-semibold tracking-widest text-ivory">
            LEXMI STEELS
          </span>
          <span className="block text-[10px] uppercase tracking-[0.2em] text-champagne">
            Admin Console
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-ivory/60 hover:text-ivory lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-champagne text-charcoal font-semibold'
                    : 'text-ivory/75 hover:bg-white/10 hover:text-ivory'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-ivory/10 p-3 space-y-1">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2 text-xs text-ivory/70 hover:bg-white/10 hover:text-ivory"
        >
          <ExternalLink className="h-4 w-4" />
          View Live Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/15"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory text-charcoal">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-charcoal/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="h-full w-64" onClick={(e) => e.stopPropagation()}>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-charcoal/10 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-charcoal/15 p-1.5 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-medium uppercase tracking-wider text-bronze">
              Architectural Steel Platform
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-semibold text-charcoal">{admin?.name}</p>
              <p className="text-[11px] text-charcoal/55">{admin?.email}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
