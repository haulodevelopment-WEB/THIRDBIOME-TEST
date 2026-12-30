// Keep the transport independent of React and of individual endpoint envelopes.
export class ApiError extends Error {
  constructor(message, status = 0, body = null, headers = new Headers()) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
    this.errors = body?.errors ?? {};
    this.reason = body?.reason ?? body?.code;
    this.retryAfter = headers.get('Retry-After');
  }
}

export function createClient(origin, { send = fetch, cookies = () => document.cookie, development = false, timeout = 20000 } = {}) {
  const url = new URL(origin);
  const sameOriginDev = typeof window !== 'undefined' && url.origin === window.location.origin;
  const local = development && url.protocol === 'http:' && (url.hostname === '127.0.0.1' || sameOriginDev);
  if ((!local && url.protocol !== 'https:') || origin !== url.origin) {
    throw new TypeError('Set VITE_API_ORIGIN to a bare HTTPS origin or the local development origin.');
  }

  let initializing;
  let expired = false;

  function token() {
    const entry = cookies().split(/;\s*/).find(value => value.startsWith('XSRF-TOKEN='));
    try {
      return entry && decodeURIComponent(entry.slice('XSRF-TOKEN='.length));
    } catch {
      return undefined;
    }
  }

  async function exchange(path, options, binary = false) {
    const controller = new AbortController();
    const cancel = () => controller.abort(options.signal.reason);
    if (options.signal?.aborted) throw options.signal.reason;
    options.signal?.addEventListener('abort', cancel, { once: true });
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      // Keep the deadline active while the response body is being downloaded.
      return await transfer(path, { ...options, signal: controller.signal }, binary);
    } catch (error) {
      if (options.signal?.aborted) throw options.signal.reason;
      if (controller.signal.aborted) {
        throw new ApiError('Request timed out. Check the current state before retrying.');
      }
      throw error;
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', cancel);
    }
  }

  async function transfer(path, options, binary) {
    let response;
    try {
      response = await send(url.origin + path, {
        ...options, credentials: 'include', redirect: 'error', cache: 'no-store',
      });
    } catch (error) {
      if (options.signal?.aborted) throw error;
      throw new ApiError('Connection failed. Check the current state before retrying.');
    }
    if (options.signal.aborted) throw options.signal.reason;
    const { status, headers } = response;
    if (status === 419) expired = true;
    let body = null;
    if (status !== 204) {
      const json = /[/+]json\b/i.test(headers.get('Content-Type') || '');
      try {
        if (json) body = await response.json();
        else if (response.ok && binary && !headers.get('Content-Type')?.includes('text/html')) {
          body = await response.blob();
        } else if (response.ok) throw new Error();
      } catch (error) {
        if (options.signal?.aborted) throw error;
        throw new ApiError('Invalid API response.', status, null, headers);
      }
    }
    if (!response.ok) {
      throw new ApiError(body?.message || 'Request failed.', status, body, headers);
    }
    return { status, body, headers };
  }

  function csrf() {
    initializing ??= exchange('/sanctum/csrf-cookie', { headers: { Accept: 'application/json' } })
      .then(result => {
        if (!token()) throw new ApiError('CSRF cookie unavailable. Check browser cookie settings.');
        expired = false;
        return result;
      })
      .finally(() => { initializing = undefined; });
    return initializing;
  }

  async function request(path, { method = 'GET', data, signal, orderToken, binary = false } = {}) {
    const target = new URL('/api/v1/' + path, url);
    if (!/^[a-zA-Z0-9]/.test(path) || !target.pathname.startsWith('/api/v1/') ||
        /[\\#]|(^|\/)\.{1,2}(\/|$)|%2e|%2f|%5c/i.test(path.split('?')[0]) ||
        !['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      throw new TypeError('Invalid API path or method.');
    }
    const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
    if (orderToken) {
      if (!target.pathname.startsWith('/api/v1/orders/')) throw new TypeError('Expected an order path.');
      headers['X-Order-Access-Token'] = orderToken;
    }
    if (method !== 'GET') {
      if (initializing || expired || !token()) await csrf();
      const value = token();
      if (!value) throw new ApiError('Missing CSRF cookie.');
      headers['X-XSRF-TOKEN'] = value;
    }
    let body;
    if (data !== undefined) {
      if (method === 'GET') throw new TypeError('Use query parameters for GET.');
      if (data instanceof FormData) {
        body = data;
      } else {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(data);
      }
    }
    return exchange(target.pathname + target.search, { method, headers, body, signal }, binary);
  }

  return { csrf, request, origin: url.origin };
}

// Lazy configuration keeps the existing site independent until each page is integrated.
let customer;
export function customerApi() {
  const development = import.meta.env.DEV;
  const isLanDev =
    development &&
    typeof window !== 'undefined' &&
    window.location.hostname !== '127.0.0.1' &&
    window.location.hostname !== 'localhost';
  const envOrigin = import.meta.env.VITE_API_ORIGIN;
  const origin =
    isLanDev && (!envOrigin || envOrigin.startsWith('http://127.0.0.1') || envOrigin.startsWith('http://localhost'))
      ? window.location.origin
      : (envOrigin || (development ? 'http://127.0.0.1:8000' : ''));
  customer ??= createClient(origin, { development });
  return customer;
}
