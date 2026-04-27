import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getJobs } from '../../api/jobs';

const JobBoard = () => {
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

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

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.description.toLowerCase().includes(search.toLowerCase()) ||
    j.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Open positions</h1>
        <p className="text-gray-500 text-sm">{jobs.length} job{jobs.length !== 1 ? 's' : ''} available</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          className="input max-w-md"
          placeholder="Search by title, keyword, or location…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          {search ? `No jobs matching "${search}"` : 'No open positions right now. Check back soon!'}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(job => (
            <Link key={job._id} to={`/jobs/${job._id}`}
              className="card block hover:border-brand-300 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h2 className="font-medium text-gray-900 text-lg mb-1">{job.title}</h2>
                  <p className="text-sm text-gray-500 mb-3 line-clamp-2">{job.description}</p>

                  <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                    {job.createdBy?.company && (
                      <span className="font-medium text-gray-600">{job.createdBy.company}</span>
                    )}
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

                <div className="shrink-0">
                  <span className="btn-primary text-xs px-3 py-1.5">Apply</span>
                </div>
              </div>

              {/* Requirements preview */}
              {job.requirements?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-gray-100">
                  {job.requirements.slice(0, 4).map((r, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                      {r}
                    </span>
                  ))}
                  {job.requirements.length > 4 && (
                    <span className="text-xs text-gray-400">+{job.requirements.length - 4} more</span>
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobBoard;
