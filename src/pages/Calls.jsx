import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../api';

const PAGE_SIZE = 50;

const STATUS_CLASS = {
  ended:     'badge-green',
  answered:  'badge-blue',
  ringing:   'badge-yellow',
  initiated: 'badge-yellow',
  missed:    'badge-red',
  failed:    'badge-red',
  voicemail: 'badge-gray',
};

function fmtDuration(secs) {
  if (!secs) return '—';
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function fmtDataKb(kb) {
  if (!kb) return '—';
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
}

export default function Calls() {
  const [calls,   setCalls]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [status,  setStatus]  = useState('');
  const [page,    setPage]    = useState(0);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const load = useCallback(async (st, p) => {
    setLoading(true); setError('');
    try {
      const { calls: rows, total: t } = await api.calls({ status: st, limit: PAGE_SIZE, offset: p * PAGE_SIZE });
      setCalls(rows); setTotal(t);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(status, page); }, [status, page, load]);

  function handleFilter(e) {
    setStatus(e.target.value);
    setPage(0);
  }

  const pages = Math.ceil(total / PAGE_SIZE);

  return (
    <>
      <h2 className="page-title">Call Logs</h2>
      <div className="card">
        <div className="card-header">
          <h3>All Calls <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>({total})</span></h3>
          <select className="filter-select" value={status} onChange={handleFilter}>
            <option value="">All statuses</option>
            <option value="ended">Ended</option>
            <option value="answered">Answered</option>
            <option value="ringing">Ringing</option>
            <option value="missed">Missed</option>
            <option value="failed">Failed</option>
            <option value="voicemail">Voicemail</option>
          </select>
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
                  <th>Caller</th>
                  <th>Receiver</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Duration</th>
                  <th>Data Used</th>
                  <th>Started</th>
                  <th>Ended</th>
                </tr>
              </thead>
              <tbody>
                {calls.length === 0 ? (
                  <tr className="empty-row"><td colSpan={8}>No calls found</td></tr>
                ) : calls.map(c => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{c.caller_name || '—'}</div>
                      {c.caller_phone && <div style={{ fontSize: 12, color: 'var(--gray-400)', fontFamily: 'monospace' }}>{c.caller_phone}</div>}
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{c.receiver_name || '—'}</div>
                      {c.receiver_phone && <div style={{ fontSize: 12, color: 'var(--gray-400)', fontFamily: 'monospace' }}>{c.receiver_phone}</div>}
                    </td>
                    <td>
                      <span className={`badge ${c.call_type === 'app_to_app' ? 'badge-blue' : 'badge-yellow'}`}>
                        {c.call_type === 'app_to_app' ? 'App→App' : 'PSTN'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${STATUS_CLASS[c.status] || 'badge-gray'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td>{fmtDuration(c.duration_seconds)}</td>
                    <td>{fmtDataKb(c.data_used_kb)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{new Date(c.started_at).toLocaleString()}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{c.ended_at ? new Date(c.ended_at).toLocaleString() : '—'}</td>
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
