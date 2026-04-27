import { Link } from 'react-router-dom';
import ScoreBadge from './ScoreBadge';

const verdictStyles = {
  strong_fit:   'bg-green-50 text-green-700 border-green-200',
  partial_fit:  'bg-amber-50 text-amber-700 border-amber-200',
  not_fit:      'bg-red-50 text-red-700 border-red-200',
};

const verdictLabel = {
  strong_fit:  'Strong fit',
  partial_fit: 'Partial fit',
  not_fit:     'Not a fit',
};

const statusStyles = {
  pending:     'bg-gray-100 text-gray-600',
  reviewed:    'bg-blue-50 text-blue-700',
  shortlisted: 'bg-green-50 text-green-700',
  rejected:    'bg-red-50 text-red-700',
};

const CandidateCard = ({ application, onStatusChange }) => {
  const { applicantId: applicant, aiResult, status, resumeUrl, _id } = application;

  const handleStatus = (e) => {
    onStatusChange?.(_id, e.target.value);
  };

  return (
    <div className="card flex flex-col sm:flex-row gap-4 items-start">
      {/* Avatar */}
      <div className="shrink-0">
        {applicant?.avatarUrl ? (
          <img src={applicant.avatarUrl} alt="avatar"
            className="w-12 h-12 rounded-full object-cover border border-gray-200" />
        ) : (
          <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-medium text-sm">
            {applicant?.firstName?.[0]}{applicant?.lastName?.[0]}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h3 className="font-medium text-gray-900">
            {applicant?.firstName} {applicant?.lastName}
          </h3>
          <span className={`text-xs px-2 py-0.5 rounded-full border ${statusStyles[status]}`}>
            {status}
          </span>
          {aiResult && (
            <span className={`text-xs px-2 py-0.5 rounded-full border ${verdictStyles[aiResult.verdict]}`}>
              {verdictLabel[aiResult.verdict]}
            </span>
          )}
        </div>

        <p className="text-sm text-gray-500">{applicant?.email}</p>

        {/* Skills */}
        {applicant?.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {applicant.skills.slice(0, 5).map((s) => (
              <span key={s} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                {s}
              </span>
            ))}
          </div>
        )}

        {/* AI reasons preview */}
        {aiResult?.reasons?.length > 0 && (
          <ul className="mt-2 text-xs text-gray-600 list-disc list-inside space-y-0.5">
            {aiResult.reasons.slice(0, 2).map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        )}
      </div>

      {/* Score + actions */}
      <div className="flex flex-col items-center gap-3 shrink-0">
        {aiResult ? (
          <ScoreBadge score={aiResult.score} size="md" />
        ) : (
          <div className="text-xs text-gray-400 text-center">Not screened</div>
        )}

        <div className="flex flex-col gap-2 w-full">
          <a href={resumeUrl} target="_blank" rel="noreferrer"
            className="btn-secondary text-xs px-2 py-1 text-center">
            View resume
          </a>
          <Link to={`/hr/applicant/${_id}`}
            className="btn-primary text-xs px-2 py-1 text-center">
            Full review
          </Link>
        </div>

        {/* Status selector */}
        <select
          value={status}
          onChange={handleStatus}
          className="text-xs border border-gray-200 rounded px-1 py-0.5 w-full"
        >
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
    </div>
  );
};

export default CandidateCard;
