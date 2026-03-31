import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/app-shell";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.45 },
  }),
};

export default function Admin() {
  const { data: users } = useQuery<any[]>({ queryKey: ["/api/admin/users"] });
  const { data: tasks } = useQuery<any[]>({ queryKey: ["/api/tasks"] });
  const { data: stats } = useQuery<any>({ queryKey: ["/api/stats"] });

  const statItems = stats
    ? [
        { n: stats.totalStudents, l: "students" },
        { n: stats.totalCompanies, l: "companies" },
        { n: stats.totalTasks, l: "tasks" },
        { n: stats.completedTasks, l: "completed" },
      ]
    : [];

  return (
    <AppShell>
      {/* Painterly hero banner */}
      <div className="relative h-40 sm:h-52 overflow-hidden grain-overlay">
        <img
          src="./art-hero.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-background" />
        <div className="absolute bottom-5 left-0 right-0 px-6">
          <div className="max-w-[720px] mx-auto">
            <div className="label-micro text-white/50 mb-1 tracking-widest">Overview</div>
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-2xl sm:text-3xl text-white drop-shadow-md leading-tight"
            >
              Admin
            </motion.h1>
          </div>
        </div>
      </div>

      <div className="max-w-[720px] mx-auto py-8 px-5">
        {/* Stats cards */}
        {stats && (
          <div className="grid grid-cols-4 gap-4 mb-10">
            {statItems.map((s, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="p-4 rounded-md bg-card border border-card-border text-center hover:shadow-sm transition-shadow"
              >
                <div className="num-display text-2xl font-medium text-foreground">{s.n}</div>
                <div className="label-micro mt-1">{s.l}</div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Users */}
        <section className="mb-8">
          <div className="label-micro mb-3">Users ({users?.length || 0})</div>
          <div className="space-y-1.5">
            {(users || []).map((u: any, i: number) => (
              <motion.div
                key={u.id}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="py-2 px-3 rounded-md bg-card border border-card-border flex items-center justify-between gap-3"
                data-testid={`admin-user-${u.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="num-display text-[11px] text-muted-foreground w-5 text-right">
                    {u.id}
                  </span>
                  <span className="text-sm font-serif text-foreground truncate">{u.name}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{u.username}</span>
                </div>
                <span className="label-micro text-[10px] shrink-0">{u.role}</span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Tasks */}
        <section>
          <div className="label-micro mb-3">Tasks ({tasks?.length || 0})</div>
          <div className="space-y-1.5">
            {(tasks || []).map((t: any, i: number) => (
              <motion.div
                key={t.id}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="py-2 px-3 rounded-md bg-card border border-card-border flex items-center justify-between gap-3"
                data-testid={`admin-task-${t.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="num-display text-[11px] text-muted-foreground w-5 text-right">
                    {t.id}
                  </span>
                  <span className="text-sm font-serif text-foreground truncate max-w-[260px]">
                    {t.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="num-display text-[11px] text-muted-foreground">
                    ${(t.bounty / 100).toFixed(0)}
                  </span>
                  <span
                    className={`label-micro text-[10px] ${
                      t.status === "open"
                        ? "text-primary"
                        : t.status === "completed"
                        ? "text-green-600"
                        : ""
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
