
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface Candidate {
  id: number;
  applicant_name: string;
  applicant_email: string;
  job_title: string;
  status: string;
  applied_at: string;
  resume_download_url: string | null;
}

export default function ShortlistedCandidatesPage() {
  const router = useRouter();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCandidates() {
      try {
        const token = localStorage.getItem("access_token");
        const role = localStorage.getItem("role");

        if (!token || role !== "employer") {
          router.replace("/login");
          return;
        }

        const response = await fetch(
          `${API_URL}/api/applications/employer-shortlisted/`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (response.status === 403) {
          throw new Error("You do not have permission to view these candidates.");
        }

        if (!response.ok) {
          throw new Error(
            `Unable to load shortlisted candidates. Status: ${response.status}`
          );
        }

        const data = await response.json();

        setCandidates(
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

    loadCandidates();
  }, [router]);

  async function downloadResume(url: string | null) {
    if (!url) {
      alert("Resume is not available.");
      return;
    }

    const token = localStorage.getItem("access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const response = await fetch(
        url.startsWith("http") ? url : `${API_URL}${url}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Resume download failed.");
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = "candidate-resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Could not download resume."
      );
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 md:px-8">

      <div className="mx-auto max-w-7xl">

        <div className="mb-8">

          <Link
            href="/dashboard/applicants"
            className="text-sm font-semibold text-violet-600 hover:underline"
          >
            ← Back to Applicant Management
          </Link>

          <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-violet-600">
            Employer Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Shortlisted Candidates
          </h1>

          <p className="mt-2 text-slate-500">
            Manage and review your shortlisted candidates.
          </p>

        </div>

        {/* Statistics */}

        <div className="mb-8 grid gap-5 sm:grid-cols-2">

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <p className="text-sm font-medium text-slate-500">
              Total Shortlisted
            </p>

            <h2 className="mt-3 text-3xl font-bold text-violet-700">
              {candidates.length}
            </h2>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <p className="text-sm font-medium text-slate-500">
              Candidate Management
            </p>

            <h2 className="mt-3 text-xl font-bold text-slate-800">
              Active Shortlist
            </h2>

          </div>

        </div>

        {/* Candidate List */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Candidate List
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your shortlisted applicants
              </p>
            </div>

            <span className="rounded-full bg-violet-100 px-4 py-2 text-sm font-semibold text-violet-700">
              {candidates.length} Candidates
            </span>

          </div>

          {loading ? (

            <div className="p-12 text-center text-slate-500">
              Loading candidates...
            </div>

          ) : error ? (

            <div className="p-10 text-center">

              <p className="font-semibold text-red-600">
                {error}
              </p>

              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Try Again
              </button>

            </div>

          ) : candidates.length === 0 ? (

            <div className="p-12 text-center">

              <div className="text-5xl">
                👥
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                No shortlisted candidates yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Candidates will appear here when you shortlist their applications.
              </p>

              <Link
                href="/dashboard/applicants"
                className="mt-5 inline-block rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700"
              >
                Go to Applicants
              </Link>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">

                  <tr>
                    <th className="px-6 py-4">Candidate</th>
                    <th className="px-6 py-4">Job Position</th>
                    <th className="px-6 py-4">Applied Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Resume</th>
                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {candidates.map((candidate) => (

                    <tr
                      key={candidate.id}
                      className="transition hover:bg-violet-50/40"
                    >

                      <td className="px-6 py-5">

                        <p className="font-semibold text-slate-900">
                          {candidate.applicant_name || "Unknown Candidate"}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          {candidate.applicant_email || "No email available"}
                        </p>

                      </td>

                      <td className="px-6 py-5 font-medium text-slate-700">
                        {candidate.job_title || "Job Position"}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-500">
                        {candidate.applied_at
                          ? new Date(candidate.applied_at).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td className="px-6 py-5">

                        <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-700">
                          {candidate.status}
                        </span>

                      </td>

                      <td className="px-6 py-5">

                        <button
                          type="button"
                          onClick={() =>
                            downloadResume(candidate.resume_download_url)
                          }
                          disabled={!candidate.resume_download_url}
                          className="whitespace-nowrap rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                        >
                          ↓ Download PDF
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          JobPortal · Candidate Management System
        </p>

      </div>

    </main>
  );
}
