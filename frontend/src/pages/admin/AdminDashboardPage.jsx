import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminDashboard } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const res = await fetchAdminDashboard();
        if (active) setData(res.data);
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader label="Loading admin statistics..." />;

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const stats = data?.stats || {
    totalUsers: 0,
    totalNominations: 0,
    pendingNominations: 0,
    acceptedNominations: 0,
    rejectedNominations: 0,
    totalAwards: 0,
    activeAwards: 0,
  };
  const recentNominations = data?.recentNominations || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title serif-heading">Admin Dashboard</h1>
          <p className="page-subtitle">
            Real-time overview of OCAI Awards 2026 users, nominations, and categories.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/admin/nominations" className="btn btn-primary btn-sm">
            Review Nominations
          </Link>
          <Link to="/admin/awards/new" className="btn btn-gold btn-sm">
            + Create Award
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Registered Users</div>
          <div className="stat-value">{stats.totalUsers}</div>
        </div>
        <div className="stat-card gold">
          <div className="stat-label">Total Nominations</div>
          <div className="stat-value">{stats.totalNominations}</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-label">Pending Nominations</div>
          <div className="stat-value">{stats.pendingNominations}</div>
        </div>
        <div className="stat-card success">
          <div className="stat-label">Accepted Nominations</div>
          <div className="stat-value">{stats.acceptedNominations}</div>
        </div>
        <div className="stat-card danger">
          <div className="stat-label">Rejected Nominations</div>
          <div className="stat-value">{stats.rejectedNominations}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Award Categories</div>
          <div className="stat-value">
            {stats.activeAwards} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ {stats.totalAwards}</span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--navy-900)' }}>
            Recent Nomination Activity
          </h2>
          <Link to="/admin/nominations" className="btn btn-outline btn-sm">
            View All Nominations
          </Link>
        </div>

        {recentNominations.length === 0 ? (
          <EmptyState
            title="No nominations submitted yet"
            description="Submitted nominations will appear here for jury review."
          />
        ) : (
          <div className="table-wrapper" style={{ boxShadow: 'none', border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nomination ID</th>
                  <th>Nominee</th>
                  <th>Award Category</th>
                  <th>Submitted By</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentNominations.map((nom) => (
                  <tr key={nom._id}>
                    <td>
                      <strong>{nom.nominationId}</strong>
                    </td>
                    <td>{nom.nomineeName}</td>
                    <td>{nom.awardId?.title || '—'}</td>
                    <td>{nom.userId?.name || '—'}</td>
                    <td>{formatDate(nom.submittedAt)}</td>
                    <td>
                      <StatusBadge status={nom.status} />
                    </td>
                    <td>
                      <Link
                        to={`/admin/nominations/${nom._id}`}
                        className="btn btn-outline btn-sm"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

