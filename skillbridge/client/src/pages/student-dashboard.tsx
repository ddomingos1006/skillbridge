import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { ArrowRight, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

// Category color mapping — deep editorial palette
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

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data: recommendedTasks, isLoading } = useQuery<any[]>({
    queryKey: ["/api/students", user?.id, "recommended-tasks"],
    enabled: !!user,
  });
  const { data: myApps } = useQuery<any[]>({
    queryKey: ["/api/students", user?.id, "applications"],
    enabled: !!user,
  });
  const { data: passport } = useQuery<any>({
    queryKey: ["/api/students", user?.id, "passport"],
    enabled: !!user,
  });

  const statusIcon = (status: string) => {
    if (status === "accepted") return <CheckCircle2 className="w-3.5 h-3.5 text-primary" />;
    if (status === "rejected") return <XCircle className="w-3.5 h-3.5 text-destructive" />;
    return <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin" />;
  };

  return (
    <AppShell>
      {/* Painterly banner — desk cathedral illustration */}
      <div className="relative h-40 sm:h-52 overflow-hidden grain-overlay">
        <img
          src="./art-desk-cathedral.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-background" />
        <div className="absolute bottom-5 left-0 right-0 px-6">
          <div className="max-w-[720px] mx-auto">
            <div className="label-micro text-white/50 mb-1 tracking-widest">Student Dashboard</div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-2xl sm:text-3xl text-white drop-shadow-md leading-tight"
            >
              {user?.name}
            </motion.h1>
            <p className="text-white/60 text-[13px] font-sans mt-1">
              Your tasks and applications
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-[720px] mx-auto py-8 px-5">
        {/* Verified skills */}
        {passport?.entries?.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-10"
          >
            <div className="label-micro mb-3">Verified skills</div>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(
                new Set(passport.entries.flatMap((e: any) => JSON.parse(e.verifiedSkills)))
              )
                .slice(0, 12)
                .map((skill: any, i: number) => (
                  <motion.span
                    key={skill}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.04 }}
                    className="text-[11px] font-mono px-2 py-0.5 rounded-sm border"
                    style={{
                      color: i % 2 === 0 ? "hsl(16 55% 55%)" : "hsl(225 45% 48%)",
                      background:
                        i % 2 === 0 ? "hsl(16 55% 55% / 0.08)" : "hsl(225 45% 32% / 0.08)",
                      borderColor:
                        i % 2 === 0 ? "hsl(16 55% 55% / 0.25)" : "hsl(225 45% 32% / 0.2)",
                    }}
                  >
                    {skill}
                  </motion.span>
                ))}
            </div>
          </motion.div>
        )}

        {/* Applications */}
        {myApps && myApps.length > 0 && (
          <section className="mb-10">
            <div className="label-micro mb-3">Applications</div>
            <div className="space-y-2">
              {myApps.map((app: any) => (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3.5 rounded-md bg-card border border-card-border flex items-center justify-between gap-3 hover:shadow-sm transition-shadow"
                  data-testid={`app-${app.id}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {statusIcon(app.status)}
                    <div className="min-w-0">
                      <Link href={`/tasks/${app.taskId}`}>
                        <span className="text-sm font-serif text-foreground hover:text-[hsl(225_45%_32%)] cursor-pointer truncate block leading-snug">
                          {app.taskTitle}
                        </span>
                      </Link>
                      <span className="text-[11px] font-sans text-muted-foreground">
                        {app.companyName}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`label-micro text-[10px] ${
                        app.status === "accepted"
                          ? "text-primary"
                          : app.status === "rejected"
                          ? "text-destructive"
                          : ""
                      }`}
                    >
                      {app.status}
                    </span>
                    {app.status === "accepted" && app.taskStatus === "in_progress" && (
                      <Link href={`/tasks/${app.taskId}`}>
                        <Button
                          size="sm"
                          className="h-6 text-[11px] rounded-sm px-2 gap-1"
                          data-testid={`btn-submit-work-${app.taskId}`}
                        >
                          Submit <ArrowRight className="w-2.5 h-2.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Recommended Tasks */}
        <section>
          <div className="label-micro mb-4">Recommended tasks</div>
          {isLoading ? (
            <div className="text-[13px] text-muted-foreground py-4 font-sans">Loading...</div>
          ) : (
            <div className="space-y-3">
              {(recommendedTasks || []).map((task: any, i: number) => (
                <motion.div
                  key={task.id}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  whileHover={{ y: -1, transition: { duration: 0.15 } }}
                  className="p-4 rounded-md bg-card border border-card-border group cursor-pointer transition-shadow hover:shadow-sm"
                  data-testid={`rec-task-${task.id}`}
                >
                  <Link href={`/tasks/${task.id}`}>
                    <div className="flex items-start justify-between gap-3 mb-1.5">
                      <span className="text-sm font-serif text-foreground group-hover:text-[hsl(225_45%_32%)] transition-colors leading-snug">
                        {task.title}
                      </span>
                      <span
                        className="num-display text-[11px] font-medium shrink-0 px-1.5 py-0.5 rounded-sm"
                        style={{
                          color: "hsl(225 45% 48%)",
                          background: "hsl(225 45% 32% / 0.08)",
                        }}
                        data-testid={`score-${task.id}`}
                      >
                        {task.matchScore}%
                      </span>
                    </div>
                    <p className="text-[12px] font-sans text-muted-foreground leading-relaxed mb-2 line-clamp-1">
                      {task.description}
                    </p>
                    <div
                      className="text-[11px] font-sans italic mb-2"
                      style={{
                        color: catColor[task.category] || "hsl(225 45% 48%)",
                        opacity: 0.75,
                      }}
                      data-testid={`match-reason-${task.id}`}
                    >
                      {task.matchExplanation}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-sans text-muted-foreground">
                      <span className="num-display">{task.estimatedHours}h</span>
                      <span className="num-display">${(task.bounty / 100).toFixed(0)}</span>
                      <span>{task.companyName}</span>
                      {/* Category badge */}
                      <span
                        className="px-1.5 py-0.5 rounded-sm text-[10px] font-mono font-medium"
                        style={{
                          color: catColor[task.category] || "#666",
                          background: `${catColor[task.category] || "#666"}18`,
                        }}
                      >
                        {task.category}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
