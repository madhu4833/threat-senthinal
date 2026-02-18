import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  AlertTriangle,
  Shield,
  Mail,
  Link2,
  Puzzle,
  FileText,
  Users,
  Settings,
  ChevronLeft,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/scan", icon: Search, label: "Scan Center" },
  { to: "/incidents", icon: AlertTriangle, label: "Incidents" },
  { to: "/quarantine", icon: Shield, label: "Quarantine" },
  { to: "/email-security", icon: Mail, label: "Email Security" },
  { to: "/url-reputation", icon: Link2, label: "URL Reputation" },
  { to: "/extension", icon: Puzzle, label: "Extension Activity" },
  { to: "/reports", icon: FileText, label: "Reports & Logs" },
  { to: "/users", icon: Users, label: "Users & Roles" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  return (
    <aside
      className={cn(
        "flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-sidebar-primary" />
          {!collapsed && (
            <span className="text-sm font-semibold tracking-tight">
              SecureGuard
            </span>
          )}
        </div>
        <button
          onClick={onToggle}
          className="hidden rounded p-1 hover:bg-sidebar-accent lg:block"
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-transform",
              collapsed && "rotate-180"
            )}
          />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="border-t border-sidebar-border p-4">
          <div className="flex items-center gap-2 text-xs text-sidebar-muted">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse-subtle" />
            <span>System Operational</span>
          </div>
        </div>
      )}
    </aside>
  );
}
