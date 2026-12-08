import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAwards } from '../../services/awardService';
import { getErrorMessage } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AwardsListPage() {
  const [awards, setAwards] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('true');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAwards = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 6 };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter !== 'all') params.isActive = statusFilter;

      const res = await fetchAwards(params);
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

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title serif-heading">2026 Award Categories</h1>
            <p className="page-subtitle">
              Review eligibility criteria and select an active category to submit your nomination.
            </p>
          </div>
          <Link to="/nominate" className="btn btn-gold">
            Nominate Now
          </Link>
        </div>

        <form className="filters-bar" onSubmit={handleSearchSubmit}>
          <label htmlFor="awards-search" className="sr-only">
            Search Awards
          </label>
          <input
            id="awards-search"
            type="search"
            className="form-control search-input"
            placeholder="Search awards by title, description, or eligibility"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            maxLength={120}
          />
          <label htmlFor="awards-status-filter" className="sr-only">
            Filter awards by status
          </label>
          <select
            id="awards-status-filter"
            className="form-control filter-select"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
          >
            <option value="true">Active Categories</option>
            <option value="all">All Categories</option>
            <option value="false">Inactive Categories</option>
          </select>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
          {(searchTerm || statusFilter !== 'true') && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearchInput('');
                setSearchTerm('');
                setStatusFilter('true');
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
            title="No matching award categories"
            description="Try adjusting your search keywords or status filter."
          />
        ) : (
          <>
            <div className="cards-grid">
              {awards.map((award) => (
                <article
                  key={award._id}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column' }}
                >
                  <div className="card-header" style={{ marginBottom: '0.6rem' }}>
                    <StatusBadge status={award.isActive} />
                  </div>
                  <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.15rem', color: 'var(--navy-900)' }}>
                    {award.title}
                  </h2>
                  <p style={{ margin: '0 0 0.75rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    {award.description}
                  </p>
                  <div
                    style={{
                      background: 'var(--bg-muted)',
                      padding: '0.7rem 0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.84rem',
                      marginBottom: '1rem',
                      flex: 1,
                    }}
                  >
                    <strong>Eligibility:</strong> {award.eligibilityCriteria}
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', marginTop: 'auto' }}>
                    <Link to={`/awards/${award._id}`} className="btn btn-outline btn-sm">
                      View Details
                    </Link>
                    {award.isActive ? (
                      <Link to={`/nominate?awardId=${award._id}`} className="btn btn-primary btn-sm">
                        Nominate Now
                      </Link>
                    ) : (
                      <span className="btn btn-outline btn-sm" style={{ opacity: 0.6, cursor: 'default' }}>
                        Closed
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </div>
    </section>
  );
}

