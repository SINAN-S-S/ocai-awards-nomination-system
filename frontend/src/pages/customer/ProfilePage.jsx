import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerDashboard } from '../../services/nominationService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import Loader from '../../components/Loader';

export default function ProfilePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const res = await fetchCustomerDashboard();
        if (active) setStats(res.data?.stats || null);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader label="Loading profile..." />;

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header" style={{ maxWidth: '720px', margin: '0 auto 1.25rem' }}>
          <div>
            <h1 className="page-title serif-heading">Account Profile</h1>
            <p className="page-subtitle">Your registered OCAI Awards 2026 account details.</p>
          </div>
          <Link to="/dashboard" className="btn btn-outline btn-sm">
            Back to Dashboard
          </Link>
        </div>

        <div className="card form-card">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="detail-list" style={{ marginBottom: '1.5rem' }}>
            <div>
              <div className="detail-item-label">Full Name</div>
              <div className="detail-item-value">{user?.name}</div>
            </div>
            <div>
              <div className="detail-item-label">Email Address</div>
              <div className="detail-item-value">{user?.email}</div>
            </div>
            <div>
              <div className="detail-item-label">Mobile Number</div>
              <div className="detail-item-value">{user?.mobile}</div>
            </div>
            <div>
              <div className="detail-item-label">Account Role</div>
              <div className="detail-item-value" style={{ textTransform: 'capitalize' }}>
                {user?.role}
              </div>
            </div>
            <div>
              <div className="detail-item-label">Member Since</div>
              <div className="detail-item-value">{formatDate(user?.createdAt)}</div>
            </div>
            <div>
              <div className="detail-item-label">Award Categories Used</div>
              <div className="detail-item-value">
                {stats ? `${stats.categoriesUsed} of ${stats.maxCategories}` : '—'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/nominate" className="btn btn-gold">
              Submit Nomination
            </Link>
            <Link to="/my-nominations" className="btn btn-outline">
              View My Nominations
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

