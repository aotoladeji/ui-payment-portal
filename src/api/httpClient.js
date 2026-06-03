import { buildApiUrl, isBackendEnabled } from "./config";

export async function apiRequest(path, options = {}) {
  if (!isBackendEnabled) {
    return { ok: false, disabled: true, status: 0, data: null };
  }

  try {
    const response = await fetch(buildApiUrl(path), {
      headers: {
        Accept: "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });

    let data = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      data = await response.json();
    }

    return {
      ok: response.ok,
      disabled: false,
      status: response.status,
      data,
    };
  } catch {
    return { ok: false, disabled: false, status: 0, data: null };
  }
}
