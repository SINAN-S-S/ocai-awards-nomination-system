import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchAdminUserNominations } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { formatAgeGroup, formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [nominations, setNominations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUserDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminUserNominations(id, { page, limit: 10 });
      setUser(res.data?.user || null);
      setNominations(res.data?.nominations || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, page]);

  useEffect(() => {
    loadUserDetails();
  }, [loadUserDetails]);

  if (loading) return <Loader label="Loading user details..." />;

  if (error || !user) {
    return (
      <div>
        <div className="alert alert-error">{error || 'User not found.'}</div>
        <Link to="/admin/users" className="btn btn-outline">
          Back to Users
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <Link
          to="/admin/users"
          style={{ color: 'var(--navy-700)', fontWeight: 600, fontSize: '0.9rem' }}
        >
          &larr; Back to User Management
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h1 className="page-title serif-heading" style={{ marginBottom: '1rem' }}>
          {user.name}
        </h1>
        <div className="detail-list">
          <div>
            <div className="detail-item-label">Email Address</div>
            <div className="detail-item-value">{user.email}</div>
          </div>
          <div>
            <div className="detail-item-label">Mobile Number</div>
            <div className="detail-item-value">{user.mobile}</div>
          </div>
          <div>
            <div className="detail-item-label">Account Role</div>
            <div className="detail-item-value" style={{ textTransform: 'capitalize' }}>
              {user.role}
            </div>
          </div>
          <div>
            <div className="detail-item-label">Registration Date</div>
            <div className="detail-item-value">{formatDate(user.createdAt)}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--navy-900)' }}>
            Associated Nominations
          </h2>
        </div>

        {nominations.length === 0 ? (
          <EmptyState
            title="No nominations submitted"
            description="This user has not submitted any nominations yet."
          />
        ) : (
          <>
            <div className="table-wrapper" style={{ boxShadow: 'none', border: 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nomination ID</th>
                    <th>Award Category</th>
                    <th>Nominee</th>
                    <th>Age Group</th>
                    <th>Submitted On</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {nominations.map((nom) => (
                    <tr key={nom._id}>
                      <td>
                        <strong>{nom.nominationId}</strong>
                      </td>
                      <td>{nom.awardId?.title || '—'}</td>
                      <td>{nom.nomineeName}</td>
                      <td>{formatAgeGroup(nom.ageGroup)}</td>
                      <td>{formatDate(nom.submittedAt)}</td>
                      <td>
                        <StatusBadge status={nom.status} />
                      </td>
                      <td>
                        <Link
                          to={`/admin/nominations/${nom._id}`}
                          className="btn btn-outline btn-sm"
                        >
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}

