import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../App';

export default function Login() {
  const { setUser } = useAuth();
  const navigate    = useNavigate();

  const [step,  setStep]  = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp,   setOtp]   = useState('');
  const [busy,  setBusy]  = useState(false);
  const [error, setError] = useState('');

  async function handlePhone(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await api.login(phone);
      setStep('otp');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleOtp(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const { token, user } = await api.verifyOtp(phone, otp);
      if (!user.is_admin) {
        setError('This account does not have admin access.');
        return;
      }
      localStorage.setItem('dc_admin_token', token);
      setUser(user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-logo">
          <h2>DataCall Nigeria</h2>
          <p>Admin Dashboard</p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handlePhone}>
            <div className="field">
              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="+2348012345678"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                required
                autoFocus
              />
            </div>
            <button className="btn-primary" disabled={busy}>
              {busy ? 'Sending OTP…' : 'Send OTP'}
            </button>
            {error && <p className="error-msg">{error}</p>}
            <p className="hint">
              An OTP will be sent to your registered phone.<br />
              Only admin accounts can access this dashboard.
            </p>
          </form>
        ) : (
          <form onSubmit={handleOtp}>
            <div className="field">
              <label>OTP Code</label>
              <input
                type="text"
                placeholder="123456"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                required
                autoFocus
                maxLength={6}
              />
            </div>
            <button className="btn-primary" disabled={busy}>
              {busy ? 'Verifying…' : 'Verify & Sign In'}
            </button>
            {error && <p className="error-msg">{error}</p>}
            <p className="hint">
              OTP sent to {phone}.{' '}
              <button type="button" style={{ color: 'var(--blue)', textDecoration: 'underline' }}
                onClick={() => { setStep('phone'); setError(''); }}>
                Change number
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
