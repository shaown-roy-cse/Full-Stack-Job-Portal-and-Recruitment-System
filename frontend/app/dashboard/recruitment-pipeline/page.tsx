
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type Status =
  | "Pending"
  | "Reviewed"
  | "Shortlisted"
  | "Accepted"
  | "Rejected";

type Applicant = {
  id: number;
  applicant_name: string;
  applicant_email: string;
  phone?: string;
  job_title: string;
  status: string;
  applied_at: string;
  resume_download_url: string | null;
};

const columns: {
  title: Status;
  color: string;
  badge: string;
  icon: string;
  description: string;
}[] = [
  {
    title: "Pending",
    color: "border-amber-400",
    badge: "bg-amber-50 text-amber-700",
    icon: "⏳",
    description: "Awaiting review",
  },
  {
    title: "Reviewed",
    color: "border-violet-500",
    badge: "bg-violet-50 text-violet-700",
    icon: "👁",
    description: "Under consideration",
  },
  {
    title: "Shortlisted",
    color: "border-emerald-500",
    badge: "bg-emerald-50 text-emerald-700",
    icon: "⭐",
    description: "Promising candidates",
  },
  {
    title: "Accepted",
    color: "border-blue-500",
    badge: "bg-blue-50 text-blue-700",
    icon: "✓",
    description: "Successfully selected",
  },
  {
    title: "Rejected",
    color: "border-rose-500",
    badge: "bg-rose-50 text-rose-700",
    icon: "✕",
    description: "Not selected",
  },
];

export default function RecruitmentPipelinePage() {
  const router = useRouter();

  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // Load applicants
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
        throw new Error("Unable to load applications.");
      }

      const data = await response.json();

      setApplicants(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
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
  }, [router]);

  // Update applicant status
  async function updateStatus(
    applicationId: number,
    status: Status
  ) {
    if (!token || updatingId !== null) return;

    const applicant = applicants.find(
      (item) => item.id === applicationId
    );

    if (!applicant || applicant.status === status) return;

    setUpdatingId(applicationId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/api/applications/${applicationId}/update-status/`,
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
            "Unable to update status."
        );
      }

      setApplicants((previous) =>
        previous.map((item) =>
          item.id === applicationId
            ? { ...item, status }
            : item
        )
      );

      setSuccess(
        `${applicant.applicant_name} moved to ${status}.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed."
      );
    } finally {
      setUpdatingId(null);
      setDraggedId(null);
    }
  }

  // Drag and Drop
  function handleDrop(status: Status) {
    if (draggedId !== null) {
      updateStatus(draggedId, status);
    }
  }

  // Avatar initials
  function initials(name: string) {
    return (
      name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase() || "A"
    );
  }

  // Date formatting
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

  // Resume download
  async function downloadResume(applicant: Applicant) {
    if (!token || !applicant.resume_download_url) return;

    setDownloadingId(applicant.id);
    setError("");

    try {
      const resumeUrl = new URL(
        applicant.resume_download_url,
        API_URL
      ).toString();

      const response = await fetch(resumeUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Resume download failed.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `resume-${applicant.id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Download failed."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  // Search and filter
  const filteredApplicants = applicants.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (item.applicant_name || "").toLowerCase().includes(searchText) ||
      (item.applicant_email || "").toLowerCase().includes(searchText) ||
      (item.job_title || "").toLowerCase().includes(searchText);

    const matchesStatus =
      filterStatus === "All" || item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const total = applicants.length;
  const shortlisted = applicants.filter(
    (item) => item.status === "Shortlisted"
  ).length;
  const accepted = applicants.filter(
    (item) => item.status === "Accepted"
  ).length;
  const pending = applicants.filter(
    (item) => item.status === "Pending"
  ).length;
  const rejected = applicants.filter(
    (item) => item.status === "Rejected"
  ).length;

  return (
    <main className="min-h-screen bg-[#F5F7FC] px-4 py-6 text-slate-800 md:px-8 md:py-9">

      <div className="mx-auto max-w-[1800px]">

        {/* Header */}
        <header className="mb-8 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#111936] via-[#202C57] to-[#4338A8] p-6 text-white shadow-xl md:p-9">

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

            <div>
              <Link
                href="/dashboard/applicants"
                className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-200 transition hover:text-white"
              >
                ← Back to Applicant Management
              </Link>

              <div className="flex items-center gap-2">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[2px] text-indigo-100">
                  EMPLOYER WORKSPACE
                </span>

                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs text-indigo-100">
                  Recruitment Active
                </span>
              </div>

              <h1 className="mt-5 text-3xl font-black tracking-tight md:text-5xl">
                Recruitment Pipeline
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100/80 md:text-base">
                Your complete hiring journey, organized in one
                powerful workspace. Track candidates and build
                your dream team.
              </p>
            </div>

            <button
              onClick={() => loadApplicants(token)}
              disabled={loading || !token}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white shadow-lg backdrop-blur transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="text-lg">↻</span>
              Refresh Pipeline
            </button>

          </div>

          <div className="mt-8 flex flex-wrap gap-6 border-t border-white/15 pt-6">
            <div>
              <p className="text-xs text-indigo-200">Total Candidates</p>
              <p className="mt-1 text-2xl font-black">{total}</p>
            </div>

            <div>
              <p className="text-xs text-indigo-200">Shortlisted</p>
              <p className="mt-1 text-2xl font-black">{shortlisted}</p>
            </div>

            <div>
              <p className="text-xs text-indigo-200">Accepted</p>
              <p className="mt-1 text-2xl font-black">{accepted}</p>
            </div>
          </div>
        </header>

        {/* Statistics */}
        <section className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">

          {[
            {
              title: "Total Applicants",
              count: total,
              icon: "👥",
              color: "from-indigo-500 to-blue-600",
            },
            {
              title: "Pending Review",
              count: pending,
              icon: "⏳",
              color: "from-amber-400 to-orange-500",
            },
            {
              title: "Shortlisted",
              count: shortlisted,
              icon: "⭐",
              color: "from-emerald-400 to-teal-600",
            },
            {
              title: "Accepted",
              count: accepted,
              icon: "✓",
              color: "from-blue-500 to-indigo-600",
            },
            {
              title: "Rejected",
              count: rejected,
              icon: "✕",
              color: "from-rose-400 to-red-600",
            },
          ].map((stat) => (
            <div
              key={stat.title}
              className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  {stat.title}
                </span>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-lg text-white shadow-md`}
                >
                  {stat.icon}
                </div>
              </div>

              <p className="mt-4 text-3xl font-black text-slate-900">
                {stat.count}
              </p>

              <p className="mt-1 text-[11px] font-medium text-slate-400">
                Current applications
              </p>
            </div>
          ))}

        </section>

        {/* Messages */}
        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
            <span>⚠ {error}</span>
            <button
              onClick={() => setError("")}
              className="text-xl"
            >
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
            <span>✓ {success}</span>
            <button
              onClick={() => setSuccess("")}
              className="text-xl"
            >
              ×
            </button>
          </div>
        )}

        {/* Search and Filters */}
        <section className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

            <div>
              <h2 className="text-lg font-black text-slate-900">
                Candidate Management
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Search, filter and organize your applicants.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <div className="relative min-w-0 sm:w-72">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                  ⌕
                </span>

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search candidates..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="All">All Status</option>
                {columns.map((column) => (
                  <option key={column.title} value={column.title}>
                    {column.title}
                  </option>
                ))}
              </select>

            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-500">
              Showing{" "}
              <span className="text-indigo-600">
                {filteredApplicants.length}
              </span>{" "}
              of {total} candidates
            </p>

            {(search || filterStatus !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilterStatus("All");
                }}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                Clear Filters ×
              </button>
            )}
          </div>

        </section>

        {/* Recruitment Pipeline */}
        {loading ? (
          <div className="rounded-3xl border border-slate-100 bg-white p-20 text-center shadow-sm">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

            <p className="mt-5 text-sm font-bold text-slate-600">
              Loading Recruitment Pipeline...
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Preparing your candidate workspace
            </p>
          </div>
        ) : filteredApplicants.length === 0 ? (
          <div className="rounded-3xl border border-slate-100 bg-white px-5 py-20 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-4xl">
              👥
            </div>

            <h3 className="mt-5 text-xl font-black text-slate-900">
              {total === 0
                ? "No Applicants Yet"
                : "No Matching Candidates"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {total === 0
                ? "Applications will appear here when candidates apply for your jobs."
                : "Try changing your search or filter to find candidates."}
            </p>

            {total > 0 && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilterStatus("All");
                }}
                className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-5">

            {columns.map((column) => {
              const candidates = filteredApplicants.filter(
                (item) => item.status === column.title
              );

              return (
                <section
                  key={column.title}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    handleDrop(column.title);
                  }}
                  className={`min-w-0 overflow-hidden rounded-2xl border border-slate-200 border-t-[5px] ${column.color} bg-[#EDF0F7] transition-colors`}
                >

                  {/* Column Header */}
                  <div className="border-b border-slate-200 bg-white p-4">

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">
                          {column.icon}
                        </span>

                        <h2 className="text-sm font-black text-slate-800">
                          {column.title}
                        </h2>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${column.badge}`}
                      >
                        {candidates.length}
                      </span>
                    </div>

                    <p className="mt-2 text-[10px] font-medium text-slate-400">
                      {column.description}
                    </p>
                  </div>

                  {/* Candidate Cards */}
                  <div className="max-h-[750px] min-h-[250px] space-y-3 overflow-y-auto p-3">

                    {candidates.length === 0 ? (
                      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white/60 px-3 py-10 text-center">
                        <p className="text-2xl opacity-40">
                          👤
                        </p>

                        <p className="mt-2 text-xs font-bold text-slate-400">
                          No candidates
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          Drop candidates here
                        </p>
                      </div>
                    ) : (
                      candidates.map((applicant) => (
                        <article
                          key={applicant.id}
                          draggable={updatingId === null}
                          onDragStart={() => setDraggedId(applicant.id)}
                          onDragEnd={() => setDraggedId(null)}
                          className={`group cursor-grab rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg active:cursor-grabbing ${
                            draggedId === applicant.id
                              ? "scale-95 opacity-40"
                              : ""
                          }`}
                        >

                          {/* Candidate Profile */}
                          <div className="flex items-start gap-3">

                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-black text-white shadow-md">
                              {initials(
                                applicant.applicant_name || "Applicant"
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <h3 className="break-words text-sm font-black text-slate-900">
                                {applicant.applicant_name ||
                                  "Unknown Applicant"}
                              </h3>

                              <p className="mt-1 break-all text-[10px] leading-4 text-slate-500">
                                {applicant.applicant_email}
                              </p>
                            </div>

                          </div>

                          {/* Job Information */}
                          <div className="mt-4 rounded-xl bg-slate-50 p-3">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Applied Position
                            </p>

                            <p className="mt-2 break-words text-xs font-extrabold text-indigo-700">
                              💼 {applicant.job_title}
                            </p>

                            <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2">
                              <span className="text-[10px] text-slate-400">
                                Applied Date
                              </span>

                              <span className="text-[10px] font-bold text-slate-600">
                                {formatDate(applicant.applied_at)}
                              </span>
                            </div>
                          </div>

                          {/* Phone */}
                          {applicant.phone && (
                            <p className="mt-3 break-all text-xs text-slate-500">
                              <span className="mr-2">☎</span>
                              {applicant.phone}
                            </p>
                          )}

                          {/* Resume */}
                          {applicant.resume_download_url && (
                            <button
                              type="button"
                              disabled={downloadingId === applicant.id}
                              onClick={() => downloadResume(applicant)}
                              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {downloadingId === applicant.id ? (
                                <>
                                  <span className="animate-spin">◌</span>
                                  Downloading...
                                </>
                              ) : (
                                <>
                                  <span>↓</span>
                                  Download Resume
                                </>
                              )}
                            </button>
                          )}

                          {/* Status Select */}
                          <div className="mt-3">
                            <label
                              htmlFor={`status-${applicant.id}`}
                              className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                            >
                              Update Status
                            </label>

                            <select
                              id={`status-${applicant.id}`}
                              value={applicant.status}
                              disabled={updatingId === applicant.id}
                              onChange={(e) =>
                                updateStatus(
                                  applicant.id,
                                  e.target.value as Status
                                )
                              }
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 disabled:opacity-50"
                            >
                              {columns.map((option) => (
                                <option
                                  key={option.title}
                                  value={option.title}
                                >
                                  {option.title}
                                </option>
                              ))}
                            </select>
                          </div>

                          {updatingId === applicant.id && (
                            <p className="mt-2 text-center text-[10px] font-semibold text-indigo-600">
                              Updating status...
                            </p>
                          )}

                          <div className="mt-3 border-t border-slate-100 pt-3 text-center">
                            <p className="text-[10px] font-semibold text-slate-400">
                              ⋮⋮ Drag card to move candidate
                            </p>
                          </div>

                        </article>
                      ))
                    )}

                  </div>
                </section>
              );
            })}

          </div>
        )}

        {/* Footer */}
        <footer className="mt-10 border-t border-slate-200 py-6 text-center">
          <p className="text-xs font-semibold text-slate-400">
            © 2026 JobPortal · Smart Recruitment Management
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            Built for better hiring decisions.
          </p>
        </footer>

      </div>
    </main>
  );
}
