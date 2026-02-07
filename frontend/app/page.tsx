"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [taskName, setTaskName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [payload, setPayload] = useState("{}");
  const [message, setMessage] = useState("");
  const [jobs, setJobs] = useState<any[]>([]);

  // 🔹 Fetch jobs from backend
  const fetchJobs = async () => {
    try {
      const res = await fetch("http://localhost:5000/jobs");
      const data = await res.json();
      setJobs(data);
    } catch (err) {
      console.error("Failed to fetch jobs");
    }
  };

  // 🔹 Run job
  const runJob = async (jobId: number) => {
    try {
      await fetch(`http://localhost:5000/run-job/${jobId}`, {
        method: "POST",
      });

      // Refresh immediately
      fetchJobs();

      // Refresh again after job completes
      setTimeout(fetchJobs, 4000);
    } catch (err) {
      console.error("Failed to run job");
    }
  };

  // 🔹 Create job
  const createJob = async () => {
    setMessage("");

    let parsedPayload = {};

    try {
      parsedPayload =
        payload.trim() === "" ? {} : JSON.parse(payload.trim());
    } catch (e) {
      setMessage("Payload must be valid JSON");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskName: taskName.trim(),
          priority,
          payload: parsedPayload,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Error creating job");
        return;
      }

      setMessage(`Job created successfully (ID: ${data.jobId})`);
      setTaskName("");
      setPayload("{}");
      fetchJobs();
    } catch (err) {
      setMessage("Server not reachable");
    }
  };

  // 🔹 Load jobs on page load
  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-gray-800">
        Dotix Job Scheduler Dashboard
      </h1>

      <p className="mt-2 text-gray-600">
        Create, run, and monitor background jobs
      </p>

      {/* 🔹 Create Job Form */}
      <div className="mt-8 max-w-lg rounded-lg bg-white p-6 shadow text-gray-900">
        <h2 className="text-xl font-semibold mb-4 text-gray-900">
          Create Job
        </h2>

        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-800">
            Task Name
          </label>
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-800">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-800">
            Payload (JSON)
          </label>
          <textarea
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            rows={4}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 font-mono text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          onClick={createJob}
          className="mt-2 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Create Job
        </button>

        {message && (
          <p className="mt-3 text-sm text-gray-700">{message}</p>
        )}
      </div>

      {/* 🔹 Jobs Table */}
      <div className="mt-10 bg-white rounded-lg shadow p-6 text-gray-900">
        <h2 className="text-xl font-semibold mb-4">Jobs</h2>

        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">Task Name</th>
              <th className="text-left p-2">Priority</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Action</th>
            </tr>
          </thead>

          <tbody>
            {jobs.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="p-4 text-center text-gray-500"
                >
                  No jobs found
                </td>
              </tr>
            ) : (
              jobs.map((job) => (
                <tr
                  key={job.id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-2">{job.id}</td>
                  <td className="p-2">{job.taskName}</td>
                  <td className="p-2">{job.priority}</td>
                  <td className="p-2 capitalize">{job.status}</td>
                  <td className="p-2">
                    {job.status === "pending" ? (
                      <button
                        onClick={() => runJob(job.id)}
                        className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700"
                      >
                        Run Job
                      </button>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
