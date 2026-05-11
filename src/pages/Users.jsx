import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../api';

const PAGE_SIZE = 20;

export default function Users() {
  const [users,   setUsers]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [search,  setSearch]  = useState('');
  const [page,    setPage]    = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const load = useCallback(async (q, p) => {
    setLoading(true); setError('');
    try {
      const { users: rows, total: t } = await api.users({ search: q, limit: PAGE_SIZE, offset: p * PAGE_SIZE });
      setUsers(rows); setTotal(t);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(search, page); }, [search, page, load]);

  function handleSearch(e) {
    setSearch(e.target.value);
    setPage(0);
  }

  async function handleGrantAdmin(id) {
    if (!window.confirm('Grant admin access to this user?')) return;
    try {
      await api.grantAdmin(id);
      load(search, page);
    } catch (err) {
      alert(err.message);
    }
  }

  const pages = Math.ceil(total / PAGE_SIZE);

  return (
    <>
      <h2 className="page-title">Users</h2>
      <div className="card">
        <div className="card-header">
          <h3>All Users <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>({total})</span></h3>
          <input
            className="search-input"
            placeholder="Search name or phone…"
            value={search}
            onChange={handleSearch}
          />
        </div>
        <div className="table-wrap">
          {loading ? (
            <div className="loading">Loading…</div>
          ) : error ? (
            <div className="loading" style={{ color: 'var(--red)' }}>{error}</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone Number</th>
                  <th>Virtual Number</th>
                  <th>Status</th>
                  <th>Calls</th>
                  <th>Admin</th>
                  <th>Joined</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr className="empty-row"><td colSpan={8}>No users found</td></tr>
                ) : users.map(u => (
                  <tr key={u.id}>
                    <td><strong>{u.full_name}</strong></td>
                    <td style={{ fontFamily: 'monospace' }}>{u.phone_number}</td>
                    <td style={{ fontFamily: 'monospace' }}>{u.virtual_number || <span style={{ color: 'var(--gray-400)' }}>Not assigned</span>}</td>
                    <td>
                      <span className={`online-dot ${u.is_online ? 'dot-green' : 'dot-gray'}`} />
                      {u.is_online ? 'Online' : 'Offline'}
                    </td>
                    <td>{u.call_count}</td>
                    <td>
                      {u.is_admin
                        ? <span className="badge badge-blue">Admin</span>
                        : <span style={{ color: 'var(--gray-400)' }}>—</span>}
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      {!u.is_admin && (
                        <button
                          style={{ color: 'var(--blue)', fontSize: 12, textDecoration: 'underline' }}
                          onClick={() => handleGrantAdmin(u.id)}
                        >
                          Grant admin
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {pages > 1 && (
          <div className="pagination">
            <span>Page {page + 1} of {pages}</span>
            <button className="btn-page" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <button className="btn-page" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </>
  );
}
