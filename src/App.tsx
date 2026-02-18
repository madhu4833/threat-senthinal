import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SecurityProvider } from "@/contexts/SecurityContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import ScanCenter from "./pages/ScanCenter";
import Incidents from "./pages/Incidents";
import Quarantine from "./pages/Quarantine";
import EmailSecurity from "./pages/EmailSecurity";
import URLReputation from "./pages/URLReputation";
import ExtensionActivity from "./pages/ExtensionActivity";
import Reports from "./pages/Reports";
import UsersRoles from "./pages/UsersRoles";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SecurityProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/scan" element={<ScanCenter />} />
              <Route path="/incidents" element={<Incidents />} />
              <Route path="/quarantine" element={<Quarantine />} />
              <Route path="/email-security" element={<EmailSecurity />} />
              <Route path="/url-reputation" element={<URLReputation />} />
              <Route path="/extension" element={<ExtensionActivity />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/users" element={<UsersRoles />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </SecurityProvider>
  </QueryClientProvider>
);

export default App;
