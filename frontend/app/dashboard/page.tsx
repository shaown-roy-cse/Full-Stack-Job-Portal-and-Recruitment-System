
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AnalyticsSection from "./AnalyticsSection";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type Notification = {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

type UpcomingInterview = {
  id: number;
  scheduled_at: string;
  interview_type: string;
  meeting_link: string | null;
  location: string;
  notes: string;
  status: string;
  job_title: string;
  applicant_name: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [username, setUsername] = useState("User");
  const [role, setRole] = useState("");
  const [token, setToken] = useState("");

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Candidate Upcoming Interviews
  const [interviews, setInterviews] = useState<UpcomingInterview[]>([]);

  // Employer Upcoming Interviews
  const [employerInterviews, setEmployerInterviews] = useState<UpcomingInterview[]>([]);

  // Employer Interview History
  const [interviewHistory, setInterviewHistory] = useState<UpcomingInterview[]>([]);

  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewError, setInterviewError] = useState("");

  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const isEmployer = role === "employer";
  const isCandidate = role === "job_seeker";

  // LOGIN AND USER INFORMATION
  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    setToken(accessToken);
    setUsername(localStorage.getItem("username") || "User");
    setRole(localStorage.getItem("role") || "");

    fetch(`${API_URL}/api/notifications/unread-count/`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    })
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return null;
        }

        if (!res.ok) {
          throw new Error("Unable to load notifications");
        }

        return res.json();
      })
      .then((data) => {
        if (data) {
          setUnreadCount(data.unread_count);
        }
      })
      .catch((err) => console.error(err));
  }, [router]);

  // CANDIDATE UPCOMING INTERVIEWS
  useEffect(() => {
    if (!token || role !== "job_seeker") return;

    async function fetchUpcomingInterviews() {
      setInterviewLoading(true);
      setInterviewError("");

      try {
        const response = await fetch(
          `${API_URL}/api/applications/my-upcoming-interviews/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load upcoming interviews.");
        }

        const data = await response.json();

        setInterviews(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        setInterviewError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setInterviewLoading(false);
      }
    }

    fetchUpcomingInterviews();
  }, [token, role, router]);

  // EMPLOYER UPCOMING INTERVIEWS
  useEffect(() => {
    if (!token || role !== "employer") return;

    async function fetchEmployerUpcomingInterviews() {
      setInterviewLoading(true);
      setInterviewError("");

      try {
        const response = await fetch(
          `${API_URL}/api/applications/employer-upcoming-interviews/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load employer upcoming interviews.");
        }

        const data = await response.json();

        setEmployerInterviews(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        setInterviewError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setInterviewLoading(false);
      }
    }

    fetchEmployerUpcomingInterviews();
  }, [token, role, router]);

  // EMPLOYER INTERVIEW HISTORY
  useEffect(() => {
    if (!token || role !== "employer") return;

    async function fetchInterviewHistory() {
      setHistoryLoading(true);
      setHistoryError("");

      try {
        const response = await fetch(
          `${API_URL}/api/applications/employer-interview-history/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load interview history.");
        }

        const data = await response.json();

        setInterviewHistory(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        setHistoryError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setHistoryLoading(false);
      }
    }

    fetchInterviewHistory();
  }, [token, role, router]);

  // NOTIFICATIONS
  async function fetchNotifications() {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/notifications/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.results || [];

      setNotifications(list);

      const countResponse = await fetch(
        `${API_URL}/api/notifications/unread-count/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (countResponse.ok) {
        const countData = await countResponse.json();
        setUnreadCount(countData.unread_count);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function toggleNotifications() {
    const next = !showNotifications;
    setShowNotifications(next);

    if (next) {
      await fetchNotifications();
    }
  }

  async function markAsRead(id: number) {
    try {
      const response = await fetch(
        `${API_URL}/api/notifications/${id}/read/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ is_read: true }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update notification.");
      }

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, is_read: true } : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Update failed."
      );
    }
  }

  function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    router.replace("/login");
  }

  const initial = username.charAt(0).toUpperCase();

  // REUSABLE INTERVIEW CARD
  function InterviewCard({
    interview,
    history = false,
  }: {
    interview: UpcomingInterview;
    history?: boolean;
  }) {
    const interviewDate = new Date(interview.scheduled_at);

    const statusStyle =
      interview.status === "Completed"
        ? "bg-emerald-100 text-emerald-700"
        : interview.status === "Cancelled"
        ? "bg-red-100 text-red-700"
        : "bg-indigo-100 text-indigo-700";

    return (
      <article
        className={`overflow-hidden rounded-[24px] border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${
          history
            ? "border-slate-200"
            : "border-indigo-100"
        }`}
      >
        <div
          className={`flex items-center justify-between border-b p-5 ${
            history
              ? "border-slate-100 bg-slate-50"
              : "border-indigo-100 bg-gradient-to-r from-indigo-50 to-blue-50"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl text-white ${
                history ? "bg-slate-600" : "bg-indigo-600"
              }`}
            >
              {history ? "📋" : "📅"}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {history ? "Interview Record" : "Interview Schedule"}
              </p>

              <h3 className="mt-1 font-extrabold text-slate-900">
                {interview.job_title || "Job Interview"}
              </h3>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle}`}
          >
            {interview.status}
          </span>
        </div>

        <div className="p-6">
          {isEmployer && (
            <div className="mb-4 rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Candidate
              </p>
              <p className="mt-1 font-bold text-slate-800">
                {interview.applicant_name || "Candidate"}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-400">
                INTERVIEW DATE
              </p>
              <p className="mt-2 text-sm font-bold text-slate-800">
                {interviewDate.toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-400">
                INTERVIEW TIME
              </p>
              <p className="mt-2 text-sm font-bold text-slate-800">
                {interviewDate.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-400">
                INTERVIEW TYPE
              </p>
              <p className="mt-2 text-sm font-bold text-slate-800">
                {interview.interview_type}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-400">
                STATUS
              </p>
              <p className="mt-2 text-sm font-bold text-slate-800">
                {interview.status}
              </p>
            </div>
          </div>

          {interview.interview_type === "Offline" && interview.location && (
            <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                📍 Interview Location
              </p>
              <p className="mt-2 text-sm font-semibold text-amber-950">
                {interview.location}
              </p>
            </div>
          )}

          {interview.interview_type === "Online" && interview.meeting_link && (
            <div className="mt-4 rounded-2xl border border-blue-100 bg-blue-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                💻 Online Meeting
              </p>

              {!history && interview.status === "Scheduled" ? (
                <a
                  href={interview.meeting_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Join Meeting ↗
                </a>
              ) : (
                <a
                  href={interview.meeting_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 break-all text-sm font-semibold text-blue-700 hover:underline"
                >
                  View Meeting Link ↗
                </a>
              )}
            </div>
          )}

          {interview.notes && (
            <div className="mt-4 rounded-2xl border border-purple-100 bg-purple-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-purple-700">
                📝 Interview Notes
              </p>
              <p className="mt-2 text-sm leading-6 text-purple-950">
                {interview.notes}
              </p>
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <main className="flex min-h-screen bg-[#F5F7FC] text-slate-800">

      {/* SIDEBAR */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#10172A] text-white md:flex">

        <Link
          href="/"
          className="flex h-20 items-center gap-3 border-b border-white/10 px-7"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-xl font-black shadow-lg">
            J
          </div>

          <span className="text-xl font-extrabold tracking-tight">
            Job<span className="text-blue-400">Portal</span>
          </span>
        </Link>

        <div className="px-5 pt-9">
          <p className="mb-5 px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Workspace
          </p>

          <Link
            href="/dashboard"
            className="mb-2 flex items-center gap-3 rounded-xl border border-blue-400/20 bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3.5 font-semibold text-white shadow-lg"
          >
            <span className="text-lg">▦</span>
            Dashboard
          </Link>

          <Link
            href="/jobs"
            className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <span className="text-lg">⌕</span>
            Browse Jobs
          </Link>

          {isEmployer && (
            <>
              <Link
                href="/dashboard/create-job"
                className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-emerald-300 transition hover:bg-white/10"
              >
                ＋ Create New Job
              </Link>

              <Link
                href="/dashboard/applicants"
                className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-300 transition hover:bg-white/10"
              >
                👥 Applicant Management
              </Link>

              <Link
                href="/dashboard/shortlisted-candidates"
                className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-300 transition hover:bg-white/10"
              >
                ★ Shortlisted Candidates
              </Link>
            </>
          )}

          <button
            onClick={toggleNotifications}
            className="flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-sm text-slate-300 transition hover:bg-white/10"
          >
            <span>♧ Notifications</span>

            {unreadCount > 0 && (
              <span className="rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 text-lg font-bold">
              {initial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{username}</p>
              <p className="mt-1 text-xs text-slate-400">
                {isEmployer ? "Employer" : "Job Seeker"}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 flex-1">

        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/70 bg-white/90 px-5 shadow-sm backdrop-blur-xl md:px-10">

          <div>
            <p className="text-xs font-medium text-slate-400">
              Workspace / Dashboard
            </p>

            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
              Dashboard
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={toggleNotifications}
                aria-label="Notifications"
                className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-purple-200 bg-purple-50 text-xl text-purple-700 shadow-sm"
              >
                ♧

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white ring-2 ring-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-14 z-50 w-[340px] max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

                  <div className="flex items-center justify-between border-b border-slate-100 bg-purple-50/70 p-4">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Notifications
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Your latest updates
                      </p>
                    </div>

                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
                      {unreadCount} Unread
                    </span>
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {loading && (
                      <p className="p-6 text-center text-sm text-slate-500">
                        Loading...
                      </p>
                    )}

                    {error && (
                      <p className="p-5 text-sm text-red-600">
                        {error}
                      </p>
                    )}

                    {!loading && !error && notifications.length === 0 && (
                      <p className="p-8 text-center text-sm text-slate-500">
                        No notifications yet.
                      </p>
                    )}

                    {!loading &&
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`border-b border-slate-100 p-4 transition hover:bg-slate-50 ${
                            !item.is_read ? "bg-purple-50/50" : ""
                          }`}
                        >
                          <p className="font-semibold text-slate-800">
                            {item.title}
                          </p>

                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            {item.message}
                          </p>

                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-xs text-slate-400">
                              {new Date(item.created_at).toLocaleString()}
                            </span>

                            {!item.is_read && (
                              <button
                                onClick={() => markAsRead(item.id)}
                                className="text-xs font-bold text-purple-700 hover:underline"
                              >
                                Mark Read
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>

                  <button
                    onClick={fetchNotifications}
                    disabled={loading}
                    className="w-full bg-slate-50 py-3 text-sm font-bold text-purple-700 hover:bg-purple-50 disabled:opacity-50"
                  >
                    Refresh Notifications
                  </button>
                </div>
              )}
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-blue-100 bg-gradient-to-br from-blue-100 to-indigo-100 font-bold text-blue-700">
              {initial}
            </div>
          </div>
        </header>

        {/* DASHBOARD BODY */}
        <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 md:py-10">

          {/* WELCOME BANNER */}
          <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1D4ED8] via-[#315DEB] to-[#5145CD] p-7 text-white shadow-xl shadow-blue-200/60 md:p-11">

            <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[50px] border-white/[0.07]" />

            <div className="pointer-events-none absolute -bottom-32 right-36 h-72 w-72 rounded-full bg-purple-400/20 blur-2xl" />

            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-bold tracking-[0.16em] text-blue-50 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                {isEmployer
                  ? "EMPLOYER WORKSPACE"
                  : "YOUR CAREER JOURNEY STARTS HERE"}
              </span>

              <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
                Welcome back,
                <br />
                <span className="text-blue-100">{username}!</span>
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-7 text-blue-100 md:text-base">
                {isEmployer
                  ? "Manage your recruitment activities, review applicants and find the right candidates for your company."
                  : "Discover exciting opportunities, explore new careers and take the next step toward your professional future."}
              </p>

              <Link
                href={isEmployer ? "/dashboard/create-job" : "/jobs"}
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-blue-700 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50"
              >
                {isEmployer ? "+ Create New Job" : "Explore Jobs"}
                <span className="text-lg">→</span>
              </Link>
            </div>
          </section>

          {/* EMPLOYER UPCOMING INTERVIEWS */}
          {isEmployer && (
            <section className="mt-11">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-1.5 rounded-full bg-indigo-600" />
                    <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                      Upcoming Interviews
                    </h2>
                  </div>

                  <p className="ml-3.5 mt-2 text-sm text-slate-500">
                    Manage your scheduled candidate interviews.
                  </p>
                </div>

                <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-bold text-indigo-700">
                  {employerInterviews.length} Upcoming
                </span>
              </div>

              {interviewLoading && (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                  Loading upcoming interviews...
                </div>
              )}

              {interviewError && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                  {interviewError}
                </div>
              )}

              {!interviewLoading &&
                !interviewError &&
                employerInterviews.length === 0 && (
                  <div className="rounded-[24px] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
                      📅
                    </div>

                    <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                      No Upcoming Interviews
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      You have no upcoming scheduled interviews.
                    </p>

                    <Link
                      href="/dashboard/applicants"
                      className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                    >
                      Manage Applicants →
                    </Link>
                  </div>
                )}

              {!interviewLoading &&
                employerInterviews.length > 0 && (
                  <div className="grid gap-6 lg:grid-cols-2">
                    {employerInterviews.map((interview) => (
                      <InterviewCard
                        key={interview.id}
                        interview={interview}
                      />
                    ))}
                  </div>
                )}
            </section>
          )}

          {/* EMPLOYER INTERVIEW HISTORY */}
          {isEmployer && (
            <section className="mt-11">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-1.5 rounded-full bg-slate-600" />
                    <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                      Interview History
                    </h2>
                  </div>

                  <p className="ml-3.5 mt-2 text-sm text-slate-500">
                    Review completed and cancelled interviews.
                  </p>
                </div>

                <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700">
                  {interviewHistory.length} Records
                </span>
              </div>

              {historyLoading && (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                  Loading interview history...
                </div>
              )}

              {historyError && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                  {historyError}
                </div>
              )}

              {!historyLoading &&
                !historyError &&
                interviewHistory.length === 0 && (
                  <div className="rounded-[24px] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-3xl">
                      📋
                    </div>

                    <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                      No Interview History
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      Completed and cancelled interviews will appear here.
                    </p>
                  </div>
                )}

              {!historyLoading &&
                interviewHistory.length > 0 && (
                  <>
                    <div className="mb-4 flex flex-wrap gap-3">
                      <span className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-700">
                        Completed:{" "}
                        {interviewHistory.filter(
                          (item) => item.status === "Completed"
                        ).length}
                      </span>

                      <span className="rounded-full bg-red-100 px-4 py-2 text-xs font-bold text-red-700">
                        Cancelled:{" "}
                        {interviewHistory.filter(
                          (item) => item.status === "Cancelled"
                        ).length}
                      </span>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      {interviewHistory.map((interview) => (
                        <InterviewCard
                          key={interview.id}
                          interview={interview}
                          history
                        />
                      ))}
                    </div>
                  </>
                )}
            </section>
          )}

          {/* CANDIDATE UPCOMING INTERVIEWS */}
          {isCandidate && (
            <section className="mt-11">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-1.5 rounded-full bg-indigo-600" />
                    <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                      Upcoming Interviews
                    </h2>
                  </div>

                  <p className="ml-3.5 mt-2 text-sm text-slate-500">
                    Stay prepared for your upcoming job interviews.
                  </p>
                </div>

                <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-bold text-indigo-700">
                  {interviews.length} Upcoming
                </span>
              </div>

              {interviewLoading && (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                  Loading your upcoming interviews...
                </div>
              )}

              {interviewError && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                  {interviewError}
                </div>
              )}

              {!interviewLoading &&
                !interviewError &&
                interviews.length === 0 && (
                  <div className="rounded-[24px] border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
                      📅
                    </div>

                    <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                      No Upcoming Interviews
                    </h3>

                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                      You don't have any scheduled interviews right now.
                      Keep applying for jobs and stay prepared!
                    </p>

                    <Link
                      href="/jobs"
                      className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
                    >
                      Browse Jobs →
                    </Link>
                  </div>
                )}

              {!interviewLoading && interviews.length > 0 && (
                <div className="grid gap-6 lg:grid-cols-2">
                  {interviews.map((interview) => (
                    <InterviewCard
                      key={interview.id}
                      interview={interview}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* QUICK ACCESS HEADING */}
          <div className="mb-6 mt-11">
            <div className="flex items-center gap-2">
              <span className="h-6 w-1.5 rounded-full bg-blue-600" />

              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                Quick Access
              </h2>
            </div>

            <p className="ml-3.5 mt-2 text-sm text-slate-500">
              {isEmployer
                ? "Manage your recruitment activities in one place."
                : "Everything you need to manage your career in one place."}
            </p>
          </div>

          {/* QUICK ACCESS CARDS */}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

            {/* CREATE JOB */}
            {isEmployer && (
              <Link
                href="/dashboard/create-job"
                className="group relative overflow-hidden rounded-[24px] border border-emerald-100 bg-gradient-to-br from-white via-emerald-50/80 to-emerald-100/70 p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-3xl text-white shadow-lg">
                  +
                </div>

                <h3 className="mt-6 text-xl font-extrabold text-emerald-950">
                  Create New Job
                </h3>

                <p className="mt-3 text-sm leading-7 text-emerald-800">
                  Post new job opportunities and find qualified candidates.
                </p>

                <div className="mt-7 flex justify-between">
                  <span className="text-sm font-bold text-emerald-700">
                    Post a Job
                  </span>
                  <span className="text-xl text-emerald-600">→</span>
                </div>
              </Link>
            )}

            {/* BROWSE JOBS */}
            <Link
              href="/jobs"
              className="group relative overflow-hidden rounded-[24px] border border-blue-100 bg-gradient-to-br from-white via-blue-50/80 to-blue-100/70 p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-lg">
                ◎
              </div>

              <h3 className="mt-6 text-xl font-extrabold text-slate-900">
                Browse Jobs
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Explore available job opportunities and find your next career.
              </p>

              <div className="mt-7 flex justify-between">
                <span className="text-sm font-bold text-blue-700">
                  Explore opportunities
                </span>
                <span className="text-xl text-blue-600">→</span>
              </div>
            </Link>

            {/* APPLICANT MANAGEMENT */}
            {isEmployer && (
              <Link
                href="/dashboard/applicants"
                className="group relative overflow-hidden rounded-[24px] border border-purple-100 bg-gradient-to-br from-white via-purple-50/80 to-purple-100/70 p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-2xl text-white shadow-lg">
                  👥
                </div>

                <h3 className="mt-6 text-xl font-extrabold text-purple-950">
                  Applicant Management
                </h3>

                <p className="mt-3 text-sm leading-7 text-purple-800">
                  View applicants, review resumes and shortlist the best candidates.
                </p>

                <div className="mt-7 flex justify-between">
                  <span className="text-sm font-bold text-purple-700">
                    Manage applicants
                  </span>
                  <span className="text-xl text-purple-600">→</span>
                </div>
              </Link>
            )}

            {/* SHORTLISTED CANDIDATES */}
            {isEmployer && (
              <Link
                href="/dashboard/shortlisted-candidates"
                className="group relative overflow-hidden rounded-[24px] border border-amber-100 bg-gradient-to-br from-white via-amber-50/80 to-amber-100/70 p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-2xl text-white shadow-lg">
                  ★
                </div>

                <h3 className="mt-6 text-xl font-extrabold text-amber-950">
                  Shortlisted Candidates
                </h3>

                <p className="mt-3 text-sm leading-7 text-amber-900">
                  View and manage candidates you have shortlisted for your job openings.
                </p>

                <div className="mt-7 flex justify-between">
                  <span className="text-sm font-bold text-amber-700">
                    View shortlisted candidates
                  </span>
                  <span className="text-xl text-amber-600">→</span>
                </div>
              </Link>
            )}

            {/* NOTIFICATIONS */}
            <button
              onClick={toggleNotifications}
              className="group relative overflow-hidden rounded-[24px] border border-purple-100 bg-gradient-to-br from-white via-purple-50/80 to-purple-100/70 p-7 text-left shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600 text-2xl text-white shadow-lg">
                ♧
              </div>

              <h3 className="mt-6 text-xl font-extrabold text-purple-950">
                Notifications
              </h3>

              <p className="mt-3 text-sm leading-7 text-purple-800">
                Stay updated with important messages and account activities.
              </p>

              <div className="mt-7 flex justify-between">
                <span className="text-sm font-bold text-purple-700">
                  {unreadCount} unread notification(s)
                </span>
                <span className="text-xl text-purple-600">→</span>
              </div>
            </button>

            {/* HOME PAGE */}
            <Link
              href="/"
              className="group relative overflow-hidden rounded-[24px] border border-emerald-100 bg-gradient-to-br from-white via-emerald-50/80 to-emerald-100/70 p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-2xl text-white shadow-lg">
                ⌂
              </div>

              <h3 className="mt-6 text-xl font-extrabold text-slate-900">
                Home Page
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Visit the JobPortal homepage and discover more about us.
              </p>

              <div className="mt-7 flex justify-between">
                <span className="text-sm font-bold text-emerald-700">
                  Visit homepage
                </span>
                <span className="text-xl text-emerald-600">→</span>
              </div>
            </Link>

          </div>

          {/* EMPLOYER ANALYTICS */}
          {isEmployer && <AnalyticsSection />}

          {/* FOOTER */}
          <footer className="mt-12 border-t border-slate-200/80 pt-7 text-center">
            <p className="text-xs font-medium tracking-wide text-slate-400">
              © 2026 JobPortal. All rights reserved.
            </p>
          </footer>

        </div>
      </section>
    </main>
  );
}
