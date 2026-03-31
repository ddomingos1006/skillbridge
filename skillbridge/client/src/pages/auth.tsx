import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      await login(username, password);
      const r = await (await apiRequest("POST", "/api/auth/login", { username, password })).json();
      navigate(r.user.role === "student" ? "/student/dashboard" : r.user.role === "company" ? "/company/dashboard" : "/admin");
    } catch { toast({ title: "Invalid credentials", variant: "destructive" }); }
    setLoading(false);
  };

  const quick = async (u: string) => {
    setLoading(true);
    try {
      await login(u, "demo123");
      const r = await (await apiRequest("POST", "/api/auth/login", { username: u, password: "demo123" })).json();
      navigate(r.user.role === "student" ? "/student/dashboard" : r.user.role === "company" ? "/company/dashboard" : "/admin");
    } catch { toast({ title: "Failed", variant: "destructive" }); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Illustration panel */}
      <div className="hidden lg:block lg:w-[55%] relative grain-overlay">
        <img src="./art-library-desk.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-background" />
        <div className="absolute bottom-10 left-10">
          <span className="font-serif italic text-3xl text-white" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>skillbridge</span>
          <p className="text-white/60 text-sm mt-1 font-serif italic">Where talent meets opportunity</p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[360px]">
          <div className="mb-10">
            <Link href="/"><span className="font-serif italic text-lg text-foreground cursor-pointer lg:hidden">skillbridge</span></Link>
            <h1 className="font-serif text-2xl tracking-tight text-foreground mt-2 lg:mt-0">Sign in</h1>
            <p className="text-[13px] text-muted-foreground mt-1">Welcome back</p>
          </div>

          <form onSubmit={go} className="space-y-4 mb-8">
            <div>
              <Label className="label-micro mb-1.5 block">Username</Label>
              <Input data-testid="input-username" value={username} onChange={e => setUsername(e.target.value)} placeholder="alex.chen" className="h-10 text-sm rounded-sm" />
            </div>
            <div>
              <Label className="label-micro mb-1.5 block">Password</Label>
              <Input data-testid="input-password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="h-10 text-sm rounded-sm" />
            </div>
            <Button type="submit" className="w-full h-10 text-sm rounded-sm" disabled={loading} data-testid="btn-login-submit">{loading ? "..." : "Sign In"}</Button>
          </form>

          <div className="pt-6 border-t border-border">
            <div className="label-micro mb-4">Demo accounts</div>
            <div className="mb-4">
              <div className="label-micro mb-2 text-[9px]">Students</div>
              <div className="flex flex-wrap gap-1.5">
                {["alex.chen", "maria.garcia", "jordan.lee", "priya.patel", "sam.washington"].map(u => (
                  <button key={u} onClick={() => quick(u)} data-testid={`demo-${u}`}
                    className="text-[11px] font-mono px-2.5 py-1.5 rounded-sm bg-muted hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer">{u}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="label-micro mb-2 text-[9px]">Companies</div>
              <div className="flex flex-wrap gap-1.5">
                {["techflow", "greenleaf", "quantumdata", "nextera", "skyline"].map(u => (
                  <button key={u} onClick={() => quick(u)} data-testid={`demo-${u}`}
                    className="text-[11px] font-mono px-2.5 py-1.5 rounded-sm bg-muted hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer">{u}</button>
                ))}
              </div>
            </div>
          </div>
          <p className="text-[12px] text-muted-foreground mt-6">No account? <Link href="/register" className="text-primary hover:underline">Create one</Link></p>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ username: "", password: "", name: "", email: "", role: "student" });
  const [loading, setLoading] = useState(false);

  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try { await apiRequest("POST", "/api/auth/register", form); toast({ title: "Account created" }); navigate("/login"); }
    catch (err: any) { toast({ title: "Failed", description: err.message, variant: "destructive" }); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:block lg:w-[55%] relative grain-overlay">
        <img src="./art-bridge.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-background" />
        <div className="absolute bottom-10 left-10">
          <span className="font-serif italic text-3xl text-white" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>skillbridge</span>
          <p className="text-white/60 text-sm mt-1 font-serif italic">Build your verified record</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[360px]">
          <div className="mb-10">
            <Link href="/"><span className="font-serif italic text-lg text-foreground cursor-pointer lg:hidden">skillbridge</span></Link>
            <h1 className="font-serif text-2xl tracking-tight text-foreground mt-2 lg:mt-0">Create account</h1>
            <p className="text-[13px] text-muted-foreground mt-1">Get started in 30 seconds</p>
          </div>
          <form onSubmit={go} className="space-y-3">
            <div>
              <Label className="label-micro mb-1.5 block">Role</Label>
              <div className="flex gap-2">
                {(["student", "company"] as const).map(r => (
                  <button key={r} type="button" onClick={() => setForm(f => ({ ...f, role: r }))} data-testid={`role-${r}`}
                    className={`label-micro px-4 py-2 rounded-sm transition-colors ${form.role === r ? "bg-foreground text-background" : "bg-muted hover:bg-muted/80"}`}>{r}</button>
                ))}
              </div>
            </div>
            <div><Label className="label-micro mb-1 block">Name</Label><Input data-testid="input-reg-name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="h-10 text-sm rounded-sm" required /></div>
            <div><Label className="label-micro mb-1 block">Email</Label><Input data-testid="input-reg-email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="h-10 text-sm rounded-sm" required /></div>
            <div><Label className="label-micro mb-1 block">Username</Label><Input data-testid="input-reg-username" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} className="h-10 text-sm rounded-sm" required /></div>
            <div><Label className="label-micro mb-1 block">Password</Label><Input data-testid="input-reg-password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className="h-10 text-sm rounded-sm" required /></div>
            <Button type="submit" className="w-full h-10 text-sm rounded-sm" disabled={loading} data-testid="btn-register-submit">{loading ? "..." : "Create Account"}</Button>
          </form>
          <p className="text-[12px] text-muted-foreground mt-6">Have an account? <Link href="/login" className="text-primary hover:underline">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
