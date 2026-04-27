import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getJob } from '../../api/jobs';
import { applyToJob, getMyApplications } from '../../api/applications';

const ACCEPTED = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.webp';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob]                 = useState(null);
  const [loading, setLoading]         = useState(true);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [file, setFile]               = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [error, setError]             = useState('');
  const [success, setSuccess]         = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    const load = async () => {
      try {
        const [jobRes, myApps] = await Promise.all([
          getJob(id),
          getMyApplications(),
        ]);
        setJob(jobRes.data.job);
        const applied = myApps.data.applications.some(a => a.jobId?._id === id || a.jobId === id);
        setAlreadyApplied(applied);
      } catch { /* handle */ }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const handleSubmit = async () => {
    if (!file) { setError('Please attach your resume.'); return; }
    setError('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('jobId', id);
      fd.append('resume', file);
      fd.append('coverLetter', coverLetter);
      await applyToJob(fd);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!job) return (
    <div className="text-center py-20 text-gray-500">Job not found.</div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Link to="/jobs" className="text-sm text-gray-400 hover:text-gray-600 mb-4 inline-block">
        ← Back to jobs
      </Link>

      {/* Job header */}
      <div className="card mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">{job.title}</h1>
            <div className="flex flex-wrap gap-3 text-sm text-gray-500">
              {job.createdBy?.company && <span className="font-medium text-gray-700">{job.createdBy.company}</span>}
              <span>{job.location || 'Remote'}</span>
              {job.salaryRange?.min && (
                <span>
                  {job.salaryRange.currency} {job.salaryRange.min.toLocaleString()}
                  {job.salaryRange.max ? ` – ${job.salaryRange.max.toLocaleString()}` : '+'}
                </span>
              )}
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-200 font-medium">
            {job.status}
          </span>
        </div>

        <div className="mt-5 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
          {job.description}
        </div>

        {job.requirements?.length > 0 && (
          <div className="mt-5 pt-5 border-t border-gray-100">
            <h2 className="text-sm font-medium text-gray-900 mb-3">Requirements</h2>
            <ul className="space-y-1.5">
              {job.requirements.map((r, i) => (
                <li key={i} className="flex gap-2 text-sm text-gray-700">
                  <span className="text-brand-500 mt-0.5">•</span> {r}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Apply section */}
      {success ? (
        <div className="card text-center py-12">
          <div className="text-4xl mb-4">✓</div>
          <h2 className="text-lg font-medium text-gray-900 mb-2">Application submitted!</h2>
          <p className="text-sm text-gray-500 mb-6">
            The HR team will review your resume and reach out if you're a good fit.
          </p>
          <Link to="/jobs" className="btn-secondary">Browse more jobs</Link>
        </div>
      ) : alreadyApplied ? (
        <div className="card text-center py-10 bg-brand-50 border-brand-100">
          <p className="text-brand-700 font-medium">You've already applied for this position.</p>
          <Link to="/jobs" className="btn-secondary mt-4 inline-block">Browse more jobs</Link>
        </div>
      ) : (
        <div className="card space-y-5">
          <h2 className="font-medium text-gray-900">Apply for this position</h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {/* Drag & drop upload */}
          <div>
            <label className="label">Resume <span className="text-gray-400 font-normal">(PDF, DOCX, DOC, or image)</span></label>
            <div
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileRef.current.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
                ${file ? 'border-brand-400 bg-brand-50' : 'border-gray-300 hover:border-gray-400 bg-gray-50'}`}
            >
              {file ? (
                <div>
                  <p className="font-medium text-brand-700 text-sm">{file.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
                  <button type="button" onClick={e => { e.stopPropagation(); setFile(null); }}
                    className="text-xs text-red-500 hover:underline mt-2">
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-gray-600 mb-1">Drag & drop your resume here</p>
                  <p className="text-xs text-gray-400">or click to browse files</p>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPTED}
              className="hidden"
              onChange={e => setFile(e.target.files[0])}
            />
          </div>

          {/* Cover letter */}
          <div>
            <label className="label">
              Cover letter <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              rows={4}
              className="input"
              placeholder="Tell us why you're interested in this role…"
              value={coverLetter}
              onChange={e => setCoverLetter(e.target.value)}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={submitting || !file}
            className="btn-primary w-full"
          >
            {submitting ? 'Submitting…' : 'Submit application'}
          </button>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
