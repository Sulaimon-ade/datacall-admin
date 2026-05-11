const BASE = (import.meta.env.VITE_API_URL || '') + '/api';

function getToken() {
  return localStorage.getItem('dc_admin_token');
}

async function request(path, opts = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export const api = {
  login:     (phone_number)  => request('/auth/login',      { method: 'POST', body: JSON.stringify({ phone_number }) }),
  verifyOtp: (phone_number, otp) => request('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ phone_number, otp }) }),
  me:        ()              => request('/auth/me'),

  stats:     ()              => request('/admin/stats'),
  users:     (params = {})   => request(`/admin/users?${new URLSearchParams(params)}`),
  calls:     (params = {})   => request(`/admin/calls?${new URLSearchParams(params)}`),
  grantAdmin:(id)            => request(`/admin/users/${id}/grant-admin`, { method: 'POST' }),
};
