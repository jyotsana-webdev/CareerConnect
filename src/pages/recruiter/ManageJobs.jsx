import { useEffect, useState } from "react";
import api from "../../utils/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import EmptyState from "../../components/EmptyState";

function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      const response = await api.get("/jobs/my-jobs");
      setJobs(response.data.jobs || response.data || []);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const deleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      await api.delete(`/jobs/${jobId}`);
      fetchJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete job");
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container py-4">
      <h2 className="mb-4">Manage Jobs</h2>

      {jobs.length === 0 ? (
        <EmptyState message="You haven't posted any jobs yet." />
      ) : (
        <div className="row g-3">
          {jobs.map((job) => (
            <div className="col-md-6" key={job._id}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h5>{job.title}</h5>
                  <p>{job.companyName || job.company?.name}</p>
                  <p>
                    {job.location} · {job.jobType}
                  </p>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteJob(job._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageJobs;