import React, { useEffect, useState } from 'react';
import { api } from '../api';

function fmt(n) { return Number(n).toLocaleString(); }
function fmtNaira(n) { return '₦' + Number(n).toLocaleString(); }

const STATUS_CLASS = {
  ended:     'badge-green',
  answered:  'badge-blue',
  ringing:   'badge-yellow',
  initiated: 'badge-yellow',
  missed:    'badge-red',
  failed:    'badge-red',
  voicemail: 'badge-gray',
};

export default function Overview() {
  const [stats,  setStats]  = useState(null);
  const [calls,  setCalls]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,  setError]  = useState('');

  useEffect(() => {
    Promise.all([api.stats(), api.calls({ limit: 10 })])
      .then(([s, c]) => { setStats(s); setCalls(c.calls); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading…</div>;
  if (error)   return <div className="loading" style={{ color: 'var(--red)' }}>{error}</div>;

  const mins = stats.totalMinutes;
  const multiplier = stats.savingsMultiple;

  return (
    <>
      <h2 className="page-title">Overview</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Total Users</div>
          <div className="value">{fmt(stats.totalUsers)}</div>
          <div className="sub">Registered accounts</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Calls</div>
          <div className="value">{fmt(stats.totalCalls)}</div>
          <div className="sub">All time</div>
        </div>
        <div className="stat-card">
          <div className="label">Minutes Called</div>
          <div className="value">{fmt(mins)}</div>
          <div className="sub">Completed calls only</div>
        </div>
        <div className="stat-card">
          <div className="label">Data Used</div>
          <div className="value">{fmt(Math.round(stats.totalDataKb / 1024))} MB</div>
          <div className="sub">Estimated from call duration</div>
        </div>
      </div>

      <div className="savings-banner">
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--green)', opacity: .7, marginBottom: 4 }}>
            Airtime Saved vs DataCall
          </div>
          <div className="big">{fmtNaira(stats.savedNaira)}</div>
          <div className="desc">saved by {fmt(stats.totalUsers)} users across {fmt(mins)} minutes</div>
          <div className="breakdown">
            Airtime cost: {fmtNaira(stats.airtimeCostNaira)} — DataCall cost: {fmtNaira(Math.round(stats.dataCostNaira))}
            {multiplier ? ` — ${multiplier}× cheaper` : ''}
          </div>
        </div>
        <div style={{ fontSize: 48 }}>💰</div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Recent Calls</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Caller</th>
                <th>Receiver</th>
                <th>Type</th>
                <th>Status</th>
                <th>Duration</th>
                <th>Started</th>
              </tr>
            </thead>
            <tbody>
              {calls.length === 0 ? (
                <tr className="empty-row"><td colSpan={6}>No calls yet</td></tr>
              ) : calls.map(c => (
                <tr key={c.id}>
                  <td>{c.caller_name || c.caller_phone || '—'}</td>
                  <td>{c.receiver_name || c.receiver_phone || '—'}</td>
                  <td>
                    <span className={`badge ${c.call_type === 'app_to_app' ? 'badge-blue' : 'badge-yellow'}`}>
                      {c.call_type === 'app_to_app' ? 'App' : 'PSTN'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${STATUS_CLASS[c.status] || 'badge-gray'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td>{c.duration_seconds ? `${c.duration_seconds}s` : '—'}</td>
                  <td>{new Date(c.started_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
