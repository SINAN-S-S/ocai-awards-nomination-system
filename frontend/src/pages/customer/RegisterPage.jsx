import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { isValidEmail, isValidMobile } from '../../utils/validators';
import PasswordInput from '../../components/PasswordInput';

export default function RegisterPage() {
  const { register } = useAuth();
  const { notifySuccess } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const nextErrors = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidMobile(form.mobile)) {
      nextErrors.mobile =
        'Enter a valid 10-digit Indian mobile number (e.g., +91 9876543210).';
    }
    if (form.password.length < 8 || !/^(?=.*[A-Za-z])(?=.*\d).+$/.test(form.password)) {
      nextErrors.password = 'Password must be at least 8 characters and include a letter and number.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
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
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      notifySuccess('Account created! Welcome to OCAI Awards 2026.');
      navigate('/dashboard');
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
            Create Customer Account
          </h1>
          <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
            Register to submit nominations and track OCAI Awards 2026 decisions.
          </p>

          {apiError && <div className="alert alert-error">{apiError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reg-name" className="form-label">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                className={`form-control ${errors.name ? 'error' : ''}`}
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                Email Address <span className="required">*</span>
              </label>
              <input
                id="reg-email"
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
              <label htmlFor="reg-mobile" className="form-label">
                Mobile Number <span className="required">*</span>
              </label>
              <input
                id="reg-mobile"
                name="mobile"
                type="tel"
                className={`form-control ${errors.mobile ? 'error' : ''}`}
                value={form.mobile}
                onChange={handleChange}
                placeholder="+91 9876543210"
                autoComplete="tel"
                maxLength={20}
                required
              />
              {errors.mobile && <span className="field-error">{errors.mobile}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">
                Password <span className="required">*</span>
              </label>
              <PasswordInput
                id="reg-password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                hasError={Boolean(errors.password)}
                autoComplete="new-password"
                minLength={8}
              />
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm" className="form-label">
                Confirm Password <span className="required">*</span>
              </label>
              <PasswordInput
                id="reg-confirm"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                hasError={Boolean(errors.confirmPassword)}
                autoComplete="new-password"
                minLength={8}
              />
              {errors.confirmPassword && (
                <span className="field-error">{errors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.35rem' }}
              disabled={submitting}
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ marginTop: '1.15rem', fontSize: '0.9rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--navy-800)', fontWeight: 600 }}>
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

