
"use client";

import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

type Job = {
  id: number;
  title: string;
  company_name?: string;
  company?: string;
  location: string;
  salary: string;
  job_type: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function ApplyForm() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState<File | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchJob() {
      try {
        const response = await fetch(`${API_URL}/api/jobs/`);

        if (!response.ok) {
          throw new Error("Unable to load job details.");
        }

        const data = await response.json();
        const jobs = Array.isArray(data) ? data : data.results || [];

        const selectedJob = jobs.find(
          (item: Job) => String(item.id) === id
        );

        if (!selectedJob) {
          throw new Error("Job not found.");
        }

        setJob(selectedJob);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load job."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchJob();
  }, [id]);

  function handleResumeChange(e: ChangeEvent<HTMLInputElement>) {
    setError("");
    setMessage("");

    const file = e.target.files?.[0];

    if (!file) {
      setResume(null);
      return;
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are allowed.");
      e.target.value = "";
      setResume(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      e.target.value = "";
      setResume(null);
      return;
    }

    setResume(file);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");

    const token = localStorage.getItem("access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!resume) {
      setError("Please upload your PDF resume.");
      return;
    }

    if (!job) {
      setError("Job details are not available.");
      return;
    }

    const formData = new FormData();

    formData.append("job", String(job.id));
    formData.append("applicant_name", name);
    formData.append("applicant_email", email);
    formData.append("phone", phone);
    formData.append("cover_letter", coverLetter);
    formData.append("resume", resume);

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_URL}/api/applications/apply/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        router.push("/login");
        return;
      }

      if (!response.ok) {
        const detail =
          data.detail ||
          Object.values(data).flat().join(" ");

        throw new Error(
          String(detail || "Application submission failed.")
        );
      }

      setMessage("Your application has been submitted successfully!");
      setName("");
      setEmail("");
      setPhone("");
      setCoverLetter("");
      setResume(null);

      const fileInput = document.getElementById(
        "resume"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-blue-600">
          Loading application page...
        </p>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
        <h1 className="text-3xl font-bold">Job Not Found</h1>
        <p className="mt-3 text-red-500">{error}</p>
        <Link href="/jobs" className="mt-5 text-blue-600">
          Browse Jobs
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-[#0b1224] px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="text-2xl font-extrabold text-white">
            Job<span className="text-blue-400">Portal</span>
          </Link>

          <Link
            href={`/jobs/${job.id}`}
            className="text-sm font-semibold text-white hover:text-blue-400"
          >
            Back to Job Details
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-7 shadow-sm lg:col-span-2 md:p-10">
          <h1 className="text-3xl font-extrabold">
            Apply for this Job
          </h1>

          <p className="mt-2 text-slate-500">
            Complete the form below to submit your application.
          </p>

          <div className="mt-7 rounded-2xl bg-blue-50 p-5">
            <h2 className="text-xl font-bold text-blue-900">
              {job.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {job.company_name || job.company || "Company"} · {job.location}
            </p>
            <p className="mt-2 text-sm font-semibold text-blue-700">
              {job.job_type} · {job.salary || "Negotiable"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label className="mb-2 block text-sm font-bold">
                Full Name *
              </label>
              <input
                type="text"
                required
                maxLength={150}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Cover Letter
              </label>
              <textarea
                rows={6}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Write why you are suitable for this job..."
                className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold">
                Upload Resume (PDF) *
              </label>

              <input
                id="resume"
                type="file"
                accept=".pdf,application/pdf"
                required
                onChange={handleResumeChange}
                className="w-full rounded-xl border border-dashed border-slate-400 bg-slate-50 p-4"
              />

              <p className="mt-2 text-xs text-slate-500">
                PDF only. Maximum file size: 5 MB.
              </p>

              {resume && (
                <p className="mt-2 text-sm font-semibold text-green-600">
                  Selected: {resume.name}
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-700">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Submitting Application..."
                : "Submit Application"}
            </button>
          </form>
        </div>

        <aside>
          <div className="rounded-3xl bg-gradient-to-br from-blue-100 to-indigo-100 p-8">
            <div className="text-3xl">✨</div>

            <h2 className="mt-5 text-xl font-extrabold">
              Application Tips
            </h2>

            <ul className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
              <li>✓ Use your professional email address.</li>
              <li>✓ Upload an updated PDF resume.</li>
              <li>✓ Provide an active phone number.</li>
              <li>✓ Write a professional cover letter.</li>
              <li>✓ Review your information before submitting.</li>
            </ul>
          </div>
        </aside>
      </section>

      <footer className="border-t border-slate-200 bg-white px-6 py-8 text-center text-sm text-slate-500">
        © 2026 JobPortal. All rights reserved.
      </footer>
    </main>
  );
}
