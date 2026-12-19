
"use client";

import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type JobStatistic = {
  job_id: number;
  job_title: string;
  company_name: string;
  total_applications: number;
  pending: number;
  reviewed: number;
  shortlisted: number;
  accepted: number;
  rejected: number;
};

type Analytics = {
  total_applications: number;
  status_statistics: {
    pending: number;
    reviewed: number;
    shortlisted: number;
    accepted: number;
    rejected: number;
  };
  monthly_growth: {
    month: string;
    total: number;
  }[];
  hiring_success_rate: number;
  total_jobs: number;
  job_statistics: JobStatistic[];
};

const statusConfig = [
  { key: "pending", label: "Pending", color: "bg-amber-500", light: "bg-amber-50", text: "text-amber-700" },
  { key: "reviewed", label: "Reviewed", color: "bg-blue-500", light: "bg-blue-50", text: "text-blue-700" },
  { key: "shortlisted", label: "Shortlisted", color: "bg-purple-500", light: "bg-purple-50", text: "text-purple-700" },
  { key: "accepted", label: "Accepted", color: "bg-emerald-500", light: "bg-emerald-50", text: "text-emerald-700" },
  { key: "rejected", label: "Rejected", color: "bg-red-500", light: "bg-red-50", text: "text-red-700" },
] as const;

export default function AnalyticsSection() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAnalytics() {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please login to view analytics.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/applications/employer-analytics/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (response.status === 401) {
          setError("Your session has expired. Please login again.");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load analytics data.");
        }

        const data: Analytics = await response.json();
        setAnalytics(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
        <p className="mt-4 text-sm font-medium text-slate-500">
          Loading recruitment analytics...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-10 rounded-3xl border border-red-100 bg-red-50 p-6">
        <p className="font-bold text-red-700">Analytics unavailable</p>
        <p className="mt-2 text-sm text-red-600">{error}</p>
      </div>
    );
  }

  if (!analytics) return null;

  const cards = [
    {
      title: "Total Applications",
      value: analytics.total_applications,
      icon: "▤",
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Active Job Posts",
      value: analytics.total_jobs,
      icon: "▣",
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Shortlisted",
      value: analytics.status_statistics.shortlisted,
      icon: "★",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Hiring Success",
      value: `${analytics.hiring_success_rate}%`,
      icon: "✓",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  const maxMonthly = Math.max(
    1,
    ...analytics.monthly_growth.map((item) => item.total)
  );

  return (
    <section className="mt-12 space-y-8">

      {/* SECTION HEADING */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-6 w-1.5 rounded-full bg-indigo-600" />
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Recruitment Analytics
            </h2>
          </div>
          <p className="ml-3.5 mt-2 text-sm text-slate-500">
            Real-time insights from your recruitment activities.
          </p>
        </div>

        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
          ● Live Database Data
        </span>
      </div>

      {/* STAT CARDS */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                {card.title}
              </p>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${card.bg} ${card.color}`}>
                {card.icon}
              </div>
            </div>

            <h3 className="mt-5 text-4xl font-black tracking-tight text-slate-900">
              {card.value}
            </h3>

            <p className="mt-3 text-xs text-slate-400">
              Based on your actual records
            </p>
          </div>
        ))}
      </div>

      {/* CHARTS */}
      <div className="grid gap-6 xl:grid-cols-2">

        {/* APPLICATION STATUS */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Application Status
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Distribution of all received applications.
            </p>
          </div>

          <div className="mt-8 space-y-6">
            {statusConfig.map((status) => {
              const value = analytics.status_statistics[status.key];

              const percentage = analytics.total_applications
                ? (value / analytics.total_applications) * 100
                : 0;

              return (
                <div key={status.key}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-600">
                      {status.label}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {value}
                      <span className="ml-2 text-xs font-medium text-slate-400">
                        {percentage.toFixed(1)}%
                      </span>
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${status.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* MONTHLY GROWTH */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <h3 className="text-lg font-extrabold text-slate-900">
            Monthly Application Growth
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Applications received over the last 12 months.
          </p>

          <div className="mt-8 flex h-64 items-end gap-2 overflow-x-auto border-b border-slate-100 pb-2">
            {analytics.monthly_growth.map((item) => (
              <div
                key={item.month}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                title={`${item.month}: ${item.total} applications`}
              >
                <span className="text-xs font-bold text-slate-600">
                  {item.total > 0 ? item.total : ""}
                </span>

                <div className="flex h-full w-full items-end">
                  <div
                    className="mx-auto w-full max-w-9 rounded-t-lg bg-gradient-to-t from-blue-700 to-indigo-400 transition-all duration-500 hover:from-indigo-600 hover:to-purple-400"
                    style={{
                      height: `${Math.max(
                        item.total > 0 ? 8 : 0,
                        (item.total / maxMonthly) * 100
                      )}%`,
                    }}
                  />
                </div>

                <span className="whitespace-nowrap text-[9px] font-semibold text-slate-400">
                  {item.month.split(" ")[0]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* HIRING SUCCESS */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-[#10172A] via-[#1E315B] to-[#3730A3] p-7 text-white shadow-xl md:p-9">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-blue-200">
              Hiring Performance
            </p>
            <h3 className="mt-3 text-3xl font-black md:text-4xl">
              {analytics.hiring_success_rate}%
            </h3>
            <p className="mt-3 max-w-md text-sm leading-6 text-blue-100">
              Percentage of applications that have been accepted.
            </p>
          </div>

          <div className="flex h-32 w-32 items-center justify-center rounded-full border-[10px] border-white/20 bg-white/10">
            <span className="text-3xl font-black">
              {analytics.hiring_success_rate}%
            </span>
          </div>
        </div>
      </div>

      {/* JOB-WISE STATISTICS */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-6 md:p-8">
          <h3 className="text-lg font-extrabold text-slate-900">
            Job-wise Applicant Statistics
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Application performance for each of your job posts.
          </p>
        </div>

        {analytics.job_statistics.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-lg font-bold text-slate-700">
              No job statistics available
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Your job application data will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Job Title</th>
                  <th className="px-4 py-4">Total</th>
                  <th className="px-4 py-4">Pending</th>
                  <th className="px-4 py-4">Reviewed</th>
                  <th className="px-4 py-4">Shortlisted</th>
                  <th className="px-4 py-4">Accepted</th>
                  <th className="px-4 py-4">Rejected</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {analytics.job_statistics.map((job) => (
                  <tr key={job.job_id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-5">
                      <p className="font-bold text-slate-800">
                        {job.job_title}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {job.company_name}
                      </p>
                    </td>

                    <td className="px-4 py-5 font-extrabold text-blue-700">
                      {job.total_applications}
                    </td>

                    <td className="px-4 py-5 text-amber-600">{job.pending}</td>
                    <td className="px-4 py-5 text-blue-600">{job.reviewed}</td>
                    <td className="px-4 py-5 text-purple-600">{job.shortlisted}</td>
                    <td className="px-4 py-5 text-emerald-600">{job.accepted}</td>
                    <td className="px-4 py-5 text-red-600">{job.rejected}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </section>
  );
}
