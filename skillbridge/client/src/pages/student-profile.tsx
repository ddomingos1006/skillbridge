import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { AppShell } from "@/components/app-shell";
import { motion } from "framer-motion";

export default function StudentProfile() {
  const { user, profile, setProfile } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    school: "",
    major: "",
    graduationYear: 2026,
    skills: "",
    courses: "",
    projects: "",
    resumeUrl: "",
    bio: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        school: profile.school || "",
        major: profile.major || "",
        graduationYear: profile.graduationYear || 2026,
        skills: JSON.parse(profile.skills || "[]").join(", "),
        courses: JSON.parse(profile.courses || "[]").join(", "),
        projects: JSON.parse(profile.projects || "[]").join("\n"),
        resumeUrl: profile.resumeUrl || "",
        bio: profile.bio || "",
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        school: form.school,
        major: form.major,
        graduationYear: form.graduationYear,
        skills: JSON.stringify(
          form.skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        ),
        courses: JSON.stringify(
          form.courses
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        ),
        projects: JSON.stringify(
          form.projects
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)
        ),
        resumeUrl: form.resumeUrl || null,
        bio: form.bio || null,
      };
      const res = await apiRequest("POST", `/api/students/${user?.id}/profile`, payload);
      const data = await res.json();
      setProfile(data);
      toast({ title: "Saved" });
      navigate("/student/dashboard");
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
    setLoading(false);
  };

  return (
    <AppShell>
      {/* Painterly desk cathedral banner */}
      <div className="relative h-40 sm:h-52 overflow-hidden grain-overlay">
        <img
          src="./art-desk-cathedral.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-background" />
        <div className="absolute bottom-5 left-0 right-0 px-6">
          <div className="max-w-[520px] mx-auto">
            <div className="label-micro text-white/50 mb-1 tracking-widest">Account</div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-2xl sm:text-3xl text-white drop-shadow-md leading-tight"
            >
              Profile
            </motion.h1>
          </div>
        </div>
      </div>

      <div className="max-w-[520px] mx-auto py-8 px-5">
        {/* Form card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-md bg-card border border-card-border p-6"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="label-micro mb-1 block">School</Label>
                <Input
                  data-testid="input-school"
                  value={form.school}
                  onChange={(e) => setForm((f) => ({ ...f, school: e.target.value }))}
                  className="h-8 text-sm rounded-sm font-sans"
                  required
                />
              </div>
              <div>
                <Label className="label-micro mb-1 block">Major</Label>
                <Input
                  data-testid="input-major"
                  value={form.major}
                  onChange={(e) => setForm((f) => ({ ...f, major: e.target.value }))}
                  className="h-8 text-sm rounded-sm font-sans"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="label-micro mb-1 block">Graduation Year</Label>
              <Input
                data-testid="input-grad-year"
                type="number"
                value={form.graduationYear}
                onChange={(e) =>
                  setForm((f) => ({ ...f, graduationYear: Number(e.target.value) }))
                }
                className="h-8 text-sm rounded-sm font-mono w-24"
                required
              />
            </div>

            <div>
              <Label className="label-micro mb-1 block">Skills (comma-separated)</Label>
              <Input
                data-testid="input-skills"
                value={form.skills}
                onChange={(e) => setForm((f) => ({ ...f, skills: e.target.value }))}
                className="h-8 text-sm rounded-sm font-sans"
                required
              />
            </div>

            <div>
              <Label className="label-micro mb-1 block">Courses (comma-separated)</Label>
              <Input
                data-testid="input-courses"
                value={form.courses}
                onChange={(e) => setForm((f) => ({ ...f, courses: e.target.value }))}
                className="h-8 text-sm rounded-sm font-sans"
                required
              />
            </div>

            <div>
              <Label className="label-micro mb-1 block">Projects (one per line)</Label>
              <Textarea
                data-testid="input-projects"
                value={form.projects}
                onChange={(e) => setForm((f) => ({ ...f, projects: e.target.value }))}
                rows={3}
                className="text-sm rounded-sm font-sans"
              />
            </div>

            <div>
              <Label className="label-micro mb-1 block">Resume URL</Label>
              <Input
                data-testid="input-resume"
                value={form.resumeUrl}
                onChange={(e) => setForm((f) => ({ ...f, resumeUrl: e.target.value }))}
                className="h-8 text-sm rounded-sm font-mono"
              />
            </div>

            <div>
              <Label className="label-micro mb-1 block">Bio</Label>
              <Textarea
                data-testid="input-bio"
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                rows={2}
                className="text-sm rounded-sm font-sans"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-sm px-4"
                disabled={loading}
                data-testid="btn-save-profile"
              >
                {loading ? "..." : "Save"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-8 text-xs rounded-sm px-4"
                onClick={() => navigate("/student/dashboard")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AppShell>
  );
}
