
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Job = {
  id: number;
  title: string;
  company: string;
  company_name?: string;
  location: string;
  description: string;
  requirements?: string;
  salary: string;
  job_type: string;
};

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const getCompanyInitial = (company: string) =>
  company?.trim().charAt(0).toUpperCase() || "C";

const getJobColor = (type: string) => {
  const value = type?.toLowerCase() || "";

  if (value.includes("remote")) return "bg-purple-100 text-purple-700";
  if (value.includes("intern")) return "bg-amber-100 text-amber-700";
  if (value.includes("part")) return "bg-emerald-100 text-emerald-700";

  return "bg-blue-100 text-blue-700";
};

export default function JobsPage() {
  const router = useRouter();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [locationTerm, setLocationTerm] = useState("");

  // Read search parameters from the URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    setSearchTerm(params.get("search") || "");
    setLocationTerm(params.get("location") || "");
  }, []);

  // Load jobs from live backend
  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("access_token"));

    async function loadJobs() {
      try {
        const response = await fetch(`${API_URL}/api/jobs/`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load jobs.");
        }

        const data = await response.json();

        setJobs(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, []);

  // Filter jobs by keyword and location
  const filteredJobs = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    const location = locationTerm.trim().toLowerCase();

    return jobs.filter((job) => {
      const company = job.company_name || job.company || "";

      const searchableText = [
        job.title,
        company,
        job.description,
        job.requirements || "",
        job.job_type,
      ]
        .join(" ")
        .toLowerCase();

      const matchesKeyword =
        !keyword || searchableText.includes(keyword);

      const matchesLocation =
        !location ||
        (job.location || "").toLowerCase().includes(location);

      return matchesKeyword && matchesLocation;
    });
  }, [jobs, searchTerm, locationTerm]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    }

    if (locationTerm.trim()) {
      params.set("location", locationTerm.trim());
    }

    router.push(
      params.toString() ? `/jobs?${params.toString()}` : "/jobs"
    );
  }

  function clearSearch() {
    setSearchTerm("");
    setLocationTerm("");
    router.push("/jobs");
  }

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    setIsLoggedIn(false);
    router.replace("/login");
  }

  return (
    <main className="min-h-screen bg-[#F1F5FC]">

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">

          <Link href="/" className="text-2xl font-black tracking-tight text-slate-900">
            Job<span className="text-blue-600">Portal</span>.
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">

            <Link
              href="/"
              className="hidden font-medium text-slate-600 transition hover:text-blue-600 sm:block"
            >
              Home
            </Link>

            <Link
              href="/dashboard"
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
            >
              Dashboard →
            </Link>

            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
              >
                Logout
              </button>
            ) : (
              <Link
                href="/login"
                className="rounded-xl border border-blue-200 bg-white px-4 py-2.5 text-sm font-bold text-blue-600 transition hover:bg-blue-50"
              >
                Sign In
              </Link>
            )}

          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#101D46] via-[#173B83] to-[#2563EB] px-5 py-16 md:py-24">

        <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-2xl">

            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-blue-100">
              ✦ Find Your Next Opportunity
            </span>

            <h1 className="mt-6 text-4xl font-black leading-tight text-white md:text-6xl">
              Explore Jobs.
              <br />
              <span className="text-blue-200">Build Your Future.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-8 text-blue-100 md:text-lg">
              Discover exciting career opportunities and find the right
              job that matches your skills and ambitions.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">

              <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-white backdrop-blur">
                <p className="text-2xl font-black">{jobs.length}</p>
                <p className="text-xs text-blue-100">Available Jobs</p>
              </div>

              <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-white backdrop-blur">
                <p className="text-2xl font-black">Career</p>
                <p className="text-xs text-blue-100">Starts Here</p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Jobs Section */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8">

        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Opportunities
          </p>

          <h2 className="mt-2 text-3xl font-black text-slate-900">
            Latest Job Openings
          </h2>

          <p className="mt-2 text-slate-500">
            Find a position that fits your career goals.
          </p>
        </div>

        {/* Search Form */}
        <form
          onSubmit={handleSearch}
          className="mb-10 grid gap-4 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:grid-cols-[1fr_1fr_auto_auto]"
        >
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Job title, skill or keyword"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <input
            type="text"
            value={locationTerm}
            onChange={(event) => setLocationTerm(event.target.value)}
            placeholder="City or location"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
          >
            Search Jobs
          </button>

          <button
            type="button"
            onClick={clearSearch}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
          >
            Clear
          </button>
        </form>

        {/* Search Results Count */}
        {!loading && !error && (
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold text-slate-600">
              {filteredJobs.length} Jobs Found
            </p>

            {(searchTerm || locationTerm) && (
              <p className="text-sm text-slate-500">
                Search results for your selected filters
              </p>
            )}
          </div>
        )}

        {/* Loading */}
        {loading ? (

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-3xl border-2 border-blue-100 bg-white p-7 shadow-sm"
              >
                <div className="h-14 w-14 rounded-2xl bg-slate-200" />
                <div className="mt-6 h-5 w-3/4 rounded bg-slate-200" />
                <div className="mt-4 h-4 w-1/2 rounded bg-slate-100" />
                <div className="mt-8 h-20 rounded-xl bg-slate-100" />
                <div className="mt-8 h-11 rounded-xl bg-slate-200" />
              </div>
            ))}
          </div>

        ) : error ? (

          <div className="rounded-3xl border-2 border-red-100 bg-white p-12 text-center shadow-md">
            <div className="text-5xl">⚠️</div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              Unable to Load Jobs
            </h3>

            <p className="mt-2 text-slate-500">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-blue-600 px-7 py-3 font-bold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>

        ) : filteredJobs.length === 0 ? (

          <div className="rounded-3xl border-2 border-blue-100 bg-white p-14 text-center shadow-md">
            <div className="text-5xl">💼</div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No Matching Jobs Found
            </h3>

            <p className="mt-2 text-slate-500">
              Try another keyword or location.
            </p>

            <button
              onClick={clearSearch}
              className="mt-6 rounded-xl bg-blue-600 px-7 py-3 font-bold text-white transition hover:bg-blue-700"
            >
              Show All Jobs
            </button>
          </div>

        ) : (

          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">

            {filteredJobs.map((job) => {
              const company =
                job.company_name || job.company || "Company";

              return (

                <article
                  key={job.id}
                  className="group relative flex flex-col rounded-3xl border-2 border-blue-200 bg-[#EAF2FF] p-7 shadow-[0_8px_25px_rgba(37,99,235,0.10)] transition-all duration-300 hover:-translate-y-2 hover:border-blue-400 hover:bg-[#E2EDFF] hover:shadow-[0_18px_40px_rgba(37,99,235,0.18)]"
                >

                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">

                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl font-black text-white shadow-lg shadow-blue-200">
                      {getCompanyInitial(company)}
                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${getJobColor(job.job_type)}`}
                    >
                      {job.job_type || "Full Time"}
                    </span>

                  </div>

                  {/* Job Information */}
                  <div className="mt-6">

                    <h3 className="text-xl font-extrabold leading-snug text-slate-900 transition group-hover:text-blue-700">
                      {job.title}
                    </h3>

                    <p className="mt-2 font-semibold text-blue-700">
                      {company}
                    </p>

                  </div>

                  {/* Location */}
                  <div className="mt-5 flex items-center gap-2 text-sm text-slate-600">
                    <span className="text-lg">📍</span>
                    <span>{job.location || "Location not specified"}</span>
                  </div>

                  {/* Salary */}
                  <div className="mt-4 rounded-2xl border border-blue-100 bg-white/90 px-4 py-3 shadow-sm">

                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Monthly Salary
                    </p>

                    <p className="mt-1 text-lg font-black text-blue-700">
                      {job.salary || "Negotiable"}
                      {job.salary ? " BDT" : ""}
                    </p>

                  </div>

                  {/* Description */}
                  <p className="mt-5 min-h-[72px] text-sm leading-6 text-slate-600 line-clamp-3">
                    {job.description || "Explore this exciting career opportunity."}
                  </p>

                  {/* Buttons */}
                  <div className="mt-auto grid grid-cols-2 gap-3 pt-7">

                    <Link
                      href={`/jobs/${job.id}`}
                      className="flex items-center justify-center rounded-xl border border-blue-200 bg-white px-3 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                      View Details
                    </Link>

                    <Link
                      href={`/jobs/${job.id}/apply`}
                      className="flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-3 text-sm font-bold text-white shadow-md shadow-blue-200 transition hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg"
                    >
                      Apply Now →
                    </Link>

                  </div>

                </article>
              );
            })}

          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">

          <p className="text-xl font-black text-slate-900">
            Job<span className="text-blue-600">Portal</span>.
          </p>

          <p className="text-sm text-slate-500">
            © 2026 JobPortal. Find your future, start today.
          </p>

        </div>
      </footer>

    </main>
  );
}
