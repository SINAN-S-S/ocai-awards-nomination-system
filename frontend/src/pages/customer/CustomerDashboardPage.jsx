import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerDashboard } from '../../services/nominationService';
import { fetchAwards } from '../../services/awardService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const [dashRes, awardsRes] = await Promise.all([
          fetchCustomerDashboard(),
          fetchAwards({ isActive: 'true', page: 1, limit: 4 }),
        ]);
        if (active) {
          setSummary(dashRes.data);
          setAwards(awardsRes.data || []);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader label="Loading your dashboard..." />;

  if (error) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="alert alert-error">{error}</div>
        </div>
      </section>
    );
  }

  const stats = summary?.stats || {
    totalNominations: 0,
    pendingNominations: 0,
    acceptedNominations: 0,
    rejectedNominations: 0,
    categoriesUsed: 0,
    maxCategories: 2,
    remainingCategories: 2,
  };
  const recentNominations = summary?.recentNominations || [];

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title serif-heading">Welcome, {user?.name}</h1>
            <p className="page-subtitle">
              Track your OCAI Awards 2026 nominations and explore open award categories.
            </p>
          </div>
          <Link to="/nominate" className="btn btn-gold">
            Nominate Now
          </Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Nominations</div>
            <div className="stat-value">{stats.totalNominations}</div>
          </div>
          <div className="stat-card warning">
            <div className="stat-label">Pending Review</div>
            <div className="stat-value">{stats.pendingNominations}</div>
          </div>
          <div className="stat-card success">
            <div className="stat-label">Accepted</div>
            <div className="stat-value">{stats.acceptedNominations}</div>
          </div>
          <div className="stat-card danger">
            <div className="stat-label">Rejected</div>
            <div className="stat-value">{stats.rejectedNominations}</div>
          </div>
        </div>

        <div className="two-col-grid" style={{ marginBottom: '1.5rem' }}>
          <div className="card">
            <div className="card-header">
              <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--navy-900)' }}>
                Customer Profile
              </h2>
              <Link to="/profile" className="btn btn-outline btn-sm">
                View Profile
              </Link>
            </div>
            <div className="detail-list">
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
                <div className="detail-item-label">Category Quota</div>
                <div className="detail-item-value">
                  <strong>{stats.categoriesUsed}</strong> of {stats.maxCategories} categories used
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--navy-900)' }}>
                Quick Access Awards
              </h2>
              <Link to="/awards" className="btn btn-outline btn-sm">
                Browse All
              </Link>
            </div>
            {awards.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                No active award categories available right now.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {awards.map((award) => (
                  <div
                    key={award._id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      paddingBottom: '0.6rem',
                      borderBottom: '1px solid var(--border-color)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{award.title}</div>
                    </div>
                    <Link to={`/nominate?awardId=${award._id}`} className="btn btn-primary btn-sm">
                      Nominate
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--navy-900)' }}>
              Recent Nominations
            </h2>
            <Link to="/my-nominations" className="btn btn-outline btn-sm">
              View All Nominations
            </Link>
          </div>

          {recentNominations.length === 0 ? (
            <EmptyState
              title="No nominations submitted yet"
              description="Explore the active 2026 award categories and submit your first nomination."
              action={
                <Link to="/nominate" className="btn btn-primary btn-sm">
                  Submit First Nomination
                </Link>
              }
            />
          ) : (
            <div className="table-wrapper" style={{ boxShadow: 'none', border: 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nomination ID</th>
                    <th>Award Category</th>
                    <th>Nominee</th>
                    <th>Submitted On</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentNominations.map((nom) => (
                    <tr key={nom._id}>
                      <td>
                        <strong>{nom.nominationId}</strong>
                      </td>
                      <td>{nom.awardId?.title || '—'}</td>
                      <td>{nom.nomineeName}</td>
                      <td>{formatDate(nom.submittedAt)}</td>
                      <td>
                        <StatusBadge status={nom.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

