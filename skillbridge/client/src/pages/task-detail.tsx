import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AppShell } from "@/components/app-shell";
import { Star, CheckCircle2, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function TaskDetail() {
  const [, params] = useRoute("/tasks/:id");
  const taskId = Number(params?.id);
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: task, isLoading } = useQuery<any>({
    queryKey: ["/api/tasks", taskId],
    enabled: !!taskId,
  });
  const { data: apps } = useQuery<any[]>({
    queryKey: ["/api/tasks", taskId, "applications"],
    enabled: !!taskId && user?.role === "company",
  });
  const { data: subs } = useQuery<any[]>({
    queryKey: ["/api/tasks", taskId, "submissions"],
    enabled: !!taskId,
  });
  const { data: review } = useQuery<any>({
    queryKey: ["/api/tasks", taskId, "review"],
    enabled: !!taskId,
  });

  const [coverNote, setCoverNote] = useState("");
  const [showApply, setShowApply] = useState(false);
  const applyMut = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/applications", { taskId, studentId: user?.id, coverNote }),
    onSuccess: () => {
      toast({ title: "Applied" });
      setShowApply(false);
      setCoverNote("");
      queryClient.invalidateQueries({ queryKey: ["/api/students", user?.id, "applications"] });
    },
  });

  const [subUrl, setSubUrl] = useState("");
  const [subNotes, setSubNotes] = useState("");
  const [showSubmit, setShowSubmit] = useState(false);
  const submitMut = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/submissions", {
        taskId,
        studentId: user?.id,
        submissionUrl: subUrl,
        notes: subNotes,
      }),
    onSuccess: () => {
      toast({ title: "Submitted" });
      setShowSubmit(false);
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "submissions"] });
    },
  });

  const acceptMut = useMutation({
    mutationFn: (appId: number) =>
      apiRequest("PATCH", `/api/applications/${appId}`, { status: "accepted" }),
    onSuccess: () => {
      toast({ title: "Accepted" });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId] });
    },
  });

  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [showReview, setShowReview] = useState(false);
  const reviewMut = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/reviews", {
        taskId,
        studentId: task?.acceptedStudentId,
        companyId: user?.id,
        rating,
        feedback,
      }),
    onSuccess: () => {
      toast({ title: "Reviewed" });
      setShowReview(false);
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId, "review"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks", taskId] });
    },
  });

  if (isLoading)
    return (
      <AppShell>
        <div className="max-w-[700px] mx-auto p-5 text-muted-foreground text-sm font-sans">
          Loading...
        </div>
      </AppShell>
    );
  if (!task)
    return (
      <AppShell>
        <div className="max-w-[700px] mx-auto p-5 text-sm font-sans">Not found</div>
      </AppShell>
    );

  const skills: string[] = JSON.parse(task.requiredSkills || "[]");
  const isOwner = user?.role === "company" && user.id === task.companyId;
  const isStudent = user?.role === "student";
  const isAccepted = task.acceptedStudentId === user?.id;
  const hasSub = subs?.some((s: any) => s.studentId === user?.id);

  return (
    <AppShell>
      {/* Painterly bridge banner — used for all task categories */}
      <div className="relative h-40 sm:h-52 overflow-hidden grain-overlay">
        <img
          src="./art-bridge.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-background" />
        <div className="absolute bottom-5 left-0 right-0 px-6">
          <div className="max-w-[700px] mx-auto">
            <div className="flex items-center gap-2 mb-1">
              <span className="label-micro text-white/50 text-[10px]">{task.category}</span>
              <span
                className={`label-micro text-[10px] ${
                  task.status === "open" ? "text-green-400" : "text-white/50"
                }`}
              >
                {task.status.replace("_", " ")}
              </span>
            </div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-xl sm:text-2xl text-white drop-shadow-md leading-tight"
              data-testid="task-title"
            >
              {task.title}
            </motion.h1>
            <div className="text-white/50 text-[12px] font-sans mt-0.5">{task.companyName}</div>
          </div>
        </div>
      </div>

      <div className="max-w-[700px] mx-auto py-6 px-5">
        <Link href={isOwner ? "/company/dashboard" : "/student/dashboard"}>
          <span className="label-micro flex items-center gap-1 cursor-pointer hover:text-foreground mb-6 w-fit">
            <ArrowLeft className="w-3 h-3" /> back
          </span>
        </Link>

        {/* Meta strip */}
        <div className="flex items-center gap-5 py-3 border-y border-border mb-6 text-[12px] font-sans text-muted-foreground">
          <span>
            <span className="num-display font-medium text-foreground">{task.estimatedHours}</span>{" "}
            hours
          </span>
          <span>
            <span className="num-display font-medium text-foreground">
              ${(task.bounty / 100).toFixed(0)}
            </span>{" "}
            bounty
          </span>
          <span>
            Due{" "}
            {new Date(task.deadline).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>

        <p
          className="text-sm font-sans text-foreground leading-relaxed mb-6"
          data-testid="task-desc"
        >
          {task.description}
        </p>

        {/* Required skills */}
        <div className="mb-6">
          <div className="label-micro mb-2">Required skills</div>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <span
                key={s}
                className="text-[11px] font-mono px-2 py-0.5 rounded-sm border"
                style={{
                  color: "hsl(225 45% 48%)",
                  background: "hsl(225 45% 32% / 0.08)",
                  borderColor: "hsl(225 45% 32% / 0.2)",
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Deliverables */}
        <div className="mb-8 p-4 rounded-md bg-card border border-card-border">
          <div className="label-micro mb-1">Deliverables</div>
          <p className="text-[13px] font-sans text-muted-foreground">{task.deliverables}</p>
        </div>

        {/* Apply — student action */}
        {isStudent && task.status === "open" && !showApply && (
          <Button
            size="sm"
            className="h-8 text-xs rounded-sm px-4 mb-5"
            onClick={() => setShowApply(true)}
            data-testid="btn-apply"
          >
            Apply
          </Button>
        )}
        {showApply && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-card-border rounded-md p-4 mb-5 bg-card"
          >
            <div className="label-micro mb-2">Cover note</div>
            <Textarea
              data-testid="input-cover-note"
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              rows={3}
              className="text-sm rounded-sm font-sans mb-3"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                className="h-7 text-[11px] rounded-sm px-3"
                onClick={() => applyMut.mutate()}
                disabled={applyMut.isPending || !coverNote}
                data-testid="btn-submit-application"
              >
                {applyMut.isPending ? "..." : "Submit"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="h-7 text-[11px] rounded-sm px-3"
                onClick={() => setShowApply(false)}
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        )}

        {/* Submit Work — accepted student */}
        {isStudent &&
          isAccepted &&
          task.status === "in_progress" &&
          !hasSub &&
          !showSubmit && (
            <Button
              size="sm"
              className="h-8 text-xs rounded-sm px-4 mb-5"
              onClick={() => setShowSubmit(true)}
              data-testid="btn-start-submit"
            >
              Submit Work
            </Button>
          )}
        {showSubmit && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-card-border rounded-md p-4 mb-5 bg-card"
          >
            <div className="label-micro mb-2">Submit work</div>
            <div className="space-y-3">
              <div>
                <Label className="label-micro mb-1 block text-[10px]">URL</Label>
                <Input
                  data-testid="input-sub-url"
                  value={subUrl}
                  onChange={(e) => setSubUrl(e.target.value)}
                  className="h-8 text-sm rounded-sm font-mono"
                />
              </div>
              <div>
                <Label className="label-micro mb-1 block text-[10px]">Notes</Label>
                <Textarea
                  data-testid="input-sub-notes"
                  value={subNotes}
                  onChange={(e) => setSubNotes(e.target.value)}
                  rows={2}
                  className="text-sm rounded-sm font-sans"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="h-7 text-[11px] rounded-sm px-3"
                  onClick={() => submitMut.mutate()}
                  disabled={submitMut.isPending || !subUrl}
                  data-testid="btn-confirm-submit"
                >
                  {submitMut.isPending ? "..." : "Submit"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-7 text-[11px] rounded-sm px-3"
                  onClick={() => setShowSubmit(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </motion.div>
        )}
        {hasSub && (
          <div className="flex items-center gap-2 text-sm text-primary font-sans py-3">
            <CheckCircle2 className="w-3.5 h-3.5" /> Work submitted
          </div>
        )}

        {/* Applicants — company view */}
        {isOwner && apps && apps.length > 0 && (
          <section className="mt-8">
            <div className="label-micro mb-3">Applicants ({apps.length})</div>
            <div className="space-y-3">
              {apps.map((app: any) => {
                const ss: string[] = app.studentProfile
                  ? JSON.parse(app.studentProfile.skills || "[]")
                  : [];
                return (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-md bg-card border border-card-border hover:shadow-sm transition-shadow"
                    data-testid={`applicant-${app.id}`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-serif text-foreground">
                          {app.studentName}
                        </span>
                        <span
                          className="num-display text-[11px] font-medium px-1.5 py-0.5 rounded-sm"
                          style={{
                            color: "hsl(225 45% 48%)",
                            background: "hsl(225 45% 32% / 0.08)",
                          }}
                          data-testid={`app-score-${app.id}`}
                        >
                          {app.matchScore}%
                        </span>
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
                      </div>
                      {app.status === "pending" && task.status === "open" && (
                        <Button
                          size="sm"
                          className="h-6 text-[11px] rounded-sm px-2"
                          onClick={() => acceptMut.mutate(app.id)}
                          data-testid={`btn-accept-${app.id}`}
                        >
                          Accept
                        </Button>
                      )}
                    </div>
                    <div
                      className="text-[11px] font-sans italic mb-1.5"
                      style={{ color: "hsl(225 45% 48%)", opacity: 0.8 }}
                      data-testid={`app-reason-${app.id}`}
                    >
                      {app.matchExplanation}
                    </div>
                    <p className="text-[13px] font-sans text-muted-foreground mb-2">
                      {app.coverNote}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {ss.slice(0, 5).map((s) => (
                        <span
                          key={s}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm border"
                          style={{
                            color: "hsl(225 45% 48%)",
                            background: "hsl(225 45% 32% / 0.07)",
                            borderColor: "hsl(225 45% 32% / 0.18)",
                          }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Submissions & Review — company view */}
        {isOwner && subs && subs.length > 0 && (
          <section className="mt-8">
            <div className="label-micro mb-3">Submissions</div>
            {subs.map((sub: any) => (
              <motion.div
                key={sub.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-md bg-card border border-card-border mb-3 hover:shadow-sm transition-shadow"
                data-testid={`submission-${sub.id}`}
              >
                <div className="text-sm font-serif text-foreground mb-1">{sub.studentName}</div>
                <a
                  href={sub.submissionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[12px] hover:underline"
                  style={{ color: "hsl(225 45% 48%)" }}
                >
                  {sub.submissionUrl}
                </a>
                {sub.notes && (
                  <p className="text-[13px] font-sans text-muted-foreground mt-1">{sub.notes}</p>
                )}
              </motion.div>
            ))}
            {!review && !showReview && task.status !== "completed" && (
              <Button
                size="sm"
                className="h-8 text-xs rounded-sm px-4"
                onClick={() => setShowReview(true)}
                data-testid="btn-start-review"
              >
                Leave Review
              </Button>
            )}
            {showReview && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-card-border rounded-md p-4 bg-card mt-3"
              >
                <div className="label-micro mb-2">Review</div>
                <div className="flex gap-0.5 mb-3">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setRating(n)}
                      data-testid={`star-${n}`}
                      className="p-0.5"
                      style={{ color: n <= rating ? "hsl(16 55% 55%)" : "hsl(0 0% 80%)" }}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>
                <Textarea
                  data-testid="input-feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={2}
                  className="text-sm rounded-sm font-sans mb-3"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="h-7 text-[11px] rounded-sm px-3"
                    onClick={() => reviewMut.mutate()}
                    disabled={reviewMut.isPending || !feedback}
                    data-testid="btn-submit-review"
                  >
                    {reviewMut.isPending ? "..." : "Submit"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-7 text-[11px] rounded-sm px-3"
                    onClick={() => setShowReview(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </motion.div>
            )}
          </section>
        )}

        {/* Existing review */}
        {review && (
          <div className="mt-6 pt-4 border-t border-border">
            <div className="label-micro mb-2">Review</div>
            <div className="flex gap-0.5 mb-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-3.5 h-3.5 ${
                    n <= review.rating ? "fill-current" : "text-muted-foreground/20"
                  }`}
                  style={n <= review.rating ? { color: "hsl(16 55% 55%)" } : undefined}
                />
              ))}
            </div>
            <p className="text-[13px] font-sans text-muted-foreground">{review.feedback}</p>
          </div>
        )}
      </div>
    </AppShell>
  );
}
