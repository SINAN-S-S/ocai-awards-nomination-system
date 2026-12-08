import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createAdminAward, updateAdminAward } from '../../services/adminService';
import { fetchAwardById } from '../../services/awardService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import Loader from '../../components/Loader';

export default function AdminAwardFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { notifySuccess, notifyError } = useToast();

  const [form, setForm] = useState({
    title: '',
    description: '',
    eligibilityCriteria: '',
    isActive: true,
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing) return;

    let active = true;
    async function loadAward() {
      try {
        const res = await fetchAwardById(id);
        if (active && res.data) {
          setForm({
            title: res.data.title || '',
            description: res.data.description || '',
            eligibilityCriteria: res.data.eligibilityCriteria || '',
            isActive: Boolean(res.data.isActive),
          });
        }
      } catch (err) {
        if (active) setApiError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAward();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  function validate() {
    const nextErrors = {};
    if (form.title.trim().length < 3) {
      nextErrors.title = 'Award title must be at least 3 characters.';
    }
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (form.eligibilityCriteria.trim().length < 5) {
      nextErrors.eligibilityCriteria = 'Eligibility criteria must be at least 5 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      eligibilityCriteria: form.eligibilityCriteria.trim(),
      isActive: form.isActive,
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateAdminAward(id, payload);
        notifySuccess('Award category updated successfully.');
      } else {
        await createAdminAward(payload);
        notifySuccess('Award category created successfully.');
      }
      navigate('/admin/awards');
    } catch (err) {
      const msg = getErrorMessage(err);
      setApiError(msg);
      notifyError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Loader label="Loading award category..." />;

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <Link
          to="/admin/awards"
          style={{ color: 'var(--navy-700)', fontWeight: 600, fontSize: '0.9rem' }}
        >
          &larr; Back to Award Management
        </Link>
      </div>

      <div className="card form-card" style={{ margin: 0 }}>
        <h1 className="page-title serif-heading" style={{ marginBottom: '0.35rem' }}>
          {isEditing ? 'Edit Award Category' : 'Create Award Category'}
        </h1>
        <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
          {isEditing
            ? 'Update category details, eligibility rules, or active availability.'
            : 'Add a new official OCAI Awards 2026 recognition category.'}
        </p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="award-title" className="form-label">
              Award Title <span className="required">*</span>
            </label>
            <input
              id="award-title"
              name="title"
              type="text"
              className={`form-control ${errors.title ? 'error' : ''}`}
              value={form.title}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, title: e.target.value }));
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="Enter award title"
              minLength={3}
              maxLength={150}
              required
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="award-desc" className="form-label">
              Description <span className="required">*</span>
            </label>
            <textarea
              id="award-desc"
              name="description"
              rows={4}
              className={`form-control ${errors.description ? 'error' : ''}`}
              value={form.description}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, description: e.target.value }));
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
              }}
              placeholder="Describe what this award recognizes and its key impact areas"
              minLength={10}
              maxLength={2000}
              required
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="award-eligibility" className="form-label">
              Eligibility Criteria <span className="required">*</span>
            </label>
            <textarea
              id="award-eligibility"
              name="eligibilityCriteria"
              rows={3}
              className={`form-control ${errors.eligibilityCriteria ? 'error' : ''}`}
              value={form.eligibilityCriteria}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, eligibilityCriteria: e.target.value }));
                if (errors.eligibilityCriteria) {
                  setErrors((prev) => ({ ...prev, eligibilityCriteria: '' }));
                }
              }}
              placeholder="Specify who is eligible to be nominated in this category"
              minLength={5}
              maxLength={2000}
              required
            />
            {errors.eligibilityCriteria && (
              <span className="field-error">{errors.eligibilityCriteria}</span>
            )}
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
              />
              <span style={{ fontWeight: 600 }}>
                Active (Available for new customer nominations)
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Award Category'}
            </button>
            <Link to="/admin/awards" className="btn btn-outline">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

