import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { Star, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { useRef, useEffect, useState } from "react";

function AnimNum({ target }: { target: number }) {
  const [v, setV] = useState(0);
  const triggered = useRef(false);
  useEffect(() => {
    if (target === 0 || triggered.current) return;
    triggered.current = true;
    const start = performance.now();
    const animate = (now: number) => {
      const p = Math.min((now - start) / 1200, 1);
      setV(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [target]);
  return <span>{v}</span>;
}

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }),
};

export default function SkillsPassport() {
  const [, params] = useRoute("/student/passport/:userId");
  const userId = Number(params?.userId);
  const { user } = useAuth();
  const { data, isLoading } = useQuery<any>({
    queryKey: ["/api/students", userId, "passport"],
    enabled: !!userId,
  });

  if (isLoading)
    return (
      <AppShell>
        <div className="max-w-[640px] mx-auto p-5 text-muted-foreground text-sm font-sans">
          Loading...
        </div>
      </AppShell>
    );

  const entries = data?.entries || [];
  const profile = data?.profile;
  const passportUser = data?.user;
  const allSkills: Record<string, number> = {};
  entries.forEach((e: any) => {
    JSON.parse(e.verifiedSkills || "[]").forEach((s: string) => {
      allSkills[s] = (allSkills[s] || 0) + 1;
    });
  });
  const sortedSkills = Object.entries(allSkills).sort((a, b) => b[1] - a[1]);
  const avgRating =
    entries.length > 0
      ? (entries.reduce((sum: number, e: any) => sum + e.rating, 0) / entries.length).toFixed(1)
      : "—";

  // Stat accent colors
  const statColors = [
    "hsl(225 45% 48%)",   // indigo for tasks
    "hsl(16 55% 55%)",    // coral for skills
    "hsl(145 40% 40%)",   // green for avg rating
  ];

  return (
    <AppShell>
      {/* Painterly library banner — TALLER */}
      <div className="relative h-52 sm:h-64 overflow-hidden grain-overlay">
        <img
          src="./art-library-desk.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-background" />
        <div className="absolute bottom-6 left-0 right-0 px-6">
          <div className="max-w-[640px] mx-auto">
            <div className="label-micro text-white/50 mb-1 tracking-widest">Skills Passport</div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-2xl sm:text-3xl text-white drop-shadow-md leading-tight"
              data-testid="passport-name"
            >
              {passportUser?.name}
            </motion.h1>
            <p className="text-white/60 text-[13px] font-sans mt-1">
              {profile?.school}
              {profile?.major ? ` · ${profile.major}` : ""}
              {profile?.graduationYear ? ` · ${profile.graduationYear}` : ""}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-[640px] mx-auto py-7 px-5">
        {user && (
          <Link href="/student/dashboard">
            <span className="label-micro flex items-center gap-1 cursor-pointer hover:text-foreground mb-6 w-fit">
              <ArrowLeft className="w-3 h-3" /> back
            </span>
          </Link>
        )}

        {/* Stats card */}
        <div className="grid grid-cols-3 gap-6 mb-10 p-5 rounded-md bg-card border border-card-border">
          {[
            { value: entries.length, label: "tasks", isStar: false },
            { value: sortedSkills.length, label: "skills", isStar: false },
            { value: parseFloat(avgRating as string) || 0, label: "avg rating", isStar: true },
          ].map((s, i) => (
            <motion.div
              key={i}
              custom={i}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="text-center"
            >
              <div
                className="num-display text-3xl font-medium text-foreground flex items-center justify-center gap-1"
                data-testid={`passport-${s.label.replace(" ", "-")}`}
              >
                {s.isStar ? (
                  <>
                    {avgRating}
                    <Star className="w-4 h-4 fill-current" style={{ color: "hsl(16 55% 55%)" }} />
                  </>
                ) : (
                  <AnimNum target={s.value} />
                )}
              </div>
              <div className="label-micro mt-1">{s.label}</div>
              {/* Accent bar */}
              <div
                className="mt-2 h-0.5 mx-auto rounded-full"
                style={{
                  background: statColors[i],
                  width: `${Math.max(20, s.value * 10)}px`,
                  maxWidth: "60px",
                }}
              />
            </motion.div>
          ))}
        </div>

        {/* Skills section */}
        {sortedSkills.length > 0 && (
          <section className="mb-10">
            <div className="label-micro mb-3">Verified skills</div>
            <div className="flex flex-wrap gap-1.5">
              {sortedSkills.map(([skill, count], i) => (
                <motion.span
                  key={skill}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="text-[11px] font-mono px-2 py-1 rounded-sm border"
                  style={{
                    color: "hsl(16 55% 55%)",
                    background: "hsl(16 55% 55% / 0.08)",
                    borderColor: "hsl(16 55% 55% / 0.25)",
                  }}
                  data-testid={`passport-skill-${skill}`}
                >
                  {skill}
                  {count > 1 && <span className="ml-1 font-semibold">&times;{count}</span>}
                </motion.span>
              ))}
            </div>
          </section>
        )}

        {/* Task history */}
        <section>
          <div className="label-micro mb-4">Completed tasks</div>
          {entries.length === 0 ? (
            <p className="text-[13px] text-muted-foreground font-sans py-6 text-center">
              No completed tasks yet.
            </p>
          ) : (
            <div className="space-y-3">
              {entries.map((entry: any, i: number) => {
                const skills: string[] = JSON.parse(entry.verifiedSkills || "[]");
                return (
                  <motion.div
                    key={entry.id}
                    custom={i}
                    initial="hidden"
                    animate="visible"
                    variants={fadeUp}
                    className="p-4 rounded-md bg-card border border-card-border hover:shadow-sm transition-shadow"
                    data-testid={`passport-entry-${entry.id}`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <div className="text-sm font-serif text-foreground leading-snug">
                          {entry.taskTitle}
                        </div>
                        <div className="text-[12px] font-sans text-muted-foreground mt-0.5">
                          {entry.companyName} &middot; {entry.category}
                        </div>
                      </div>
                      <div className="flex gap-0.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              n <= entry.rating ? "fill-current" : "text-muted-foreground/15"
                            }`}
                            style={n <= entry.rating ? { color: "hsl(16 55% 55%)" } : undefined}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {skills.map((s) => (
                        <span
                          key={s}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm border"
                          style={{
                            color: "hsl(16 55% 55%)",
                            background: "hsl(16 55% 55% / 0.07)",
                            borderColor: "hsl(16 55% 55% / 0.2)",
                          }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="text-[11px] num-display text-muted-foreground">
                      {new Date(entry.completedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
