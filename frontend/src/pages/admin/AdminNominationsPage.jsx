import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminAwards, fetchAdminNominations } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { formatAgeGroup, formatDate } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AdminNominationsPage() {
  const [nominations, setNominations] = useState([]);
  const [awards, setAwards] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [awardFilter, setAwardFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAwardOptions() {
      try {
        const res = await fetchAdminAwards({ page: 1, limit: 100 });
        setAwards(res.data || []);
      } catch {
        // Non-blocking for main table
      }
    }
    loadAwardOptions();
  }, []);

  const loadNominations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;
      if (awardFilter) params.awardId = awardFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await fetchAdminNominations(params);
      setNominations(res.data || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, statusFilter, awardFilter, startDate, endDate]);

  useEffect(() => {
    loadNominations();
  }, [loadNominations]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  function handleReset() {
    setSearchInput('');
    setSearchTerm('');
    setStatusFilter('');
    setAwardFilter('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title serif-heading">Nomination Management</h1>
          <p className="page-subtitle">
            Search, filter, inspect, and review all OCAI Awards 2026 nominations.
          </p>
        </div>
      </div>

      <form className="filters-bar" onSubmit={handleSearchSubmit}>
        <label htmlFor="admin-noms-search" className="sr-only">
          Search Nominations
        </label>
        <input
          id="admin-noms-search"
          type="search"
          className="form-control search-input"
          placeholder="Search by name, email or nomination ID"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          maxLength={120}
        />
        <label htmlFor="admin-noms-award" className="sr-only">
          Filter by award category
        </label>
        <select
          id="admin-noms-award"
          className="form-control filter-select"
          value={awardFilter}
          onChange={(e) => {
            setPage(1);
            setAwardFilter(e.target.value);
          }}
        >
          <option value="">All Award Categories</option>
          {awards.map((award) => (
            <option key={award._id} value={award._id}>
              {award.title}
            </option>
          ))}
        </select>
        <label htmlFor="admin-noms-status" className="sr-only">
          Filter by nomination status
        </label>
        <select
          id="admin-noms-status"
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
        <label htmlFor="admin-noms-start-date" className="sr-only">
          From submission date
        </label>
        <input
          id="admin-noms-start-date"
          type="date"
          className="form-control filter-date"
          value={startDate}
          max={endDate || undefined}
          onChange={(e) => {
            setPage(1);
            setStartDate(e.target.value);
          }}
          title="From submission date"
        />
        <label htmlFor="admin-noms-end-date" className="sr-only">
          To submission date
        </label>
        <input
          id="admin-noms-end-date"
          type="date"
          className="form-control filter-date"
          value={endDate}
          min={startDate || undefined}
          onChange={(e) => {
            setPage(1);
            setEndDate(e.target.value);
          }}
          title="To submission date"
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {(searchTerm || statusFilter || awardFilter || startDate || endDate) && (
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            Reset
          </button>
        )}
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading nominations..." />
      ) : nominations.length === 0 ? (
        <EmptyState
          title="No nominations match your criteria"
          description="Try clearing or adjusting your search filters."
        />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nomination ID</th>
                  <th>Nominee Name</th>
                  <th>Award Category</th>
                  <th>Age Group</th>
                  <th>Contact</th>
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
                    <td>{nom.nomineeName}</td>
                    <td>{nom.awardId?.title || '—'}</td>
                    <td>{formatAgeGroup(nom.ageGroup)}</td>
                    <td>
                      <div>{nom.email}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {nom.mobile}
                      </div>
                    </td>
                    <td>{formatDate(nom.submittedAt)}</td>
                    <td>
                      <StatusBadge status={nom.status} />
                    </td>
                    <td>
                      <Link
                        to={`/admin/nominations/${nom._id}`}
                        className="btn btn-primary btn-sm"
                      >
                        Details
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
  );
}

