import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJob } from '../../api/jobs';
import { getApplicantsForJob, screenAllApplicants, updateStatus } from '../../api/applications';
import CandidateCard from '../../components/CandidateCard';

const Applicants = () => {
  const { jobId } = useParams();
  const [job, setJob]                 = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [screening, setScreening]     = useState(false);
  const [screenMsg, setScreenMsg]     = useState('');
  const [filter, setFilter]           = useState('all');

  const load = async () => {
    try {
      const [jobRes, appRes] = await Promise.all([
        getJob(jobId),
        getApplicantsForJob(jobId),
      ]);
      setJob(jobRes.data.job);
      setApplications(appRes.data.applications);
    } catch { /* handle */ }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [jobId]);

  const handleScreen = async () => {
    setScreening(true);
    setScreenMsg('Screening all resumes with AI… this may take a minute.');
    try {
      await screenAllApplicants(jobId);
      setScreenMsg('Screening complete! Refreshing results…');
      await load();
      setScreenMsg('');
    } catch (err) {
      setScreenMsg(err.response?.data?.message || 'Screening failed.');
    } finally {
      setScreening(false);
    }
  };

  const handleStatusChange = async (appId, status) => {
    try {
      await updateStatus(appId, status);
      setApplications(prev =>
        prev.map(a => a._id === appId ? { ...a, status } : a)
      );
    } catch { /* handle */ }
  };

  const filtered = filter === 'all'
    ? applications
    : applications.filter(a => a.status === filter);

  const screened = applications.filter(a => a.aiResult).length;

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-6">
        <Link to="/hr/dashboard" className="text-sm text-gray-400 hover:text-gray-600 mb-2 inline-block">
          ← Back to dashboard
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{job?.title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {applications.length} applicant{applications.length !== 1 ? 's' : ''}
              {screened > 0 && ` · ${screened} screened by AI`}
            </p>
          </div>

          <button
            onClick={handleScreen}
            disabled={screening || applications.length === 0}
            className="btn-primary flex items-center gap-2"
          >
            {screening ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Screening…
              </>
            ) : (
              '✦ Screen all with AI'
            )}
          </button>
        </div>

        {screenMsg && (
          <div className="mt-3 text-sm px-4 py-3 bg-brand-50 border border-brand-100 text-brand-700 rounded-lg">
            {screenMsg}
          </div>
        )}
      </div>

      {/* Filter tabs */}
      {applications.length > 0 && (
        <div className="flex gap-1 border-b border-gray-200 mb-6">
          {['all', 'pending', 'reviewed', 'shortlisted', 'rejected'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm capitalize border-b-2 -mb-px transition-colors
                ${filter === f
                  ? 'border-brand-500 text-brand-600 font-medium'
                  : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {f}
            </button>
          ))}
        </div>
      )}

      {/* List */}
      {applications.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          No applications yet for this position.
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-10 text-gray-400">
          No applications with status "{filter}".
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(app => (
            <CandidateCard
              key={app._id}
              application={app}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Applicants;
