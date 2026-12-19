
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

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

function InterviewDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [interview, setInterview] = useState<Interview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    let isMounted = true;

    async function fetchDetails() {
      try {
        const response = await fetch(
          `${API_URL}/api/applications/interviews/${id}/`,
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

        if (response.status === 404) {
          throw new Error("Interview record not found.");
        }

        if (!response.ok) {
          throw new Error("Unable to load interview details.");
        }

        const data: Interview = await response.json();

        if (isMounted) {
          setInterview(data);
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

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [id, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-slate-600">
          Loading interview details...
        </p>
      </main>
    );
  }

  if (error || !interview) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6">
        <h2 className="text-xl font-bold text-red-600">
          {error || "Interview not found"}
        </h2>

        <Link
          href="/dashboard"
          className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white"
        >
          Back to Dashboard
        </Link>
      </main>
    );
  }

  const date = new Date(interview.scheduled_at);

  const statusColor =
    interview.status === "Completed"
      ? "bg-emerald-100 text-emerald-700"
      : interview.status === "Cancelled"
      ? "bg-red-100 text-red-700"
      : "bg-indigo-100 text-indigo-700";

  return (
    <main className="min-h-screen bg-[#F5F7FC] px-5 py-10">
      <div className="mx-auto max-w-4xl">

        <Link
          href="/dashboard"
          className="font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-7 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">

          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-100">
              Employer Workspace
            </p>

            <h1 className="mt-3 text-3xl font-extrabold">
              Interview Details
            </h1>

            <p className="mt-2 text-indigo-100">
              Complete information about this interview.
            </p>

            <div className="mt-5">
              <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-indigo-700">
                Interview #{interview.id}
              </span>
            </div>
          </div>

          <div className="space-y-8 p-6 md:p-9">

            {/* STATUS */}
            <section>
              <h2 className="text-lg font-extrabold text-slate-900">
                Interview Status
              </h2>

              <span
                className={`mt-3 inline-flex rounded-full px-4 py-2 text-sm font-bold ${statusColor}`}
              >
                {interview.status}
              </span>
            </section>

            <hr />

            {/* CANDIDATE */}
            <section>
              <h2 className="text-lg font-extrabold text-slate-900">
                Candidate Information
              </h2>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Info
                  label="Candidate Name"
                  value={interview.applicant_name}
                />

                <Info
                  label="Email Address"
                  value={interview.applicant_email}
                />

                <Info
                  label="Phone Number"
                  value={interview.applicant_phone || "Not available"}
                />
              </div>
            </section>

            <hr />

            {/* JOB */}
            <section>
              <h2 className="text-lg font-extrabold text-slate-900">
                Job Information
              </h2>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Info
                  label="Job Title"
                  value={interview.job_title}
                />

                <Info
                  label="Application ID"
                  value={String(interview.application)}
                />
              </div>
            </section>

            <hr />

            {/* SCHEDULE */}
            <section>
              <h2 className="text-lg font-extrabold text-slate-900">
                Schedule Information
              </h2>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Info
                  label="Interview Date"
                  value={date.toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                />

                <Info
                  label="Interview Time"
                  value={date.toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                />

                <Info
                  label="Interview Type"
                  value={interview.interview_type}
                />
              </div>
            </section>

            <hr />

            {/* MEETING */}
            <section>
              <h2 className="text-lg font-extrabold text-slate-900">
                Meeting Information
              </h2>

              {interview.interview_type === "Online" ? (
                interview.meeting_link ? (
                  <a
                    href={interview.meeting_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white hover:bg-indigo-700"
                  >
                    Open Meeting Link ↗
                  </a>
                ) : (
                  <p className="mt-3 text-slate-500">
                    Meeting link not available.
                  </p>
                )
              ) : (
                <Info
                  label="Interview Location"
                  value={interview.location || "Not available"}
                />
              )}
            </section>

            <hr />

            {/* NOTES */}
            <section>
              <h2 className="text-lg font-extrabold text-slate-900">
                Interview Notes
              </h2>

              <div className="mt-4 rounded-2xl bg-purple-50 p-5 text-sm leading-7 text-purple-950">
                {interview.notes || "No interview notes available."}
              </div>
            </section>

            <Link
              href="/dashboard"
              className="inline-flex rounded-xl border border-slate-300 px-6 py-3 font-bold text-slate-700 hover:bg-slate-50"
            >
              Back to Dashboard
            </Link>

          </div>
        </div>
      </div>
    </main>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-2 break-words font-semibold text-slate-800">
        {value || "Not available"}
      </p>
    </div>
  );
}

export default function InterviewDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="font-semibold text-slate-600">
            Loading interview details...
          </p>
        </main>
      }
    >
      <InterviewDetailsContent />
    </Suspense>
  );
}
