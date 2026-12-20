import { connection } from "next/server";

export const instant = false;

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

const logoThemes = [
  { bg: "#2563EB", light: "#DBEAFE" },
  { bg: "#7C3AED", light: "#EDE9FE" },
  { bg: "#059669", light: "#D1FAE5" },
  { bg: "#EA580C", light: "#FFEDD5" },
  { bg: "#E11D48", light: "#FFE4E6" },
  { bg: "#0891B2", light: "#CFFAFE" },
];

function CompanyLogo({ name }: { name: string }) {
  const company = name?.trim() || "Company";

  const hash = Array.from(company).reduce(
    (total, char) => total + char.charCodeAt(0),
    0
  );

  const theme = logoThemes[hash % logoThemes.length];
  const design = hash % 6;

  return (
    <div
      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl shadow-sm ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105"
      style={{ backgroundColor: theme.light }}
      title={company}
    >
      <svg
        width="42"
        height="42"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {design === 0 && (
          <>
            <path d="M20 3L36 12V28L20 37L4 28V12L20 3Z" fill={theme.bg} />
            <path d="M20 11L28 16V24L20 29L12 24V16L20 11Z" fill="white" />
          </>
        )}

        {design === 1 && (
          <>
            <circle cx="20" cy="20" r="17" fill={theme.bg} />
            <path
              d="M20 8L24 17L34 20L24 23L20 32L16 23L6 20L16 17L20 8Z"
              fill="white"
            />
          </>
        )}

        {design === 2 && (
          <>
            <rect x="5" y="5" width="30" height="30" rx="9" fill={theme.bg} />
            <path d="M12 26L20 12L28 26H22L20 22L18 26H12Z" fill="white" />
          </>
        )}

        {design === 3 && (
          <>
            <path d="M20 3L36 20L20 37L4 20L20 3Z" fill={theme.bg} />
            <path d="M20 11L29 20L20 29L11 20L20 11Z" fill="white" />
          </>
        )}

        {design === 4 && (
          <>
            <circle cx="20" cy="20" r="17" fill={theme.bg} />
            <path d="M11 25L17 14L22 22L26 16L30 25H11Z" fill="white" />
          </>
        )}

        {design === 5 && (
          <>
            <rect x="5" y="5" width="30" height="30" rx="15" fill={theme.bg} />
            <path d="M20 10L29 20L20 30L11 20L20 10Z" fill="white" />
            <circle cx="20" cy="20" r="4" fill={theme.bg} />
          </>
        )}
      </svg>
    </div>
  );
}

async function getJobs(): Promise<Job[]> {
  try {
    const response = await fetch(`${(process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "")}/api/jobs/`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch jobs");
    }

    const data = await response.json();

    return Array.isArray(data) ? data : data.results || [];
  } catch (error) {
    console.error("Job API Error:", error);
    return [];
  }
}

export default async function Home() {
  await connection();
  const jobs = await getJobs();

  return (
    <main className="min-h-screen overflow-hidden bg-[#f8f9fc] text-[#111827]">

      {/* NAVIGATION */}

      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#101426]/95 text-white backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="/" className="text-2xl font-black tracking-tight">
            Career<span className="text-violet-400">Nest.</span>
          </a>

          <div className="hidden items-center gap-9 text-sm font-medium text-slate-300 md:flex">
            <a href="/" className="text-white hover:text-violet-300">Home</a>
            <a href="#jobs" className="hover:text-violet-300">Find Jobs</a>
            <a href="#companies" className="hover:text-violet-300">For Employers</a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/login"
              className="hidden rounded-xl px-4 py-3 text-sm font-semibold hover:bg-white/10 sm:block"
            >
              Sign In
            </a>

            <a
              href="/register"
              className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-violet-400"
            >
              Get Started &rarr;
            </a>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}

      <section className="relative overflow-hidden bg-[#101426] text-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-48 left-1/4 h-[450px] w-[450px] rounded-full bg-blue-600/10 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 lg:grid-cols-[1.15fr_0.85fr] lg:py-32">
          <div>
            <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold tracking-wide text-slate-300">
                THE NEXT CHAPTER STARTS HERE
              </span>
            </div>

            <h1 className="mt-9 max-w-3xl text-5xl font-black leading-[1.13] tracking-tight sm:text-6xl lg:text-[76px]">
              Your talent.
              <br />
              Your ambition.
              <br />
              <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-blue-400 bg-clip-text text-transparent">
                Your next move.
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              Discover meaningful opportunities, connect with forward-thinking
              companies, and build a career that moves you forward.
            </p>

            <form
              action="/jobs"
              className="mt-10 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3 shadow-2xl sm:flex-row"
            >
              <div className="flex flex-1 items-center gap-3 px-3">
                <svg className="h-5 w-5 text-violet-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
                <input
                  name="search"
                  placeholder="Job title, skill or keyword"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>

              <div className="flex flex-1 items-center gap-3 border-t border-white/10 px-3 sm:border-l sm:border-t-0">
                <svg className="h-5 w-5 text-violet-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
                <input
                  name="location"
                  placeholder="City or location"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
                />
              </div>

              <button className="rounded-xl bg-violet-500 px-7 py-4 text-sm font-bold text-white transition hover:bg-violet-400">
                Find Opportunities &rarr;
              </button>
            </form>

            <div className="mt-7 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span>Popular:</span>
              <a href="/jobs?search=Developer" className="rounded-full border border-white/10 px-3 py-2 transition hover:border-violet-400">
                Developer
              </a>
              <a href="/jobs?search=Designer" className="rounded-full border border-white/10 px-3 py-2 transition hover:border-violet-400">
                Designer
              </a>
              <a href="/jobs?search=Remote" className="rounded-full border border-white/10 px-3 py-2 transition hover:border-violet-400">
                Remote
              </a>
            </div>
          </div>

          {/* HERO OVERVIEW */}

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-[90px]" />

            <div className="relative rounded-[32px] border border-white/10 bg-gradient-to-br from-white/[0.12] to-white/[0.03] p-7 shadow-2xl backdrop-blur-xl sm:p-9">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                CareerNest Overview
              </p>

              <h2 className="mt-3 text-2xl font-bold">
                Opportunity awaits.
              </h2>

              <div className="mt-9 rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-600/30 to-blue-600/10 p-7">
                <p className="text-sm font-medium text-violet-200">
                  Opportunities available
                </p>

                <div className="mt-3 flex items-end justify-between">
                  <h3 className="text-6xl font-black">
                    {jobs.length.toString().padStart(2, "0")}
                  </h3>

                  <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-300">
                      &#9679; Live Database
                  </span>
                </div>

                <div className="mt-7 h-px bg-white/10" />

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-sm text-slate-300">
                    Explore &rarr;open positions
                  </span>
                  <a href="#jobs" className="font-bold text-violet-300">
                    Explore &rarr;
                  </a>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.04] p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-xl">
                    
                  </div>
                  <div>
                    <p className="text-sm font-bold">Career Growth</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Discover your potential
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.04] p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-xl">
                    
                  </div>
                  <div>
                    <p className="text-sm font-bold">Meaningful Connections</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Meet great employers
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-8 px-6 py-6 text-xs font-semibold tracking-wide text-slate-400 sm:justify-between">
            <span>01 / DISCOVER</span>
            <span>02 / CONNECT</span>
            <span>03 / APPLY</span>
            <span>04 / GROW</span>
          </div>
        </div>
      </section>

      {/* JOB LISTING SECTION */}

      <section id="jobs" className="bg-[#f8f9fc] py-24">
        <div className="mx-auto max-w-7xl px-6">

          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.25em] text-violet-600">
                Curated opportunities
              </p>

              <h2 className="mt-4 text-4xl font-black tracking-tight text-[#101426] sm:text-5xl">
                Find your next move<span className="text-violet-600">.</span>
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500">
                Explore opportunities that match your ambition. Your next career chapter could start here.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total opportunities
              </p>
              <p className="mt-1 text-3xl font-black text-violet-600">
                {jobs.length.toString().padStart(2, "0")}
              </p>
            </div>
          </div>

          {/* PREMIUM JOB CARDS */}

          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <article
                key={job.id}
                className="group relative flex flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)] transition-all duration-500 hover:-translate-y-2 hover:border-violet-200 hover:shadow-[0_24px_60px_rgba(109,40,217,0.13)]"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-violet-600 via-indigo-500 to-blue-500 opacity-80 transition-opacity group-hover:opacity-100" />

                <div className="flex flex-1 flex-col p-7">

                  {/* Logo and Job Type */}

                  <div className="flex items-start justify-between gap-3">
                    <CompanyLogo name={job.company_name} />

                    <span className="rounded-full border border-violet-100 bg-violet-50 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-wider text-violet-700">
                      {job.job_type}
                    </span>
                  </div>

                  {/* Job Title */}

                  <div className="mt-7">
                    <h3 className="text-[21px] font-extrabold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-violet-700">
                      {job.title}
                    </h3>

                    <p className="mt-2 text-sm font-semibold text-slate-500">
                      {job.company_name}
                    </p>
                  </div>

                  {/* Salary Highlight */}

                  <div className="mt-6 rounded-2xl border border-violet-100/80 bg-gradient-to-r from-violet-50 to-indigo-50/70 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-violet-500">
                      Salary Range
                    </p>
                    <p className="mt-1.5 text-lg font-extrabold text-slate-900">
                      {job.salary || "Negotiable"}
                    </p>
                  </div>

                  {/* Job Details */}

                  <div className="mt-6 space-y-4">

                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-600 transition-colors group-hover:bg-violet-50 group-hover:text-violet-600">
                        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                          <circle cx="12" cy="10" r="2.5" />
                        </svg>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Location
                        </p>
                        <p className="mt-0.5 truncate text-sm font-semibold text-slate-700">
                          {job.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-600 transition-colors group-hover:bg-violet-50 group-hover:text-violet-600">
                        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.7">
                          <rect x="3" y="5" width="18" height="16" rx="2" />
                          <path strokeLinecap="round" d="M16 3v4M8 3v4M3 10h18" />
                        </svg>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Application Deadline
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-slate-700">
                          {job.application_deadline || "Not specified"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Description */}

                  <p className="mt-6 line-clamp-2 min-h-[48px] text-sm leading-6 text-slate-500">
                    {job.description}
                  </p>

                  {/* Details Button */}

                  <div className="mt-auto pt-7">
                    <a
                      href={`/jobs/${job.id}`}
                      className="flex w-full items-center justify-between rounded-xl bg-[#111827] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition-all duration-300 hover:bg-violet-600 hover:shadow-violet-500/20"
                    >
                      <span>View Job Details</span>
                      <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                        
                      </span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* EMPTY STATE */}

          {jobs.length === 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-16 text-center">
              <div className="flex justify-center"><svg className="h-14 w-14 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></svg></div>
              <h3 className="mt-5 text-2xl font-black">
                No opportunities available
              </h3>
              <p className="mt-3 text-slate-500">
                Please check whether the Django backend server is running.
              </p>
            </div>
          )}

          <div className="mt-14 text-center">
            <a
              href="/jobs"
              className="inline-flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-8 py-4 text-sm font-bold text-[#101426] shadow-sm transition hover:border-violet-500 hover:text-violet-600"
            >
              Explore All Opportunities &rarr;
            </a>
          </div>
        </div>
      </section>

      {/* EMPLOYER SECTION */}

      <section id="companies" className="bg-white px-6 py-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#101426] px-7 py-20 text-center text-white sm:px-16">
          <div className="absolute -right-20 -top-40 h-96 w-96 rounded-full bg-violet-600/20 blur-[100px]" />
          <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-blue-600/20 blur-[100px]" />

          <div className="relative">
            <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-5 py-2 text-xs font-bold uppercase tracking-widest text-violet-300">
              For Employers
            </span>

            <h2 className="mx-auto mt-8 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
              Great talent changes
              <span className="block text-violet-400">everything.</span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-slate-400 sm:text-base">
              Find talented professionals, connect with ambitious people and discover the right candidates for your team.
            </p>

            <a
              href="/register"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-violet-500 px-8 py-4 text-sm font-bold text-white transition hover:bg-violet-400"
            >
              Start Hiring &rarr;
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="bg-[#101426] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-3">

          <div>
            <a href="/" className="text-2xl font-black">
              Career<span className="text-violet-400">Nest.</span>
            </a>

            <p className="mt-5 max-w-sm text-sm leading-8 text-slate-400">
              A place where ambition meets opportunity. Discover meaningful work and take your career forward.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Explore</h3>
            <div className="mt-6 flex flex-col gap-4 text-sm text-slate-400">
              <a href="/">Home</a>
              <a href="#jobs">Find Jobs</a>
              <a href="/login">Sign In</a>
              <a href="/register">Create Account</a>
            </div>
          </div>

          <div>
            <h3 className="font-bold">For Your Future</h3>
            <p className="mt-6 text-sm leading-8 text-slate-400">
              Your next opportunity is waiting. Take the first step towards your dream career.
            </p>
            <a href="/jobs" className="mt-5 inline-block text-sm font-bold text-violet-400">
              Explore Opportunities &rarr;
            </a>
          </div>
        </div>

        <div className="border-t border-white/10 px-6 py-7 text-center text-xs text-slate-500">
          © 2026 CareerNest. All rights reserved.
          <p className="mt-2">
            Powered by Next.js & Django REST Framework.
          </p>
        </div>
      </footer>
    </main>
  );
}


