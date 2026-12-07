import axios, { AxiosError } from 'axios';

const TOKEN_KEY = 'nanya.token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({ baseURL: '/api', timeout: 30000 });

api.interceptors.request.use((config) => {
  const t = tokenStore.get();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

/** Appelé quand le serveur exige un changement de mot de passe avant tout autre accès. */
let onPasswordChangeRequired: (() => void) | null = null;
export const setPasswordChangeRequiredHandler = (fn: () => void) => {
  onPasswordChangeRequired = fn;
};

api.interceptors.response.use(
  (r) => r,
  (error: AxiosError) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      tokenStore.clear();
      onUnauthorized?.();
    }
    if (error.response?.status === 403 && (error.response.data as { code?: string })?.code === 'PASSWORD_CHANGE_REQUIRED') {
      onPasswordChangeRequired?.();
    }
    return Promise.reject(error);
  },
);

interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string>;
}

/** Message d'erreur lisible pour l'utilisateur. */
export function errorMessage(e: unknown): string {
  const err = e as AxiosError<ApiErrorBody>;
  if (!err?.response) return 'Serveur injoignable. Vérifiez que l\'application est bien démarrée.';
  const body = err.response.data;
  if (body?.errors && Object.keys(body.errors).length) {
    return Object.values(body.errors).join(' • ');
  }
  return body?.message ?? `Erreur ${err.response.status}`;
}
