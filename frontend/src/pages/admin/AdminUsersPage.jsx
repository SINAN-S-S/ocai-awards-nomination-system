import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminUsers } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import Pagination from '../../components/Pagination';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (searchTerm) params.search = searchTerm;

      const res = await fetchAdminUsers(params);
      setUsers(res.data || []);
      setPagination(res.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setPage(1);
    setSearchTerm(searchInput.trim());
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title serif-heading">User Management</h1>
          <p className="page-subtitle">
            View registered customers, contact information, and associated nomination counts.
          </p>
        </div>
      </div>

      <form className="filters-bar" onSubmit={handleSearchSubmit}>
        <label htmlFor="admin-users-search" className="sr-only">
          Search Registered Users
        </label>
        <input
          id="admin-users-search"
          type="search"
          className="form-control search-input"
          placeholder="Search users by name, email, or mobile number"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          maxLength={120}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {searchTerm && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setSearchInput('');
              setSearchTerm('');
              setPage(1);
            }}
          >
            Reset
          </button>
        )}
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading registered users..." />
      ) : users.length === 0 ? (
        <EmptyState
          title="No registered users found"
          description="No customer accounts match your current search."
        />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email Address</th>
                  <th>Mobile Number</th>
                  <th>Registered On</th>
                  <th>Nominations</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((usr) => (
                  <tr key={usr._id}>
                    <td>
                      <strong>{usr.name}</strong>
                    </td>
                    <td>{usr.email}</td>
                    <td>{usr.mobile}</td>
                    <td>{formatDate(usr.createdAt)}</td>
                    <td>
                      <span className="badge badge-gold">{usr.nominationCount}</span>
                    </td>
                    <td>
                      <Link
                        to={`/admin/users/${usr._id}`}
                        className="btn btn-outline btn-sm"
                      >
                        View Details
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

