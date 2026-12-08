import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { isValidEmail } from '../../utils/validators';
import PasswordInput from '../../components/PasswordInput';

export default function AdminLoginPage() {
  const { login, logout } = useAuth();
  const { notifySuccess } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const nextErrors = {};
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Please enter a valid administrator email.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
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

      if (response.data.user.role !== 'admin') {
        logout();
        setApiError('Access denied. Administrator credentials are required for this portal.');
        return;
      }

      notifySuccess('Signed in to OCAI Admin Console.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, var(--navy-950), var(--navy-800))',
        display: 'flex',
        alignItems: 'center',
        padding: '1.5rem',
      }}
    >
      <div className="card auth-card" style={{ width: '100%', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
          <span className="brand-mark">O</span>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>OCAI Awards 2026</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Administrator Portal
            </div>
          </div>
        </div>

        <h1 className="page-title serif-heading" style={{ fontSize: '1.55rem' }}>
          Administrator Sign In
        </h1>
        <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
          Restricted access for authorized OCAI Awards administrators.
        </p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="admin-email" className="form-label">
              Email Address <span className="required">*</span>
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              className={`form-control ${errors.email ? 'error' : ''}`}
              value={form.email}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, email: e.target.value }));
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="name@gmail.com"
              autoComplete="email"
              maxLength={254}
              required
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="admin-password" className="form-label">
              Password <span className="required">*</span>
            </label>
            <PasswordInput
              id="admin-password"
              name="password"
              value={form.password}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, password: e.target.value }));
                if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
              }}
              placeholder="Enter your password"
              hasError={Boolean(errors.password)}
              autoComplete="current-password"
            />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            {submitting ? 'Authenticating...' : 'Sign In to Admin Console'}
          </button>
        </form>

        <div style={{ marginTop: '1.15rem', textAlign: 'center', fontSize: '0.88rem' }}>
          <Link to="/" style={{ color: 'var(--navy-700)', fontWeight: 600 }}>
            &larr; Return to Customer Portal
          </Link>
        </div>
      </div>
    </section>
  );
}

