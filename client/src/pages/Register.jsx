import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { register as registerApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { role: 'applicant' },
  });
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const role = watch('role');

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      const res = await registerApi(data);
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === 'hr' ? '/hr/dashboard' : '/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-brand-600">IntelliHire</h1>
          <p className="text-gray-500 mt-2 text-sm">Create your account</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            {/* Role selector */}
            <div>
              <label className="label">I am a…</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'applicant', label: 'Job applicant' },
                  { value: 'hr',        label: 'HR / Recruiter' },
                ].map(({ value, label }) => (
                  <label
                    key={value}
                    className={`flex items-center justify-center gap-2 border rounded-lg py-2.5 px-4 cursor-pointer text-sm transition-colors
                      ${role === value
                        ? 'border-brand-500 bg-brand-50 text-brand-700 font-medium'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                  >
                    <input type="radio" value={value} {...register('role')} className="sr-only" />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">First name</label>
                <input className="input" placeholder="Jane"
                  {...register('firstName', { required: 'Required' })} />
                {errors.firstName && <p className="error-text">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="label">Last name</label>
                <input className="input" placeholder="Smith"
                  {...register('lastName', { required: 'Required' })} />
                {errors.lastName && <p className="error-text">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <input type="email" className="input" placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' },
                })} />
              {errors.email && <p className="error-text">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Phone</label>
              <input type="tel" className="input" placeholder="+1 555 000 0000"
                {...register('phone', { required: 'Phone is required' })} />
              {errors.phone && <p className="error-text">{errors.phone.message}</p>}
            </div>

            {/* Company — only for HR */}
            {role === 'hr' && (
              <div>
                <label className="label">Company name</label>
                <input className="input" placeholder="Acme Corp"
                  {...register('company')} />
              </div>
            )}

            <div>
              <label className="label">Password</label>
              <input type="password" className="input" placeholder="Min. 6 characters"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'At least 6 characters' },
                })} />
              {errors.password && <p className="error-text">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
