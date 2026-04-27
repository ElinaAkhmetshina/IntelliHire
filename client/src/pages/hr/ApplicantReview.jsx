import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
// Cleaned up the duplicate imports here
import { getApplicationById, summariseApplicant, updateStatus } from '../../api/applications';
import ScoreBadge from '../../components/ScoreBadge';

const verdictColors = {
  strong_fit:  'text-green-700 bg-green-50 border-green-200',
  partial_fit: 'text-amber-700 bg-amber-50 border-amber-200',
  not_fit:     'text-red-700 bg-red-50 border-red-200',
};
const verdictLabels = {
  strong_fit: 'Strong fit', partial_fit: 'Partial fit', not_fit: 'Not a fit',
};

const ApplicantReview = () => {
  const { id } = useParams();  // application id
  const [app, setApp]           = useState(null);
  const [loading, setLoading]   = useState(true);
  const [summary, setSummary]   = useState('');
  const [summarising, setSummarising] = useState(false);

  useEffect(() => {
    const fetchApp = async () => {
      setLoading(true);
      try {
        const { data } = await getApplicationById(id);
        setApp(data);
        if (data.aiResult?.summary) setSummary(data.aiResult.summary);
      } catch (err) {
        console.error("Failed to load application:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchApp();
  }, [id]);

  const handleSummarise = async () => {
    setSummarising(true);
    try {
      const { data } = await summariseApplicant(id);
      setSummary(data.summary);
    } catch { /* handle error */ }
    finally { setSummarising(false); }
  };

  const handleStatus = async (status) => {
    try {
      await updateStatus(id, status);
      setApp(prev => ({ ...prev, status }));
    } catch { /* handle error */ }
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!app) return (
    <div className="max-w-3xl mx-auto px-4 py-20 text-center text-gray-500">
      <p className="mb-4">Application not found.</p>
      <Link to="/hr/dashboard" className="btn-primary">Back to dashboard</Link>
    </div>
  );

  const applicant = app.applicantId;
  const ai = app.aiResult;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <Link to={-1} className="text-sm text-gray-400 hover:text-gray-600 inline-block mb-2">
        ← Back
      </Link>

      {/* Header card */}
      <div className="card flex flex-col sm:flex-row items-start gap-6">
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-gray-900">
            {applicant?.firstName} {applicant?.lastName}
          </h1>
          <p className="text-sm text-gray-500">{applicant?.email} · {applicant?.phone}</p>
          <div className="flex items-center gap-3 mt-4">
            <label className="text-sm text-gray-600">Status:</label>
            <select value={app.status} onChange={e => handleStatus(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1">
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
        {ai && <ScoreBadge score={ai.score} size="lg" />}
      </div>

      {/* AI Screening result */}
      {ai && (
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-gray-900">AI screening result</h2>
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${verdictColors[ai.verdict]}`}>
              {verdictLabels[ai.verdict]}
            </span>
          </div>
          {/* Reasons & Gaps list would go here */}
        </div>
      )}

      {/* AI Summary */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-gray-900">AI candidate summary</h2>
          <button onClick={handleSummarise} disabled={summarising} className="btn-primary text-xs px-3 py-1.5 flex items-center gap-2">
            {summarising ? 'Generating...' : '✦ Generate summary'}
          </button>
        </div>
        <div className="text-sm text-gray-700 whitespace-pre-line">{summary || "Click to generate summary."}</div>
      </div>

      {/* Resume Text Content - This is your safety net! */}
      <div className="card">
        <h2 className="font-medium text-gray-900 mb-4">Resume Content (Extracted Text)</h2>
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 max-h-96 overflow-y-auto">
          {app.resumeText ? (
            <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans">
              {app.resumeText}
            </pre>
          ) : (
            <p className="text-sm text-gray-400 italic">Text version not available.</p>
          )}
        </div>
      </div>

      {/* Resume Files Section */}
      <div className="card">
        <h2 className="font-medium text-gray-900 mb-4">Candidate Documents</h2>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            {/* Icon for the file */}
            <div className="w-10 h-10 bg-brand-100 text-brand-600 rounded flex items-center justify-center font-bold text-xs uppercase">
              {app.fileType}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Original Resume File</p>
              <p className="text-xs text-gray-500 uppercase">{app.fileType} Document</p>
            </div>
          </div>
          
          <a 
            href={app.resumeUrl} 
            target="_blank" 
            rel="noreferrer" 
            className="btn-secondary text-sm px-4 py-2 flex items-center gap-2"
            download
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="配4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Resume
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApplicantReview;