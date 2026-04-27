/**
 * ScoreBadge — circular score ring with color coding
 * score: 0–100
 * size: 'sm' | 'md' | 'lg'
 */
const ScoreBadge = ({ score, size = 'md' }) => {
  const sizes = { sm: 48, md: 64, lg: 80 };
  const px = sizes[size] || 64;
  const r  = (px / 2) - 5;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;

  const color =
    score >= 70 ? '#16a34a' :  // green-600
    score >= 40 ? '#d97706' :  // amber-600
                  '#dc2626';   // red-600

  const label =
    score >= 70 ? 'Strong fit' :
    score >= 40 ? 'Partial fit' :
                  'Not a fit';

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={px} height={px} viewBox={`0 0 ${px} ${px}`}>
        {/* Track */}
        <circle cx={px/2} cy={px/2} r={r} fill="none" stroke="#e5e7eb" strokeWidth="4" />
        {/* Progress */}
        <circle
          cx={px/2} cy={px/2} r={r}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          transform={`rotate(-90 ${px/2} ${px/2})`}
        />
        <text
          x={px/2} y={px/2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={size === 'sm' ? 12 : size === 'lg' ? 18 : 15}
          fontWeight="600"
          fill={color}
        >
          {score}
        </text>
      </svg>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
};

export default ScoreBadge;
