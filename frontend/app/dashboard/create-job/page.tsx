"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function CreateJobPage() {
  const router = useRouter();

  const [today, setToday] = useState("");

  const [form, setForm] = useState({
    title: "",
    company_name: "",
    location: "",
    description: "",
    requirements: "",
    salary: "",
    job_type: "Full Time",
    application_deadline: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const date = new Date();

    const localDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    setToday(localDate);
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    const token = localStorage.getItem("access_token");

    if (!token) {
      setLoading(false);
      router.push("/login");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/jobs/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      setSuccess("Job created successfully!");

      setTimeout(() => {
        router.push("/jobs");
      }, 1200);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create job."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">

        <button
          onClick={() => router.push("/dashboard")}
          className="mb-6 font-semibold text-blue-700"
        >
          ← Back to Dashboard
        </button>

        <div className="rounded-2xl bg-white p-7 shadow-lg md:p-10">

          <h1 className="text-3xl font-bold text-slate-900">
            Create New Job
          </h1>

          <p className="mb-8 mt-2 text-slate-500">
            Post a new job opportunity for candidates.
          </p>

          {error && (
            <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block font-semibold">
                Job Title *
              </label>

              <input
                required
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Junior Python Developer"
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Company Name *
              </label>

              <input
                required
                name="company_name"
                value={form.company_name}
                onChange={handleChange}
                placeholder="Test Company"
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Location *
              </label>

              <input
                required
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Dhaka"
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Description *
              </label>

              <textarea
                required
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                placeholder="Describe the job responsibilities..."
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Requirements *
              </label>

              <textarea
                required
                name="requirements"
                value={form.requirements}
                onChange={handleChange}
                rows={4}
                placeholder="Python, Django, REST API..."
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Salary
              </label>

              <input
                name="salary"
                value={form.salary}
                onChange={handleChange}
                placeholder="35000"
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Job Type *
              </label>

              <select
                name="job_type"
                value={form.job_type}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
              >
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Remote">Remote</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold">
                Application Deadline *
              </label>

              <input
                required
                type="date"
                name="application_deadline"
                value={form.application_deadline}
                onChange={handleChange}
                min={today}
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Creating Job..." : "Create Job"}
            </button>

          </form>
        </div>
      </div>
    </main>
  );
}