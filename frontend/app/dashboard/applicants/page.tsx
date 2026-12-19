
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type Applicant = {
  id: number;
  applicant_name: string;
  applicant_email: string;
  phone?: string;
  job_title: string;
  status: string;
  cover_letter?: string;
  applied_at: string;
  resume_download_url: string | null;
};

type Interview = {
  id: number;
  application: number;
  applicant_name: string;
  applicant_email: string;
  job_title: string;
  scheduled_at: string;
  interview_type: "Online" | "Offline";
  meeting_link: string | null;
  location: string;
  notes: string;
  status: string;
};

type ApplicationStatus =
  | "Pending"
  | "Reviewed"
  | "Shortlisted"
  | "Rejected"
  | "Accepted";

export default function ApplicantsPage() {
  const router = useRouter();

  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [interviewsLoading, setInterviewsLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [selectedApplicant, setSelectedApplicant] =
    useState<Applicant | null>(null);

  // Interview Form States
  const [showInterviewForm, setShowInterviewForm] = useState(false);
  const [scheduling, setScheduling] = useState(false);

  const [applicationId, setApplicationId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [interviewType, setInterviewType] =
    useState<"Online" | "Offline">("Online");
  const [meetingLink, setMeetingLink] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  // Load Applicants
  async function loadApplicants(accessToken: string) {
    if (!accessToken) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/applications/employer-applications/`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
        }
      );

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load applicants.");
      }

      const data = await response.json();

      setApplicants(
        Array.isArray(data)
          ? data
          : Array.isArray(data.results)
            ? data.results
            : []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  // Load Upcoming Interviews
  async function loadInterviews(accessToken: string) {
    if (!accessToken) return;

    setInterviewsLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/applications/employer-upcoming-interviews/`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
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
        Array.isArray(data)
          ? data
          : Array.isArray(data.results)
            ? data.results
            : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load interviews."
      );
    } finally {
      setInterviewsLoading(false);
    }
  }

  // Authentication
  useEffect(() => {
    const accessToken = localStorage.getItem("access_token");
    const role = localStorage.getItem("role");

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    if (role !== "employer") {
      router.replace("/dashboard");
      return;
    }

    setToken(accessToken);
    loadApplicants(accessToken);
    loadInterviews(accessToken);
  }, [router]);

  // Update Application Status
  async function updateStatus(
    id: number,
    status: ApplicationStatus
  ) {
    if (!token || updatingId !== null) return;

    if (
      !window.confirm(
        `Are you sure you want to change status to ${status}?`
      )
    ) return;

    setUpdatingId(id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/api/applications/${id}/update-status/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.status?.[0] ||
            "Unable to update application."
        );
      }

      setApplicants((previous) =>
        previous.map((a) =>
          a.id === id ? { ...a, status } : a
        )
      );

      setSelectedApplicant((previous) =>
        previous?.id === id
          ? { ...previous, status }
          : previous
      );

      setSuccess(`Application status changed to ${status}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // Resume Download
  async function downloadResume(applicant: Applicant) {
    if (!token || !applicant.resume_download_url) return;

    setDownloadingId(applicant.id);
    setError("");

    try {
      const resumeUrl = applicant.resume_download_url.startsWith("http")
        ? applicant.resume_download_url
        : `${API_URL}${applicant.resume_download_url}`;

      const response = await fetch(resumeUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to download resume.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `resume-${applicant.id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Download failed."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  // Schedule Interview
  async function scheduleInterview(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!token || scheduling) return;

    setError("");
    setSuccess("");

    if (!applicationId) {
      setError("Please select an applicant.");
      return;
    }

    if (!scheduledAt) {
      setError("Please select interview date and time.");
      return;
    }

    if (new Date(scheduledAt).getTime() <= Date.now()) {
      setError("Interview date must be in the future.");
      return;
    }

    if (interviewType === "Online" && !meetingLink.trim()) {
      setError("Meeting link is required for online interviews.");
      return;
    }

    if (interviewType === "Offline" && !location.trim()) {
      setError("Location is required for offline interviews.");
      return;
    }

    setScheduling(true);

    try {
      const payload = {
        application: Number(applicationId),
        scheduled_at: new Date(scheduledAt).toISOString(),
        interview_type: interviewType,
        meeting_link:
          interviewType === "Online" ? meetingLink.trim() : "",
        location:
          interviewType === "Offline" ? location.trim() : "",
        notes: notes.trim(),
      };

      const response = await fetch(
        `${API_URL}/api/applications/schedule-interview/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail =
          data.detail ||
          data.application?.[0] ||
          data.scheduled_at?.[0] ||
          data.meeting_link?.[0] ||
          data.location?.[0];

        throw new Error(
          detail || "Unable to schedule interview."
        );
      }

      setSuccess("Interview scheduled successfully!");

      setApplicationId("");
      setScheduledAt("");
      setInterviewType("Online");
      setMeetingLink("");
      setLocation("");
      setNotes("");

      setShowInterviewForm(false);

      await loadInterviews(token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Interview scheduling failed."
      );
    } finally {
      setScheduling(false);
    }
  }

  // Filter Applicants
  const filteredApplicants = useMemo(() => {
    return applicants.filter((applicant) => {
      const matchesFilter =
        filter === "All" || applicant.status === filter;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        applicant.applicant_name?.toLowerCase().includes(searchText) ||
        applicant.applicant_email?.toLowerCase().includes(searchText) ||
        applicant.job_title?.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [applicants, filter, search]);

  const counts = {
    total: applicants.length,
    pending: applicants.filter((a) => a.status === "Pending").length,
    reviewed: applicants.filter((a) => a.status === "Reviewed").length,
    shortlisted: applicants.filter((a) => a.status === "Shortlisted").length,
    accepted: applicants.filter((a) => a.status === "Accepted").length,
    rejected: applicants.filter((a) => a.status === "Rejected").length,
  };

  const cards = [
    { label: "Total Applicants", value: counts.total, icon: "👥" },
    { label: "Pending Review", value: counts.pending, icon: "⏳" },
    { label: "Reviewed", value: counts.reviewed, icon: "📋" },
    { label: "Shortlisted", value: counts.shortlisted, icon: "⭐" },
    { label: "Accepted", value: counts.accepted, icon: "✓" },
  ];

  function statusStyle(status: string) {
    switch (status) {
      case "Shortlisted":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Rejected":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "Accepted":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Reviewed":
        return "bg-violet-50 text-violet-700 border-violet-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  }

  function getInitials(name: string) {
    return (
      name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() || "A"
    );
  }

  function formatDate(date: string) {
    if (!date) return "N/A";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatDateTime(date: string) {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "N/A";

    return parsed.toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <main className="min-h-screen bg-[#F5F7FC] px-4 py-7 text-slate-800 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-9">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm hover:bg-indigo-50"
          >
            ← Go to Recruitment Pipeline
          </Link>

          <div className="mt-7 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                EMPLOYER WORKSPACE
              </div>

              <h1 className="text-3xl font-black text-slate-900 md:text-4xl">
                Applicant Management
              </h1>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                Manage applicants, review candidate profiles and schedule interviews.
              </p>
            </div>

            <Link
              href="/dashboard/shortlisted-candidates"
              className="rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-emerald-700"
            >
              ★ Shortlisted Candidates →
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((card, index) => (
            <div
              key={card.label}
              className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500">
                  {card.label}
                </p>
                <span className="text-2xl">{card.icon}</span>
              </div>

              <p className="mt-5 text-3xl font-black text-slate-900">
                {card.value}
              </p>
            </div>
          ))}
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
            <span>⚠ {error}</span>
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
            <span>✓ {success}</span>
            <button onClick={() => setSuccess("")}>×</button>
          </div>
        )}

        {/* Interview Scheduling Section */}
        <section className="mb-8 overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-4 border-b border-indigo-100 bg-indigo-50/60 p-6 md:flex-row md:items-center md:p-8">
            <div>
              <span className="text-xs font-bold tracking-widest text-indigo-600">
                RECRUITMENT MANAGEMENT
              </span>

              <h2 className="mt-2 text-2xl font-black text-slate-900">
                Interview Scheduling
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Schedule interviews and manage your upcoming sessions.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setError("");
                setShowInterviewForm(!showInterviewForm);
              }}
              disabled={applicants.length === 0}
              className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {showInterviewForm ? "Close Form" : "+ Schedule Interview"}
            </button>
          </div>

          {/* Interview Form */}
          {showInterviewForm && (
            <form
              onSubmit={scheduleInterview}
              className="space-y-5 border-b border-slate-100 p-6 md:p-8"
            >
              <h3 className="text-lg font-black text-slate-900">
                Schedule New Interview
              </h3>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Select Applicant *
                </label>

                <select
                  required
                  value={applicationId}
                  onChange={(e) => setApplicationId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">Choose an applicant</option>

                  {applicants.map((applicant) => (
                    <option key={applicant.id} value={applicant.id}>
                      {applicant.applicant_name} — {applicant.job_title} (Application #{applicant.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Interview Date & Time *
                </label>

                <input
                  type="datetime-local"
                  required
                  value={scheduledAt}
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 16)}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Interview Type *
                </label>

                <select
                  value={interviewType}
                  onChange={(e) =>
                    setInterviewType(e.target.value as "Online" | "Offline")
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="Online">Online Interview</option>
                  <option value="Offline">Offline Interview</option>
                </select>
              </div>

              {interviewType === "Online" && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Meeting Link *
                  </label>

                  <input
                    type="url"
                    required
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="https://meet.google.com/..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {interviewType === "Offline" && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Interview Location *
                  </label>

                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter office address"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Interview Notes
                </label>

                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add interview instructions or additional notes..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={scheduling}
                  className="rounded-xl bg-indigo-600 px-7 py-3 font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50"
                >
                  {scheduling ? "Scheduling..." : "✓ Confirm Interview"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowInterviewForm(false)}
                  className="rounded-xl border border-slate-200 px-7 py-3 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Upcoming Interviews */}
          <div className="p-6 md:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  Upcoming Interviews
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your scheduled candidate interviews.
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadInterviews(token)}
                disabled={interviewsLoading}
                className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
              >
                ↻ Refresh
              </button>
            </div>

            {interviewsLoading ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Loading upcoming interviews...
              </div>
            ) : interviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
                <div className="text-4xl">📅</div>

                <h4 className="mt-4 font-bold text-slate-800">
                  No Upcoming Interviews
                </h4>

                <p className="mt-2 text-sm text-slate-500">
                  Your scheduled interviews will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {interviews.map((interview) => (
                  <article
                    key={interview.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-black text-slate-900">
                          {interview.applicant_name || "Candidate"}
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          {interview.applicant_email}
                        </p>
                      </div>

                      <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusStyle("Shortlisted")}`}>
                        {interview.status}
                      </span>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
                      <p>
                        <span className="font-bold text-slate-600">
                          Position:
                        </span>{" "}
                        {interview.job_title}
                      </p>

                      <p>
                        <span className="font-bold text-slate-600">
                          Date:
                        </span>{" "}
                        {formatDateTime(interview.scheduled_at)}
                      </p>

                      <p>
                        <span className="font-bold text-slate-600">
                          Type:
                        </span>{" "}
                        {interview.interview_type}
                      </p>

                      {interview.interview_type === "Online" &&
                        interview.meeting_link && (
                          <a
                            href={interview.meeting_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 font-bold text-white hover:bg-indigo-700"
                          >
                            Join Meeting →
                          </a>
                        )}

                      {interview.interview_type === "Offline" && (
                        <p>
                          <span className="font-bold text-slate-600">
                            Location:
                          </span>{" "}
                          {interview.location}
                        </p>
                      )}

                      {interview.notes && (
                        <div className="rounded-xl bg-slate-50 p-3">
                          <p className="font-bold text-slate-600">
                            Notes
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-slate-500">
                            {interview.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Applicant Management */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-indigo-50/40 p-6 md:p-8">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900">
                  All Applications
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Review and manage your candidates.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-xl border bg-white px-4 py-3 text-xs font-bold text-slate-600">
                  {filteredApplicants.length} Candidates
                </span>

                <button
                  onClick={() => loadApplicants(token)}
                  disabled={loading}
                  className="rounded-xl border bg-white px-4 py-3 text-sm font-bold text-slate-600 hover:border-indigo-300"
                >
                  ↻ Refresh
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 lg:flex-row">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate name, email or job title..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm outline-none focus:border-indigo-400"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm"
              >
                {[
                  "All",
                  "Pending",
                  "Reviewed",
                  "Shortlisted",
                  "Accepted",
                  "Rejected",
                ].map((s) => (
                  <option key={s} value={s}>
                    {s === "All" ? "All Applications" : s}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
              {[
                "All",
                "Pending",
                "Reviewed",
                "Shortlisted",
                "Accepted",
                "Rejected",
              ].map((status) => {
                const count =
                  status === "All"
                    ? counts.total
                    : applicants.filter((a) => a.status === status).length;

                return (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold ${
                      filter === status
                        ? "bg-indigo-600 text-white"
                        : "border bg-white text-slate-500"
                    }`}
                  >
                    {status} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="p-16 text-center text-slate-500">
              Loading applicants...
            </div>
          ) : filteredApplicants.length === 0 ? (
            <div className="p-16 text-center">
              <p className="text-3xl">📋</p>
              <h3 className="mt-4 font-bold text-slate-800">
                No applicants found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredApplicants.map((applicant) => (
                <article
                  key={applicant.id}
                  className="p-6 transition hover:bg-indigo-50/30 md:p-8"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                    <div className="flex min-w-0 flex-1 gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-black text-white">
                        {getInitials(applicant.applicant_name || "Applicant")}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-black text-slate-900">
                            {applicant.applicant_name || "Unknown Applicant"}
                          </h3>

                          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusStyle(applicant.status)}`}>
                            {applicant.status}
                          </span>
                        </div>

                        <p className="mt-2 break-all text-sm text-slate-500">
                          ✉ {applicant.applicant_email}
                        </p>

                        {applicant.phone && (
                          <p className="mt-1 text-sm text-slate-500">
                            ☎ {applicant.phone}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-3">
                          <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                            💼 {applicant.job_title}
                          </span>

                          <span className="text-xs text-slate-400">
                            Applied: {formatDate(applicant.applied_at)}
                          </span>
                        </div>

                        {applicant.cover_letter && (
                          <details className="mt-4">
                            <summary className="cursor-pointer text-sm font-bold text-indigo-600">
                              View Cover Letter
                            </summary>

                            <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                              {applicant.cover_letter}
                            </p>
                          </details>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 xl:max-w-[450px] xl:justify-end">
                      <button
                        onClick={() => setSelectedApplicant(applicant)}
                        className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        👤 View Profile
                      </button>

                      {applicant.resume_download_url && (
                        <button
                          onClick={() => downloadResume(applicant)}
                          disabled={downloadingId !== null}
                          className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-700 disabled:opacity-50"
                        >
                          {downloadingId === applicant.id
                            ? "Downloading..."
                            : "↓ Resume"}
                        </button>
                      )}

                      <button
                        onClick={() => updateStatus(applicant.id, "Reviewed")}
                        disabled={updatingId !== null || applicant.status === "Reviewed"}
                        className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-700 disabled:opacity-40"
                      >
                        Reviewed
                      </button>

                      <button
                        onClick={() => updateStatus(applicant.id, "Accepted")}
                        disabled={updatingId !== null || applicant.status === "Accepted"}
                        className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40"
                      >
                        {updatingId === applicant.id ? "Updating..." : "✓ Accept"}
                      </button>

                      <button
                        onClick={() => updateStatus(applicant.id, "Rejected")}
                        disabled={updatingId !== null || applicant.status === "Rejected"}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 disabled:opacity-40"
                      >
                        ✕ Reject
                      </button>

                      <button
                        onClick={() => updateStatus(applicant.id, "Shortlisted")}
                        disabled={updatingId !== null || applicant.status === "Shortlisted"}
                        className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40"
                      >
                        ★ Shortlist
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Candidate Profile Modal */}
        {selectedApplicant && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedApplicant(null);
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="my-auto w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between bg-indigo-700 p-7 text-white">
                <div>
                  <p className="text-xs font-bold tracking-widest">
                    CANDIDATE PROFILE
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    {selectedApplicant.applicant_name}
                  </h2>

                  <p className="mt-2 text-sm text-indigo-100">
                    Application #{selectedApplicant.id}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedApplicant(null)}
                  className="text-3xl"
                >
                  ×
                </button>
              </div>

              <div className="max-h-[65vh] space-y-6 overflow-y-auto p-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold text-slate-400">
                      FULL NAME
                    </p>
                    <p className="mt-2 font-bold">
                      {selectedApplicant.applicant_name}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold text-slate-400">
                      EMAIL
                    </p>
                    <a
                      href={`mailto:${selectedApplicant.applicant_email}`}
                      className="mt-2 block break-all font-bold text-indigo-600"
                    >
                      {selectedApplicant.applicant_email}
                    </a>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold text-slate-400">
                      PHONE
                    </p>
                    <p className="mt-2 font-bold">
                      {selectedApplicant.phone || "Not provided"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold text-slate-400">
                      APPLICATION DATE
                    </p>
                    <p className="mt-2 font-bold">
                      {formatDate(selectedApplicant.applied_at)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-indigo-50 p-5">
                  <p className="text-xs font-bold text-indigo-500">
                    APPLIED POSITION
                  </p>
                  <h3 className="mt-2 text-xl font-black text-indigo-900">
                    {selectedApplicant.job_title}
                  </h3>

                  <p className="mt-3 text-sm font-bold">
                    Status: {selectedApplicant.status}
                  </p>
                </div>

                <div>
                  <h3 className="mb-3 font-black">Cover Letter</h3>

                  <div className="rounded-xl border border-slate-200 p-5">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                      {selectedApplicant.cover_letter || "No cover letter provided."}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-black">Resume</h3>

                  {selectedApplicant.resume_download_url ? (
                    <button
                      onClick={() => downloadResume(selectedApplicant)}
                      disabled={downloadingId !== null}
                      className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                    >
                      {downloadingId === selectedApplicant.id
                        ? "Downloading..."
                        : "↓ Download Resume"}
                    </button>
                  ) : (
                    <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                      No resume has been uploaded.
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t bg-slate-50 p-5 text-right">
                <button
                  onClick={() => setSelectedApplicant(null)}
                  className="rounded-xl bg-slate-900 px-7 py-3 text-sm font-bold text-white"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        )}

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-7 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 JobPortal. All rights reserved.</p>
          <p className="font-semibold">
            Employer Workspace · Applicant Management
          </p>
        </footer>
      </div>
    </main>
  );
}
