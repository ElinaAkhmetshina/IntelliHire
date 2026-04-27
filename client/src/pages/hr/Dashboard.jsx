import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getJobs, deleteJob } from '../../api/jobs';
import { useAuth } from '../../context/AuthContext';

const statusBadge = (status) =>
  status === 'open'
    ? 'bg-green-50 text-green-700 border-green-200'
    : 'bg-gray-100 text-gray-500 border-gray-200';

const HRDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getJobs();
        setJobs(data.jobs);
      } catch { /* handle */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job posting?')) return;
    setDeleting(id);
    try {
      await deleteJob(id);
      setJobs(prev => prev.filter(j => j._id !== id));
    } catch { /* handle */ }
    finally { setDeleting(null); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Welcome back, {user?.firstName}
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage your job postings and review applicants</p>
        </div>
        <Link to="/hr/jobs/new" className="btn-primary">
          + Post a job
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total postings', value: jobs.length },
          { label: 'Open positions', value: jobs.filter(j => j.status === 'open').length },
          { label: 'Closed positions', value: jobs.filter(j => j.status === 'closed').length },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className="text-3xl font-semibold text-gray-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Job list */}
      <h2 className="text-base font-medium text-gray-900 mb-4">Your job postings</h2>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p className="text-lg mb-3">No job postings yet</p>
          <Link to="/hr/jobs/new" className="btn-primary">Post your first job</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <div key={job._id} className="card flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <h3 className="font-medium text-gray-900">{job.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${statusBadge(job.status)}`}>
                    {job.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mb-2 line-clamp-2">{job.description}</p>
                <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                  <span>{job.location || 'Remote'}</span>
                  {job.salaryRange?.min && (
                    <span>
                      {job.salaryRange.currency} {job.salaryRange.min.toLocaleString()}
                      {job.salaryRange.max ? ` – ${job.salaryRange.max.toLocaleString()}` : '+'}
                    </span>
                  )}
                  <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <Link to={`/hr/jobs/${job._id}/applicants`} className="btn-primary text-xs px-3 py-1.5 text-center">
                  View applicants
                </Link>
                <Link to={`/hr/jobs/${job._id}/edit`} className="btn-secondary text-xs px-3 py-1.5 text-center">
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(job._id)}
                  disabled={deleting === job._id}
                  className="btn-danger text-xs px-3 py-1.5"
                >
                  {deleting === job._id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HRDashboard;
