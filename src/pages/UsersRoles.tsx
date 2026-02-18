import { Users, Shield, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const users = [
  { id: 1, name: "John Smith", email: "john@secureguard.io", role: "Admin", status: "active", lastLogin: "2 hours ago" },
  { id: 2, name: "Sarah Connor", email: "sarah@secureguard.io", role: "Analyst", status: "active", lastLogin: "30 min ago" },
  { id: 3, name: "Mike Johnson", email: "mike@secureguard.io", role: "Analyst", status: "active", lastLogin: "1 day ago" },
  { id: 4, name: "Emily Davis", email: "emily@secureguard.io", role: "Viewer", status: "inactive", lastLogin: "7 days ago" },
];

const roleStyles = {
  Admin: "bg-destructive/10 text-destructive border-destructive/20",
  Analyst: "bg-info/10 text-info border-info/20",
  Viewer: "bg-muted text-muted-foreground border-border",
};

export default function UsersRoles() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Users & Roles</h1>
          <p className="text-sm text-muted-foreground">
            Manage system access and permissions
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-muted p-2">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{users.length}</p>
              <p className="text-xs text-muted-foreground">Total Users</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-success/10 p-2">
              <Shield className="h-4 w-4 text-success" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{users.filter(u => u.status === 'active').length}</p>
              <p className="text-xs text-muted-foreground">Active Users</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-destructive/10 p-2">
              <Shield className="h-4 w-4 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-semibold">{users.filter(u => u.role === 'Admin').length}</p>
              <p className="text-xs text-muted-foreground">Admins</p>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-lg border border-border bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">User</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Role</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
              <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Last Login</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                <td className="px-5 py-4">
                  <p className="text-sm font-medium text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </td>
                <td className="px-5 py-4">
                  <Badge variant="outline" className={roleStyles[user.role as keyof typeof roleStyles]}>
                    {user.role}
                  </Badge>
                </td>
                <td className="px-5 py-4">
                  <Badge variant="secondary" className={user.status === 'active' ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}>
                    {user.status}
                  </Badge>
                </td>
                <td className="px-5 py-4 text-sm text-muted-foreground">{user.lastLogin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
