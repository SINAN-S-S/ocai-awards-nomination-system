import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyNominations } from '../../services/nominationService';
import { getErrorMessage } from '../../services/api';
import { formatAgeGroup, formatDate, formatNominationType } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function MyNominationsPage() {
  const [nominations, setNominations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedNomination, setSelectedNomination] = useState(null);

  const loadNominations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 8 };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;

      const res = await fetchMyNominations(params);
      setNominations(res.data || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, statusFilter]);

  useEffect(() => {
    loadNominations();
  }, [loadNominations]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title serif-heading">My Nominations</h1>
            <p className="page-subtitle">
              Track your submitted OCAI Awards 2026 nominations and review remarks.
            </p>
          </div>
          <Link to="/nominate" className="btn btn-gold">
            Submit Nomination
          </Link>
        </div>

        <form className="filters-bar" onSubmit={handleSearchSubmit}>
          <label htmlFor="my-noms-search" className="sr-only">
            Search My Nominations
          </label>
          <input
            id="my-noms-search"
            type="search"
            className="form-control search-input"
            placeholder="Search by name, email or nomination ID"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            maxLength={120}
          />
          <label htmlFor="my-noms-status" className="sr-only">
            Filter by nomination status
          </label>
          <select
            id="my-noms-status"
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
          </select>
          <button type="submit" className="btn btn-primary">
            Filter
          </button>
          {(searchTerm || statusFilter) && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearchInput('');
                setSearchTerm('');
                setStatusFilter('');
                setPage(1);
              }}
            >
              Reset
            </button>
          )}
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <Loader label="Loading your nominations..." />
        ) : nominations.length === 0 ? (
          <EmptyState
            title="No nominations found"
            description="You have not submitted any nominations matching the selected filters."
            action={
              <Link to="/nominate" className="btn btn-primary btn-sm">
                Submit a Nomination
              </Link>
            }
          />
        ) : (
          <>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nomination ID</th>
                    <th>Award Category</th>
                    <th>Nominee</th>
                    <th>Age Group</th>
                    <th>Submission Date</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {nominations.map((nom) => (
                    <tr key={nom._id}>
                      <td>
                        <strong>{nom.nominationId}</strong>
                      </td>
                      <td>{nom.awardId?.title || '—'}</td>
                      <td>
                        <div>{nom.nomineeName}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {nom.email}
                        </div>
                      </td>
                      <td>{formatAgeGroup(nom.ageGroup)}</td>
                      <td>{formatDate(nom.submittedAt)}</td>
                      <td>
                        <StatusBadge status={nom.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedNomination(nom)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}

        {selectedNomination && (
          <div className="modal-backdrop" role="dialog" aria-modal="true">
            <div className="modal-card" style={{ maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div className="card-header">
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Nomination Reference
                  </div>
                  <h2 style={{ margin: 0, color: 'var(--navy-900)', fontSize: '1.25rem' }}>
                    {selectedNomination.nominationId}
                  </h2>
                </div>
                <StatusBadge status={selectedNomination.status} />
              </div>

              <div className="detail-list" style={{ marginBottom: '1rem' }}>
                <div>
                  <div className="detail-item-label">Award Category</div>
                  <div className="detail-item-value">
                    {selectedNomination.awardId?.title || '—'}
                  </div>
                </div>
                <div>
                  <div className="detail-item-label">Nomination Type</div>
                  <div className="detail-item-value">
                    {formatNominationType(selectedNomination.nominationType)}
                  </div>
                </div>
                <div>
                  <div className="detail-item-label">Nominee Name</div>
                  <div className="detail-item-value">{selectedNomination.nomineeName}</div>
                </div>
                <div>
                  <div className="detail-item-label">Age Group</div>
                  <div className="detail-item-value">
                    {formatAgeGroup(selectedNomination.ageGroup)}
                  </div>
                </div>
                <div>
                  <div className="detail-item-label">Email</div>
                  <div className="detail-item-value">{selectedNomination.email}</div>
                </div>
                <div>
                  <div className="detail-item-label">Mobile</div>
                  <div className="detail-item-value">{selectedNomination.mobile}</div>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div className="detail-item-label">Social Media Profile</div>
                  <div className="detail-item-value">
                    <a
                      href={selectedNomination.socialMediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--info-text)', textDecoration: 'underline' }}
                    >
                      {selectedNomination.socialMediaUrl}
                    </a>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <div className="detail-item-label">Introduction / Short Biography</div>
                <p style={{ margin: '0.3rem 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  {selectedNomination.biography}
                </p>
              </div>

              {selectedNomination.ageGroup === '8-17' && selectedNomination.guardianDetails && (
                <div className="guardian-panel" style={{ marginBottom: '1rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--navy-900)' }}>
                    Parent / Legal Guardian Details
                  </div>
                  <div className="detail-list">
                    <div>
                      <div className="detail-item-label">Name</div>
                      <div className="detail-item-value">
                        {selectedNomination.guardianDetails.name}
                      </div>
                    </div>
                    <div>
                      <div className="detail-item-label">Relationship</div>
                      <div className="detail-item-value">
                        {selectedNomination.guardianDetails.relationship}
                      </div>
                    </div>
                    <div>
                      <div className="detail-item-label">Mobile</div>
                      <div className="detail-item-value">
                        {selectedNomination.guardianDetails.mobile}
                      </div>
                    </div>
                    <div>
                      <div className="detail-item-label">Email</div>
                      <div className="detail-item-value">
                        {selectedNomination.guardianDetails.email}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedNomination.adminRemarks && (
                <div
                  style={{
                    background: 'var(--bg-muted)',
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: '1rem',
                  }}
                >
                  <div className="detail-item-label">Admin Review Remarks</div>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>
                    {selectedNomination.adminRemarks}
                  </p>
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSelectedNomination(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

