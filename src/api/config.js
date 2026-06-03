export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL || "").trim(),
  useBackend: import.meta.env.VITE_USE_BACKEND === "true",
};

export const isBackendEnabled = API_CONFIG.useBackend && Boolean(API_CONFIG.baseUrl);

export const buildApiUrl = (path) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_CONFIG.baseUrl}${normalizedPath}`;
};
