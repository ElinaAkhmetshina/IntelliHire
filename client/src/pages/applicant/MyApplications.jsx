import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyApplications } from '../../api/applications';

const statusStyles = {
  pending:     'bg-gray-100 text-gray-600',
  reviewed:    'bg-blue-50 text-blue-700',
  shortlisted: 'bg-green-50 text-green-700',
  rejected:    'bg-red-50 text-red-700',
};

const MyApplications = () => {
  const [apps, setApps]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getMyApplications();
        setApps(data.applications);
      } catch { /* handle */ }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold text-gray-900 mb-8">My applications</h1>

      {apps.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p className="mb-4">You haven't applied to any jobs yet.</p>
          <Link to="/jobs" className="btn-primary">Browse open jobs</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map(app => (
            <div key={app._id} className="card flex items-start justify-between gap-4">
              <div>
                <h2 className="font-medium text-gray-900">{app.jobId?.title || 'Job removed'}</h2>
                {app.jobId?.location && (
                  <p className="text-sm text-gray-500 mt-0.5">{app.jobId.location}</p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  Applied {new Date(app.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex flex-col items-end gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusStyles[app.status]}`}>
                  {app.status}
                </span>
                <a href={app.resumeUrl} target="_blank" rel="noreferrer"
                  className="text-xs text-brand-600 hover:underline">
                  View my resume
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
