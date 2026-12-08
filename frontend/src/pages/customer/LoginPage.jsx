import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { isValidEmail } from '../../utils/validators';
import PasswordInput from '../../components/PasswordInput';

export default function LoginPage() {
  const { login } = useAuth();
  const { notifySuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const nextErrors = {};
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await login({
        email: form.email.trim(),
        password: form.password,
      });
      const loggedInUser = response.data.user;
      notifySuccess(`Welcome back, ${loggedInUser.name}!`);

      if (loggedInUser.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        const fromLocation = location.state?.from;
        const destination = fromLocation
          ? `${fromLocation.pathname}${fromLocation.search || ''}`
          : '/dashboard';
        navigate(destination, { replace: true });
      }
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="card auth-card">
          <h1 className="page-title serif-heading" style={{ fontSize: '1.6rem' }}>
            Customer Sign In
          </h1>
          <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
            Access your dashboard, award categories, and submitted nominations.
          </p>

          {apiError && <div className="alert alert-error">{apiError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email Address <span className="required">*</span>
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                className={`form-control ${errors.email ? 'error' : ''}`}
                value={form.email}
                onChange={handleChange}
                placeholder="name@gmail.com"
                autoComplete="email"
                maxLength={254}
                required
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password <span className="required">*</span>
              </label>
              <PasswordInput
                id="login-password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                hasError={Boolean(errors.password)}
                autoComplete="current-password"
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.35rem' }}
              disabled={submitting}
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p style={{ marginTop: '1.15rem', fontSize: '0.9rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            New to OCAI Awards 2026?{' '}
            <Link to="/register" style={{ color: 'var(--navy-800)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

