import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchAwards } from '../../services/awardService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadFeaturedAwards() {
      try {
        const res = await fetchAwards({ isActive: 'true', page: 1, limit: 6 });
        if (active) {
          setAwards(res.data || []);
        }
      } catch {
        if (active) {
          setError('Unable to load award categories right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFeaturedAwards();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="hero-banner">
        <div className="container">
          <div className="hero-badge">OCAI AWARDS 2026 &bull; NOMINATIONS OPEN</div>
          <h1 className="hero-title">
            Celebrating Excellence, Innovation, and Community Impact in 2026
          </h1>
          <p className="hero-subtitle">
            Submit official nominations for changemakers, innovators, creators, and STEM leaders.
            Track every nomination in real time from submission through jury review.
          </p>
          <div className="hero-actions">
            <Link
              to={isAuthenticated ? (isAdmin ? '/admin/dashboard' : '/nominate') : '/register'}
              className="btn btn-gold"
            >
              {isAuthenticated ? (isAdmin ? 'Open Admin Console' : 'Submit a Nomination') : 'Create Account & Nominate'}
            </Link>
            <Link to="/awards" className="btn btn-outline-light">
              Explore Award Categories
            </Link>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card gold">
              <div className="stat-label">Nomination Allowance</div>
              <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                Up to 2 Categories
              </div>
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Each registered user can nominate in up to two distinct award categories.
              </p>
            </div>
            <div className="stat-card">
              <div className="stat-label">Youth Inclusivity</div>
              <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                Ages 8–17 &amp; 18+
              </div>
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Dedicated parent or legal guardian verification for young nominees aged 8–17.
              </p>
            </div>
            <div className="stat-card success">
              <div className="stat-label">Verified Tracking</div>
              <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                Unique Reference ID
              </div>
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Every submission receives an official OCAI-2026-XXXXX tracking ID and status updates.
              </p>
            </div>
          </div>

          <div className="page-header" style={{ marginTop: '2rem' }}>
            <div>
              <h2 className="page-title serif-heading">Active Award Categories</h2>
              <p className="page-subtitle">
                Browse categories currently open for 2026 nominations.
              </p>
            </div>
            <Link to="/awards" className="btn btn-outline">
              View All Categories
            </Link>
          </div>

          {loading ? (
            <Loader label="Loading active award categories..." />
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : awards.length === 0 ? (
            <div className="empty-state">
              <p>No active award categories are available at the moment.</p>
            </div>
          ) : (
            <div className="cards-grid">
              {awards.map((award) => (
                <article key={award._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="card-header" style={{ marginBottom: '0.6rem' }}>
                    <StatusBadge status={award.isActive} />
                  </div>
                  <h3 style={{ margin: '0 0 0.5rem', color: 'var(--navy-900)', fontSize: '1.12rem' }}>
                    {award.title}
                  </h3>
                  <p style={{ margin: '0 0 0.85rem', color: 'var(--text-secondary)', fontSize: '0.92rem', flex: 1 }}>
                    {award.description}
                  </p>
                  <div style={{ display: 'flex', gap: '0.6rem', marginTop: 'auto' }}>
                    <Link to={`/awards/${award._id}`} className="btn btn-outline btn-sm">
                      Details
                    </Link>
                    <Link to={`/nominate?awardId=${award._id}`} className="btn btn-primary btn-sm">
                      Nominate Now
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

