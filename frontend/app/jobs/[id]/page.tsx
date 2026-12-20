
export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

type Job = {
  id: number;
  title: string;
  company_name: string;
  location: string;
  description: string;
  requirements: string;
  salary: string;
  job_type: string;
  application_deadline: string;
  created_at: string;
};

async function getJob(id: string): Promise<Job | null> {
  try {
    const response = await fetch(`${(process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "")}/api/jobs/`, {
      cache: "no-store",
    });

    if (!response.ok) throw new Error("Failed to fetch jobs");

    const data = await response.json();
    const jobs: Job[] = Array.isArray(data) ? data : data.results || [];

    return jobs.find((job) => String(job.id) === id) || null;
  } catch (error) {
    console.error("Job Details API Error:", error);
    return null;
  }
}

function ContentCard({
  icon,
  title,
  subtitle,
  children,
  color,
}: {
  icon: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  color: string;
}) {
  return (
    <div className={`rounded-3xl ${color} p-2 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl`}>
      <div className="rounded-[20px] border border-white bg-white p-7 md:p-9">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl text-white shadow-lg shadow-blue-500/20">
            {icon}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 md:text-2xl">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          </div>
        </div>

        <div className="my-7 h-px bg-gradient-to-r from-blue-200 via-slate-100 to-transparent" />

        <div className="whitespace-pre-line text-[15px] leading-8 text-slate-600">
          {children}
        </div>
      </div>
    </div>
  );
}

function DetailCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="group flex items-start gap-4 rounded-2xl border border-white bg-white/90 p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xl transition duration-300 group-hover:bg-blue-600 group-hover:text-white">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="mt-1 break-words font-bold text-slate-800">
          {value}
        </p>
      </div>
    </div>
  );
}

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJob(id);

  if (!job) notFound();

  return (
    <main className="min-h-screen bg-[#f4f7fc] text-slate-900">

      {/* Navigation */}
      <header className="border-b border-white/10 bg-[#0b1224]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-extrabold text-white">
            Job<span className="text-blue-400">Portal</span>
          </Link>

          <Link
            href="/jobs"
            className="rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-blue-400 hover:bg-blue-500/20"
          >
            Browse Jobs
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b1224] via-[#172b50] to-[#174ea6] px-6 py-16 text-white">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-5xl">
          <Link
            href="/jobs"
            className="mb-9 inline-flex items-center gap-2 text-sm text-blue-200 transition hover:text-white"
          >
            ← Back to Jobs
          </Link>

          <div className="flex flex-wrap gap-3">
            <span className="rounded-full border border-blue-300/30 bg-blue-400/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-200">
              {job.job_type}
            </span>

            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-slate-200">
              Job ID #{job.id}
            </span>
          </div>

          <h1 className="mt-7 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
            {job.title}
          </h1>

          <div className="mt-7 flex flex-wrap gap-x-8 gap-y-4 text-sm text-slate-200">
            <span>🏢 {job.company_name}</span>
            <span>📍 {job.location}</span>
            <span>💰 {job.salary || "Negotiable"}</span>
          </div>

          <Link
            href={`/jobs/${job.id}/apply`}
            className="mt-10 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-8 py-4 font-bold text-white shadow-xl shadow-blue-950/30 transition duration-300 hover:-translate-y-1 hover:from-blue-400 hover:to-indigo-400"
          >
            Apply for this Job →
          </Link>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-14 lg:grid-cols-3">

        {/* Left Cards */}
        <div className="space-y-8 lg:col-span-2">

          <ContentCard
            icon="📋"
            title="Job Description"
            subtitle="Everything about this opportunity"
            color="bg-gradient-to-br from-blue-200 via-blue-100 to-sky-100"
          >
            {job.description || "No description provided."}
          </ContentCard>

          <ContentCard
            icon="🎯"
            title="Requirements"
            subtitle="Skills and qualifications for this position"
            color="bg-gradient-to-br from-violet-200 via-purple-100 to-indigo-100"
          >
            {job.requirements || "No requirements provided."}
          </ContentCard>

        </div>

        {/* Right Sidebar */}
        <aside className="space-y-8">

          {/* Job Overview */}
          <div className="rounded-3xl bg-gradient-to-br from-indigo-200 via-blue-100 to-sky-100 p-2 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

            <div className="overflow-hidden rounded-[20px] border border-white bg-white">

              <div className="bg-gradient-to-br from-[#142449] via-blue-800 to-indigo-600 p-7 text-white">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl">
                  💼
                </div>

                <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                  Job Information
                </p>

                <h2 className="mt-2 text-2xl font-extrabold">
                  Job Overview
                </h2>

                <p className="mt-1 text-sm text-blue-100">
                  Important details at a glance
                </p>
              </div>

              <div className="space-y-3 bg-gradient-to-b from-blue-50/70 to-white p-5">
                <DetailCard
                  icon="🏢"
                  label="Company"
                  value={job.company_name}
                />

                <DetailCard
                  icon="📍"
                  label="Location"
                  value={job.location}
                />

                <DetailCard
                  icon="💼"
                  label="Job Type"
                  value={job.job_type}
                />

                <DetailCard
                  icon="💰"
                  label="Salary"
                  value={job.salary || "Negotiable"}
                />

                <DetailCard
                  icon="📅"
                  label="Application Deadline"
                  value={job.application_deadline || "Not specified"}
                />
              </div>

              <div className="bg-white px-5 pb-6">
                <Link
                  href={`/jobs/${job.id}/apply`}
                  className="block rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-center font-bold text-white shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  Apply Now →
                </Link>
              </div>
            </div>
          </div>

          {/* Career Tips Card */}
          <div className="rounded-3xl bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100 p-2 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

            <div className="rounded-[20px] border border-white bg-gradient-to-br from-white to-blue-50 p-7">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl text-white shadow-lg">
                ✨
              </div>

              <span className="mt-6 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                Career Opportunity
              </span>

              <h3 className="mt-4 text-2xl font-extrabold leading-snug text-slate-900">
                Ready for your next career move?
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                Review the job details carefully and make sure your skills match the requirements before applying.
              </p>

              <Link
                href={`/jobs/${job.id}/apply`}
                className="mt-6 flex items-center justify-between rounded-xl border border-blue-200 bg-white px-4 py-3 font-bold text-blue-700 transition duration-300 hover:border-blue-600 hover:bg-blue-600 hover:text-white"
              >
                Apply for this Job
                <span>→</span>
              </Link>

            </div>
          </div>

        </aside>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
          <p>© 2026 JobPortal. All rights reserved.</p>
          <Link href="/" className="font-semibold text-blue-600 hover:text-blue-800">
            Back to Home ↑
          </Link>
        </div>
      </footer>

    </main>
  );
}
