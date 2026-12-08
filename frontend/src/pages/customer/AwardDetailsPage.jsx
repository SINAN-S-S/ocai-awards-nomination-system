import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchAwardById } from '../../services/awardService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

export default function AwardDetailsPage() {
  const { id } = useParams();
  const [award, setAward] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAward() {
      try {
        const res = await fetchAwardById(id);
        if (active) setAward(res.data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAward();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader label="Loading award details..." />;

  if (error || !award) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="alert alert-error">{error || 'Award category not found.'}</div>
          <Link to="/awards" className="btn btn-outline">
            Back to Awards
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container">
        <div style={{ marginBottom: '1rem' }}>
          <Link to="/awards" style={{ color: 'var(--navy-700)', fontWeight: 600, fontSize: '0.9rem' }}>
            &larr; Back to Award Categories
          </Link>
        </div>

        <div className="card form-card" style={{ maxWidth: '820px' }}>
          <div className="card-header">
            <StatusBadge status={award.isActive} />
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Updated {formatDate(award.updatedAt)}
            </span>
          </div>

          <h1 className="page-title serif-heading" style={{ marginBottom: '0.85rem' }}>
            {award.title}
          </h1>

          <div style={{ marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', color: 'var(--navy-900)', marginBottom: '0.4rem' }}>
              Category Overview
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              {award.description}
            </p>
          </div>

          <div
            style={{
              background: 'var(--bg-muted)',
              padding: '1rem 1.15rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1.5rem',
            }}
          >
            <h2 style={{ fontSize: '1rem', color: 'var(--navy-900)', margin: '0 0 0.4rem' }}>
              Eligibility Criteria
            </h2>
            <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.6 }}>
              {award.eligibilityCriteria}
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {award.isActive ? (
              <Link to={`/nominate?awardId=${award._id}`} className="btn btn-gold">
                Nominate for This Award
              </Link>
            ) : (
              <div className="alert alert-warning" style={{ margin: 0, width: '100%' }}>
                This category is currently inactive and not accepting new nominations.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

