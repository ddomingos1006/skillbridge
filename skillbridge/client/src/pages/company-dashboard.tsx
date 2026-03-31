import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AppShell } from "@/components/app-shell";
import { Plus, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const CATEGORIES = [
  "Machine Learning",
  "Data Analysis",
  "Frontend Development",
  "Backend Development",
  "UX Research",
  "Data Engineering",
  "Technical Writing",
  "Mobile Development",
  "DevOps",
  "Design",
];

const catColor: Record<string, string> = {
  "Machine Learning": "#2474A8",
  "Data Analysis": "#3A7A4F",
  "Frontend Development": "#C05A3A",
  "Backend Development": "#2474A8",
  "UX Research": "#8A4FA0",
  "Data Engineering": "#3A7A4F",
  "Technical Writing": "#8A6A20",
  "Mobile Development": "#C05A3A",
  "DevOps": "#2474A8",
  "Design": "#8A4FA0",
};

export default function CompanyDashboard() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const { data: myTasks, isLoading } = useQuery<any[]>({
    queryKey: ["/api/companies", user?.id, "tasks"],
    enabled: !!user,
  });

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Machine Learning",
    requiredSkills: "",
    estimatedHours: 5,
    bounty: 150,
    deliverables: "",
    deadline: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
  });

  const createMut = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/tasks", {
        companyId: user?.id,
        title: form.title,
        description: form.description,
        category: form.category,
        requiredSkills: JSON.stringify(
          form.requiredSkills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        ),
        estimatedHours: form.estimatedHours,
        bounty: form.bounty * 100,
        deliverables: form.deliverables,
        deadline: new Date(form.deadline).toISOString(),
      }),
    onSuccess: () => {
      toast({ title: "Posted" });
      setShowForm(false);
      setForm({
        title: "",
        description: "",
        category: "Machine Learning",
        requiredSkills: "",
        estimatedHours: 5,
        bounty: 150,
        deliverables: "",
        deadline: new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/companies", user?.id, "tasks"] });
    },
  });

  return (
    <AppShell>
      {/* Painterly ocean banner */}
      <div className="relative h-40 sm:h-52 overflow-hidden grain-overlay">
        <img
          src="./art-ocean.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-background" />
        <div className="absolute bottom-5 left-0 right-0 px-6">
          <div className="max-w-[720px] mx-auto flex items-end justify-between">
            <div>
              <div className="label-micro text-white/50 mb-1 tracking-widest">
                Company Dashboard
              </div>
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-serif text-2xl sm:text-3xl text-white drop-shadow-md leading-tight"
              >
                {profile?.companyName || user?.name}
              </motion.h1>
              <p className="text-white/60 text-[13px] font-sans mt-1">
                Manage micro-internship tasks
              </p>
            </div>
            <Button
              size="sm"
              className="h-7 text-[11px] rounded-sm px-3 gap-1 shrink-0"
              onClick={() => setShowForm(true)}
              data-testid="btn-post-task"
            >
              <Plus className="w-3 h-3" /> Post Task
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-[720px] mx-auto py-8 px-5">
        {/* New task form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-card-border rounded-md p-5 mb-10 bg-card"
          >
            <div className="label-micro mb-4">New task</div>
            <div className="space-y-3">
              <div>
                <Label className="label-micro mb-1 block text-[10px]">Title</Label>
                <Input
                  data-testid="input-task-title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="h-9 text-sm rounded-sm font-sans"
                />
              </div>
              <div>
                <Label className="label-micro mb-1 block text-[10px]">Description</Label>
                <Textarea
                  data-testid="input-task-desc"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  className="text-sm rounded-sm font-sans"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="label-micro mb-1 block text-[10px]">Category</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                  >
                    <SelectTrigger
                      className="h-9 text-sm rounded-sm"
                      data-testid="select-category"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="label-micro mb-1 block text-[10px]">
                    Skills (comma-sep.)
                  </Label>
                  <Input
                    data-testid="input-task-skills"
                    value={form.requiredSkills}
                    onChange={(e) => setForm((f) => ({ ...f, requiredSkills: e.target.value }))}
                    className="h-9 text-sm rounded-sm font-sans"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="label-micro mb-1 block text-[10px]">Hours</Label>
                  <Input
                    data-testid="input-task-hours"
                    type="number"
                    value={form.estimatedHours}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, estimatedHours: Number(e.target.value) }))
                    }
                    className="h-9 text-sm rounded-sm font-mono"
                  />
                </div>
                <div>
                  <Label className="label-micro mb-1 block text-[10px]">Bounty ($)</Label>
                  <Input
                    data-testid="input-task-bounty"
                    type="number"
                    value={form.bounty}
                    onChange={(e) => setForm((f) => ({ ...f, bounty: Number(e.target.value) }))}
                    className="h-9 text-sm rounded-sm font-mono"
                  />
                </div>
                <div>
                  <Label className="label-micro mb-1 block text-[10px]">Deadline</Label>
                  <Input
                    data-testid="input-task-deadline"
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                    className="h-9 text-sm rounded-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <Label className="label-micro mb-1 block text-[10px]">Deliverables</Label>
                <Input
                  data-testid="input-task-deliverables"
                  value={form.deliverables}
                  onChange={(e) => setForm((f) => ({ ...f, deliverables: e.target.value }))}
                  className="h-9 text-sm rounded-sm font-sans"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  className="h-8 text-xs rounded-sm px-3"
                  onClick={() => createMut.mutate()}
                  disabled={createMut.isPending || !form.title || !form.description}
                  data-testid="btn-create-task"
                >
                  {createMut.isPending ? "..." : "Post"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-8 text-xs rounded-sm px-3"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        <div className="label-micro mb-4">Tasks</div>
        {isLoading ? (
          <p className="text-[13px] text-muted-foreground font-sans">Loading...</p>
        ) : (myTasks || []).length === 0 ? (
          <div className="py-12 text-center text-[13px] text-muted-foreground font-sans">
            No tasks yet.
          </div>
        ) : (
          <div className="space-y-2">
            {(myTasks || []).map((task: any, i: number) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 rounded-md bg-card border border-card-border flex items-center justify-between gap-3 group hover:shadow-sm transition-shadow"
                data-testid={`company-task-${task.id}`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-serif text-foreground truncate leading-snug">
                    {task.title}
                  </div>
                  <div className="text-[11px] font-sans text-muted-foreground flex items-center gap-2 mt-0.5">
                    <span className="num-display">{task.estimatedHours}h</span>
                    <span className="num-display">${(task.bounty / 100).toFixed(0)}</span>
                    {/* Category badge */}
                    <span
                      className="px-1.5 py-0.5 rounded-sm text-[10px] font-mono"
                      style={{
                        color: catColor[task.category] || "#666",
                        background: `${catColor[task.category] || "#666"}18`,
                      }}
                    >
                      {task.category}
                    </span>
                    {/* Status badge */}
                    <span
                      className={`label-micro text-[10px] ${
                        task.status === "open"
                          ? "text-primary"
                          : task.status === "completed"
                          ? "text-green-600"
                          : ""
                      }`}
                    >
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
                <Link href={`/tasks/${task.id}`}>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-7 text-[11px] rounded-sm px-2 gap-0.5 shrink-0"
                    data-testid={`btn-manage-${task.id}`}
                  >
                    Manage <ArrowRight className="w-2.5 h-2.5" />
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
