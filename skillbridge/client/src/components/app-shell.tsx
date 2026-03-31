import { type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { LogOut, Sun, Moon } from "lucide-react";

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const { dark, toggle } = useTheme();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md">
        <div className="max-w-[960px] mx-auto px-5 h-12 flex items-center justify-between">
          <Link href="/">
            <span className="font-serif italic text-lg tracking-tight cursor-pointer text-foreground" data-testid="logo">skillbridge</span>
          </Link>
          <nav className="flex items-center gap-1">
            {user?.role === "student" && (
              <>
                <Link href="/student/dashboard"><span className="label-micro px-2.5 py-1.5 rounded-md cursor-pointer hover:bg-muted transition-colors">tasks</span></Link>
                <Link href={`/student/passport/${user.id}`}><span className="label-micro px-2.5 py-1.5 rounded-md cursor-pointer hover:bg-muted transition-colors">passport</span></Link>
                <Link href="/student/profile"><span className="label-micro px-2.5 py-1.5 rounded-md cursor-pointer hover:bg-muted transition-colors">profile</span></Link>
              </>
            )}
            {user?.role === "company" && (
              <Link href="/company/dashboard"><span className="label-micro px-2.5 py-1.5 rounded-md cursor-pointer hover:bg-muted transition-colors">dashboard</span></Link>
            )}
            {user?.role === "admin" && (
              <Link href="/admin"><span className="label-micro px-2.5 py-1.5 rounded-md cursor-pointer hover:bg-muted transition-colors">admin</span></Link>
            )}
            <button onClick={toggle} className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ml-1" data-testid="btn-theme-toggle">
              {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            {user && (
              <button onClick={handleLogout} className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" data-testid="btn-logout">
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </nav>
        </div>
        <div className="h-px bg-border" />
      </header>
      <main>{children}</main>
    </div>
  );
}
