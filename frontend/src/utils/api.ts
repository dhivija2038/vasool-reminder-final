import axios from 'axios';

// -----------------------------------------------------------------------------
// Single, shared Axios instance used by the entire app. Every API call site
// (Login, AuthContext, Customers, Ledger, Reports, Reminders, Settings,
// DataManagement, Dashboard, etc.) imports this same instance and calls it
// with paths that already start with "/api/..." (e.g. api.get('/api/customers')).
//
// baseURL is the backend's ORIGIN ONLY (e.g. "https://vasool-reminder.onrender.com"),
// never including "/api" itself - the "/api" prefix always comes from the
// individual call sites. This is what prevents the
// ".../api/api/auth/login" duplicate-prefix bug:
//   baseURL ("https://vasool-reminder.onrender.com") + path ("/api/auth/login")
//   = "https://vasool-reminder.onrender.com/api/auth/login"  ✅
//
// Configuration:
//   - Local development: leave VITE_API_URL unset. baseURL resolves to '',
//     so requests go to relative "/api/..." paths, which Vite's dev server
//     proxies to http://localhost:5000 (see vite.config.ts).
//   - Production (frontend on Vercel, backend on Render): set
//     VITE_API_URL=https://vasool-reminder.onrender.com (NO trailing slash,
//     NO "/api" suffix) as a Vercel build-time environment variable.
//
// normalizeBaseUrl() defensively strips a trailing slash and/or an
// accidentally-included trailing "/api" from VITE_API_URL, so a
// misconfigured environment variable (e.g. set to ".../onrender.com/api")
// can never again produce a duplicated "/api/api/..." URL.
// -----------------------------------------------------------------------------
function normalizeBaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return '';

  let url = rawUrl.trim();
  // Remove any trailing slashes
  url = url.replace(/\/+$/, '');
  // Defensively remove an accidentally-included trailing "/api" segment,
  // since every call site already supplies its own "/api/..." prefix.
  url = url.replace(/\/api$/i, '');

  return url;
}

const baseURL = normalizeBaseUrl(import.meta.env.VITE_API_URL as string | undefined);

const api = axios.create({
  baseURL,
});

// Automatically inject JWT token into requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('vasool_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Optional: Handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('vasool_token');
      localStorage.removeItem('vasool_user');
      // Only redirect if not already on the login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
