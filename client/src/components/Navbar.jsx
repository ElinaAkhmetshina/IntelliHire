import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isHR } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-semibold text-brand-600 tracking-tight">
          IntelliHire
        </Link>

        {user && (
          <div className="flex items-center gap-4">
            {isHR() ? (
              <>
                <Link to="/hr/dashboard"  className="text-sm text-gray-600 hover:text-gray-900">Dashboard</Link>
                <Link to="/hr/jobs/new"   className="text-sm text-gray-600 hover:text-gray-900">Post a job</Link>
              </>
            ) : (
              <Link to="/jobs" className="text-sm text-gray-600 hover:text-gray-900">Browse jobs</Link>
            )}

            <Link
              to={`/profile/${user._id}`}
              className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
            >
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="avatar" className="w-7 h-7 rounded-full object-cover" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-medium">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </div>
              )}
              <span>{user.firstName}</span>
            </Link>

            <button onClick={handleLogout} className="btn-secondary text-xs px-3 py-1.5">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
