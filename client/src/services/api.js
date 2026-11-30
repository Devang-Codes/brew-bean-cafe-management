// Thin fetch wrapper. Customer and admin sessions use separate tokens so they never mix.
export const TOKEN_KEYS = { customer: 'bb_customer_token', admin: 'bb_admin_token' };

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

export const getToken = (realm) => {
  try { return localStorage.getItem(TOKEN_KEYS[realm]); } catch { return null; }
};
export const setToken = (realm, token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEYS[realm], token);
    else localStorage.removeItem(TOKEN_KEYS[realm]);
  } catch { /* storage unavailable */ }
};

async function request(method, path, body, realm) {
  const headers = { 'Content-Type': 'application/json' };
  const token = realm ? getToken(realm) : null;
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that it is running and try again.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) {
    if (res.status === 401 && realm && token) window.dispatchEvent(new CustomEvent('bb:unauthorized', { detail: realm }));
    throw new ApiError(res.status, (data && data.error) || 'Something went wrong. Please try again.', data && data.fields);
  }
  return data;
}

export const api = {
  get: (path, realm) => request('GET', path, undefined, realm),
  post: (path, body, realm) => request('POST', path, body ?? {}, realm),
  put: (path, body, realm) => request('PUT', path, body, realm),
  patch: (path, body, realm) => request('PATCH', path, body, realm),
  del: (path, realm) => request('DELETE', path, undefined, realm)
};
