"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");
type Interview = {
  id: number;
  scheduled_at: string;
  interview_type: string;
  meeting_link: string | null;
  location: string;
  notes: string;
  status: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone?: string;
  job_title: string;
  application: number;
};
function getStatusStyle(status: string) {
  switch (status) {
    case "Completed":
      return "bg-emerald-100 text-emerald-700";
    case "Cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-indigo-100 text-indigo-700";
  }
}
function InterviewCard({ interview }: { interview: Interview }) {
  const date = new Date(interview.scheduled_at);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {interview.applicant_name}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {interview.applicant_email}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
            interview.status
          )}`}
        >
          {interview.status}
        </span>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">
            Job Position
          </p>
          <p className="mt-1 font-semibold text-slate-800">
            {interview.job_title}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">
            Interview Date
          </p>
          <p className="mt-1 font-semibold text-slate-800">
            {Number.isNaN(date.getTime())
              ? interview.scheduled_at
              : date.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">
            Interview Type
          </p>
          <p className="mt-1 font-semibold text-slate-800">
            {interview.interview_type}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">
            Contact Number
          </p>
          <p className="mt-1 font-semibold text-slate-800">
            {interview.applicant_phone || "Not provided"}
          </p>
        </div>
      </div>
      {interview.interview_type === "Online" && interview.meeting_link && (
        <a
          href={interview.meeting_link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block font-semibold text-indigo-600 hover:underline"
        >
          Join Meeting →
        </a>
      )}
      {interview.interview_type === "Offline" && interview.location && (
        <p className="mt-4 text-sm text-slate-600">
          Location: {interview.location}
        </p>
      )}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <Link
          href={`/dashboard/interviews/${interview.id}`}
          className="inline-flex items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
}
export default function InterviewsPage() {
  const router = useRouter();
  const [upcoming, setUpcoming] = useState<Interview[]>([]);
  const [history, setHistory] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.replace("/login");
      return;
    }
    let isMounted = true;
    async function loadInterviews() {
      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };
        const [upcomingResponse, historyResponse] = await Promise.all([
          fetch(`${API_URL}/api/applications/employer-upcoming-interviews/`, {
            headers,
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/applications/employer-interview-history/`, {
            headers,
            cache: "no-store",
          }),
        ]);
        if (
          upcomingResponse.status === 401 ||
          historyResponse.status === 401
        ) {
          router.replace("/login");
          return;
        }
        if (!upcomingResponse.ok || !historyResponse.ok) {
          throw new Error("Unable to load interviews. Please try again.");
        }
        const upcomingData = await upcomingResponse.json();
        const historyData = await historyResponse.json();
        if (isMounted) {
          setUpcoming(
            Array.isArray(upcomingData)
              ? upcomingData
              : upcomingData.results || []
          );
          setHistory(
            Array.isArray(historyData)
              ? historyData
              : historyData.results || []
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    loadInterviews();
    return () => {
      isMounted = false;
    };
  }, [router]);
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-slate-600">
          Loading interviews...
        </p>
      </main>
    );
  }
  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6">
        <p className="text-lg font-bold text-red-600">{error}</p>
        <Link
          href="/dashboard"
          className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white"
        >
          Back to Dashboard
        </Link>
      </main>
    );
  }
  return (
    <main className="min-h-screen bg-[#F5F7FC] px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>
        <div className="mb-10 mt-6">
          <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
            Employer Workspace
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 md:text-4xl">
            Interview Management
          </h1>
          <p className="mt-3 text-slate-500">
            Manage upcoming interviews and review your interview history.
          </p>
        </div>
        <div className="mb-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Upcoming Interviews
            </p>
            <p className="mt-3 text-3xl font-extrabold text-indigo-600">
              {upcoming.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Completed Interviews
            </p>
            <p className="mt-3 text-3xl font-extrabold text-emerald-600">
              {history.filter((item) => item.status === "Completed").length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">
              Cancelled Interviews
            </p>
            <p className="mt-3 text-3xl font-extrabold text-red-600">
              {history.filter((item) => item.status === "Cancelled").length}
            </p>
          </div>
        </div>
        <section className="mb-12">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Upcoming Interviews
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your scheduled candidate interviews.
              </p>
            </div>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-700">
              {upcoming.length}
            </span>
          </div>
          {upcoming.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <h3 className="text-lg font-bold text-slate-700">
                No Upcoming Interviews
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Your scheduled interviews will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {upcoming.map((interview) => (
                <InterviewCard key={interview.id} interview={interview} />
              ))}
            </div>
          )}
        </section>
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Interview History
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review completed and cancelled interviews.
              </p>
            </div>
            <span className="rounded-full bg-slate-200 px-3 py-1 text-sm font-bold text-slate-700">
              {history.length}
            </span>
          </div>
          {history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <h3 className="text-lg font-bold text-slate-700">
                No Interview History
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Completed and cancelled interviews will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {history.map((interview) => (
                <InterviewCard key={interview.id} interview={interview} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
