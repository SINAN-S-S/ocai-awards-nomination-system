import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchAwards } from '../../services/awardService';
import { fetchCustomerDashboard, submitNomination } from '../../services/nominationService';
import { getErrorMessage } from '../../services/api';
import { isValidEmail, isValidHttpUrl, isValidMobile } from '../../utils/validators';
import Loader from '../../components/Loader';

const initialGuardian = {
  name: '',
  relationship: '',
  mobile: '',
  email: '',
};

export default function NominationFormPage() {
  const { user } = useAuth();
  const { notifySuccess, notifyError } = useToast();
  const [searchParams] = useSearchParams();
  const preselectedAwardId = searchParams.get('awardId') || '';

  const [awards, setAwards] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const [form, setForm] = useState({
    nominationType: 'self',
    nomineeName: user?.name || '',
    awardId: preselectedAwardId,
    ageGroup: '18+',
    mobile: user?.mobile || '',
    email: user?.email || '',
    socialMediaUrl: '',
    biography: '',
    guardianDetails: { ...initialGuardian },
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submittedNomination, setSubmittedNomination] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadFormContext() {
    try {
      const [awardsRes, dashRes] = await Promise.all([
        fetchAwards({ isActive: 'true', page: 1, limit: 100 }),
        fetchCustomerDashboard(),
      ]);
      const activeAwards = awardsRes.data || [];
      setAwards(activeAwards);
      setDashboardStats(dashRes.data?.stats || null);

      if (preselectedAwardId && activeAwards.some((a) => a._id === preselectedAwardId)) {
        setForm((prev) => ({ ...prev, awardId: preselectedAwardId }));
      }
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setLoadingInitial(false);
    }
  }

  useEffect(() => {
    loadFormContext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleTypeChange(type) {
    setSubmittedNomination(null);
    if (type === 'self') {
      setForm((prev) => ({
        ...prev,
        nominationType: 'self',
        nomineeName: user?.name || '',
        mobile: user?.mobile || '',
        email: user?.email || '',
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        nominationType: 'someone_else',
        nomineeName: '',
        mobile: '',
        email: '',
      }));
    }
  }

  function handleFieldChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function handleGuardianChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      guardianDetails: {
        ...prev.guardianDetails,
        [name]: value,
      },
    }));
    const key = `guardian_${name}`;
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  }

  function validateForm() {
    const nextErrors = {};

    if (!form.awardId) {
      nextErrors.awardId = 'Please select an active award category.';
    }
    if (form.nomineeName.trim().length < 2) {
      nextErrors.nomineeName = 'Nominee full name is required (at least 2 characters).';
    }
    if (!isValidMobile(form.mobile)) {
      nextErrors.mobile =
        'Enter a valid 10-digit Indian mobile number (e.g., +91 9876543210).';
    }
    if (!isValidEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidHttpUrl(form.socialMediaUrl)) {
      nextErrors.socialMediaUrl = 'Please enter a valid URL starting with http:// or https://.';
    }
    if (form.biography.trim().length < 20) {
      nextErrors.biography = 'Biography must be at least 20 characters.';
    }

    if (form.ageGroup === '8-17') {
      const g = form.guardianDetails;
      if (g.name.trim().length < 2) {
        nextErrors.guardian_name = 'Parent or guardian name is required.';
      }
      if (g.relationship.trim().length < 2) {
        nextErrors.guardian_relationship = 'Guardian relationship is required.';
      }
      if (!isValidMobile(g.mobile)) {
        nextErrors.guardian_mobile =
          'Enter a valid 10-digit Indian guardian mobile number (e.g., +91 9876543210).';
      }
      if (!isValidEmail(g.email)) {
        nextErrors.guardian_email = 'Please enter a valid guardian email address.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setApiError('');
    setSubmittedNomination(null);

    if (!validateForm()) return;

    const payload = {
      nominationType: form.nominationType,
      nomineeName: form.nomineeName.trim(),
      awardId: form.awardId,
      ageGroup: form.ageGroup,
      mobile: form.mobile.trim(),
      email: form.email.trim(),
      socialMediaUrl: form.socialMediaUrl.trim(),
      biography: form.biography.trim(),
    };

    if (form.ageGroup === '8-17') {
      payload.guardianDetails = {
        name: form.guardianDetails.name.trim(),
        relationship: form.guardianDetails.relationship.trim(),
        mobile: form.guardianDetails.mobile.trim(),
        email: form.guardianDetails.email.trim(),
      };
    }

    setSubmitting(true);
    try {
      const response = await submitNomination(payload);
      setSubmittedNomination(response.data);
      notifySuccess(`Nomination ${response.data.nominationId} submitted successfully!`);

      // Reset form cleanly and refresh quota stats
      setForm({
        nominationType: 'someone_else',
        nomineeName: '',
        awardId: '',
        ageGroup: '18+',
        mobile: '',
        email: '',
        socialMediaUrl: '',
        biography: '',
        guardianDetails: { ...initialGuardian },
      });
      await loadFormContext();
    } catch (err) {
      const msg = getErrorMessage(err);
      setApiError(msg);
      notifyError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingInitial) return <Loader label="Preparing nomination form..." />;

  const categoriesUsed = dashboardStats?.categoriesUsed || 0;
  const maxCategories = dashboardStats?.maxCategories || 2;
  const nominatedAwardIds = new Set(dashboardStats?.nominatedAwardIds || []);
  const limitReached = categoriesUsed >= maxCategories;

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header" style={{ maxWidth: '720px', margin: '0 auto 1.25rem' }}>
          <div>
            <h1 className="page-title serif-heading">Submit a Nomination</h1>
            <p className="page-subtitle">
              Category allowance: <strong>{categoriesUsed}</strong> of{' '}
              <strong>{maxCategories}</strong> distinct categories used.
            </p>
          </div>
          <Link to="/my-nominations" className="btn btn-outline btn-sm">
            My Nominations
          </Link>
        </div>

        <div className="card form-card">
          {limitReached && (
            <div className="alert alert-warning">
              You have reached the maximum limit of <strong>two distinct award categories</strong>.
              You can view your submitted nominations in{' '}
              <Link to="/my-nominations" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                My Nominations
              </Link>
              .
            </div>
          )}

          {submittedNomination && (
            <div className="alert alert-success">
              <strong>Nomination Submitted!</strong> Reference ID:{' '}
              <strong>{submittedNomination.nominationId}</strong> (
              {submittedNomination.awardId?.title}).{' '}
              <Link to="/my-nominations" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                Track status in My Nominations
              </Link>
            </div>
          )}

          {apiError && <div className="alert alert-error">{apiError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <span className="form-label">
                Nomination Type <span className="required">*</span>
              </span>
              <div className="radio-group">
                <label
                  className={`radio-pill ${form.nominationType === 'self' ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="nominationType"
                    checked={form.nominationType === 'self'}
                    onChange={() => handleTypeChange('self')}
                  />
                  <span>Nominate Yourself</span>
                </label>
                <label
                  className={`radio-pill ${
                    form.nominationType === 'someone_else' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="nominationType"
                    checked={form.nominationType === 'someone_else'}
                    onChange={() => handleTypeChange('someone_else')}
                  />
                  <span>Nominate Someone Else</span>
                </label>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full">
                <label htmlFor="nom-award" className="form-label">
                  Award Category <span className="required">*</span>
                </label>
                <select
                  id="nom-award"
                  name="awardId"
                  className={`form-control ${errors.awardId ? 'error' : ''}`}
                  value={form.awardId}
                  onChange={handleFieldChange}
                  required
                >
                  <option value="">-- Select an Active Award Category --</option>
                  {awards.map((award) => {
                    const alreadyNominated = nominatedAwardIds.has(award._id);
                    return (
                      <option key={award._id} value={award._id}>
                        {award.title}
                        {alreadyNominated ? ' (Already Nominated)' : ''}
                      </option>
                    );
                  })}
                </select>
                {errors.awardId && <span className="field-error">{errors.awardId}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="nom-name" className="form-label">
                  Nominee Name <span className="required">*</span>
                </label>
                <input
                  id="nom-name"
                  name="nomineeName"
                  type="text"
                  className={`form-control ${errors.nomineeName ? 'error' : ''}`}
                  value={form.nomineeName}
                  onChange={handleFieldChange}
                  placeholder="Enter nominee full name"
                  minLength={2}
                  maxLength={120}
                  required
                />
                {errors.nomineeName && <span className="field-error">{errors.nomineeName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="nom-age" className="form-label">
                  Nominee Age Group <span className="required">*</span>
                </label>
                <select
                  id="nom-age"
                  name="ageGroup"
                  className="form-control"
                  value={form.ageGroup}
                  onChange={handleFieldChange}
                >
                  <option value="18+">18 years and above</option>
                  <option value="8-17">8–17 years (Guardian required)</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="nom-mobile" className="form-label">
                  Nominee Mobile Number <span className="required">*</span>
                </label>
                <input
                  id="nom-mobile"
                  name="mobile"
                  type="tel"
                  className={`form-control ${errors.mobile ? 'error' : ''}`}
                  value={form.mobile}
                  onChange={handleFieldChange}
                  placeholder="+91 9876543210"
                  maxLength={20}
                  required
                />
                {errors.mobile && <span className="field-error">{errors.mobile}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="nom-email" className="form-label">
                  Email Address <span className="required">*</span>
                </label>
                <input
                  id="nom-email"
                  name="email"
                  type="email"
                  className={`form-control ${errors.email ? 'error' : ''}`}
                  value={form.email}
                  onChange={handleFieldChange}
                  placeholder="name@gmail.com"
                  maxLength={254}
                  required
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-group full">
                <label htmlFor="nom-social" className="form-label">
                  Social Media Profile URL <span className="required">*</span>
                </label>
                <input
                  id="nom-social"
                  name="socialMediaUrl"
                  type="url"
                  className={`form-control ${errors.socialMediaUrl ? 'error' : ''}`}
                  value={form.socialMediaUrl}
                  onChange={handleFieldChange}
                  placeholder="https://linkedin.com/in/your-profile"
                  maxLength={300}
                  required
                />
                {errors.socialMediaUrl && (
                  <span className="field-error">{errors.socialMediaUrl}</span>
                )}
              </div>
            </div>

            {form.ageGroup === '8-17' && (
              <div className="guardian-panel">
                <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.02rem', color: 'var(--navy-900)' }}>
                  Parent / Legal Guardian Information
                </h2>
                <p style={{ margin: '0 0 1rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Mandatory for nominees aged 8–17 years.
                </p>

                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="guard-name" className="form-label">
                      Parent/Guardian Name <span className="required">*</span>
                    </label>
                    <input
                      id="guard-name"
                      name="name"
                      type="text"
                      className={`form-control ${errors.guardian_name ? 'error' : ''}`}
                      value={form.guardianDetails.name}
                      onChange={handleGuardianChange}
                      placeholder="Enter parent or guardian full name"
                      minLength={2}
                      maxLength={120}
                      required
                    />
                    {errors.guardian_name && (
                      <span className="field-error">{errors.guardian_name}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="guard-rel" className="form-label">
                      Relationship <span className="required">*</span>
                    </label>
                    <input
                      id="guard-rel"
                      name="relationship"
                      type="text"
                      className={`form-control ${errors.guardian_relationship ? 'error' : ''}`}
                      value={form.guardianDetails.relationship}
                      onChange={handleGuardianChange}
                      placeholder="e.g., Mother, Father, Legal Guardian"
                      minLength={2}
                      maxLength={60}
                      required
                    />
                    {errors.guardian_relationship && (
                      <span className="field-error">{errors.guardian_relationship}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="guard-mobile" className="form-label">
                      Guardian Mobile Number <span className="required">*</span>
                    </label>
                    <input
                      id="guard-mobile"
                      name="mobile"
                      type="tel"
                      className={`form-control ${errors.guardian_mobile ? 'error' : ''}`}
                      value={form.guardianDetails.mobile}
                      onChange={handleGuardianChange}
                      placeholder="+91 9876543210"
                      maxLength={20}
                      required
                    />
                    {errors.guardian_mobile && (
                      <span className="field-error">{errors.guardian_mobile}</span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="guard-email" className="form-label">
                      Email Address <span className="required">*</span>
                    </label>
                    <input
                      id="guard-email"
                      name="email"
                      type="email"
                      className={`form-control ${errors.guardian_email ? 'error' : ''}`}
                      value={form.guardianDetails.email}
                      onChange={handleGuardianChange}
                      placeholder="name@gmail.com"
                      maxLength={254}
                      required
                    />
                    {errors.guardian_email && (
                      <span className="field-error">{errors.guardian_email}</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="nom-bio" className="form-label">
                Introduction / Short Biography <span className="required">*</span>
              </label>
              <textarea
                id="nom-bio"
                name="biography"
                rows={4}
                className={`form-control ${errors.biography ? 'error' : ''}`}
                value={form.biography}
                onChange={handleFieldChange}
                placeholder="Describe the nominee's achievements, impact, and qualifications (minimum 20 characters)"
                minLength={20}
                maxLength={2000}
                required
              />
              <span className="form-hint">{form.biography.trim().length} / 2000 characters</span>
              {errors.biography && <span className="field-error">{errors.biography}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%' }}
            >
              {submitting ? 'Submitting Nomination...' : 'Submit Official Nomination'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

