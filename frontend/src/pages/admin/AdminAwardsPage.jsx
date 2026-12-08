import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminAwards, updateAdminAward } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AdminAwardsPage() {
  const { notifySuccess, notifyError } = useToast();

  const [awards, setAwards] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const loadAwards = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter !== 'all') params.isActive = statusFilter;

      const res = await fetchAdminAwards(params);
      setAwards(res.data || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, statusFilter]);

  useEffect(() => {
    loadAwards();
  }, [loadAwards]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function handleConfirmToggle() {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      const nextStatus = !toggleTarget.isActive;
      await updateAdminAward(toggleTarget._id, { isActive: nextStatus });
      notifySuccess(
        `Award "${toggleTarget.title}" ${nextStatus ? 'activated' : 'deactivated'}.`
      );
      setToggleTarget(null);
      await loadAwards();
    } catch (err) {
      notifyError(getErrorMessage(err));
    } finally {
      setToggling(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title serif-heading">Award Management</h1>
          <p className="page-subtitle">
            Create, edit, activate, or deactivate OCAI Awards 2026 categories.
          </p>
        </div>
        <Link to="/admin/awards/new" className="btn btn-gold">
          + Create Award Category
        </Link>
      </div>

      <form className="filters-bar" onSubmit={handleSearchSubmit}>
        <label htmlFor="admin-awards-search" className="sr-only">
          Search Award Categories
        </label>
        <input
          id="admin-awards-search"
          type="search"
          className="form-control search-input"
          placeholder="Search awards by title, description, or eligibility"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          maxLength={120}
        />
        <label htmlFor="admin-awards-status" className="sr-only">
          Filter awards by status
        </label>
        <select
          id="admin-awards-status"
          className="form-control filter-select"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
        >
          <option value="all">All Statuses</option>
          <option value="true">Active Only</option>
          <option value="false">Inactive Only</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {(searchTerm || statusFilter !== 'all') && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearchInput('');
              setSearchTerm('');
              setStatusFilter('all');
              setPage(1);
            }}
          >
            Reset
          </button>
        )}
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading award categories..." />
      ) : awards.length === 0 ? (
        <EmptyState
          title="No award categories found"
          description="Create a new award category or adjust your search criteria."
          action={
            <Link to="/admin/awards/new" className="btn btn-primary btn-sm">
              + Create Award
            </Link>
          }
        />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Award Title</th>
                  <th>Eligibility Criteria</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {awards.map((award) => (
                  <tr key={award._id}>
                    <td>
                      <strong>{award.title}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', maxWidth: '300px' }}>
                        {award.description.slice(0, 90)}
                        {award.description.length > 90 ? '...' : ''}
                      </div>
                    </td>
                    <td style={{ maxWidth: '280px', fontSize: '0.86rem' }}>
                      {award.eligibilityCriteria.slice(0, 95)}
                      {award.eligibilityCriteria.length > 95 ? '...' : ''}
                    </td>
                    <td>
                      <StatusBadge status={award.isActive} />
                    </td>
                    <td>{formatDate(award.createdAt)}</td>
                    <td>{formatDate(award.updatedAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link
                          to={`/admin/awards/${award._id}/edit`}
                          className="btn btn-outline btn-sm"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            award.isActive ? 'btn-danger' : 'btn-success'
                          }`}
                          onClick={() => setToggleTarget(award)}
                        >
                          {award.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(toggleTarget)}
        title={`${toggleTarget?.isActive ? 'Deactivate' : 'Activate'} Award Category`}
        message={
          toggleTarget?.isActive
            ? `Deactivating "${toggleTarget?.title}" will hide it from new customer nominations while preserving existing records.`
            : `Activating "${toggleTarget?.title}" will allow customers to submit new nominations for this category.`
        }
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        confirmVariant={toggleTarget?.isActive ? 'danger' : 'success'}
        isProcessing={toggling}
        onConfirm={handleConfirmToggle}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
}

