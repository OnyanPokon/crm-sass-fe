import { PAGINATION_ALL } from '@/constants';

const baseUrl = import.meta.env.VITE_BASE_URL;
export const BASE_URL = `${baseUrl}/v1`;

const controllers = {};
const oauthBaseUrl = import.meta.env.VITE_OAUTH_BASE_URL;

/**
 * @param {string} endpoint
 * @param {'GET' | 'POST' | 'PATCH' | 'DELETE'} method
 * @param {object} body
 * @param {string} token
 * @param {object} file
 * @param {AbortController} abortController
 * @returns {Promise<{
 *  code: number;
 *  status: boolean;
 *  message: string;
 *  data: any;
 * }>}
 */
async function customFetch(endpoint, method, body, token, file, abortController, headers = {}) {
  const formData = new FormData();
  for (const key in body) {
    if (file && key in file) continue;
    formData.append(key, body[key]);
  }

  for (const key in file) {
    const value = file[key];
    if (!value) continue;
    if (Array.isArray(value)) {
      value.forEach((f) => {
        if (!f) return;
        formData.append(key, f, f.name);
      });
    } else {
      formData.append(key, value, value.name);
    }
  }

  const options = {
    method,
    headers: {
      Authorization: token ? `Bearer ${token}` : ''
    }
  };

  for (const key in headers) {
    if (!headers[key]) continue;
    options.headers[key] = headers[key];
  }

  if (file) {
    options.body = formData;
  } else if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  if (abortController) options.signal = abortController.signal;
  else if (controllers[endpoint]) options.signal = controllers[endpoint].signal;

  const response = await fetch(BASE_URL + endpoint, options);

  return await response.json();
}

async function customFetchOAuth(endpoint, method, body, token, file, abortController, headers = {}) {
  const formData = new FormData();
  for (const key in body) {
    if (file && key in file) continue;
    formData.append(key, body[key]);
  }

  for (const key in file) {
    const value = file[key];
    if (!value) continue;
    if (Array.isArray(value)) {
      value.forEach((f) => {
        if (!f) return;
        formData.append(key, f, f.name);
      });
    } else {
      formData.append(key, value, value.name);
    }
  }

  const options = {
    method,
    headers: {
      Authorization: token ? `Bearer ${token}` : ''
    }
  };

  for (const key in headers) {
    if (!headers[key]) continue;
    options.headers[key] = headers[key];
  }

  if (file) {
    options.body = formData;
  } else if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  if (abortController) options.signal = abortController.signal;
  else if (controllers[endpoint]) options.signal = controllers[endpoint].signal;

  const response = await fetch(oauthBaseUrl + endpoint, options);

  return await response.json();
}

/**
 * @param {'GET' | 'POST' | 'PATCH' | 'DELETE'} method
 * @returns {(endpoint: string, options?: {
 *  body?: object;
 *  token?: string;
 *  file?: object;
 *  page?: number;
 *  perPage?: number;
 *  params?: Record<string, string | number>;
 *  abortController?: AbortController;
 * }) => ReturnType<typeof customFetch>}
 */
function createCustomFetch(method) {
  return (endpoint, { body, token, file, page, perPage = 10, params, abortController, headers } = {}) => {
    const cleanEndpoint = endpoint.split('?')[0];
    if (!abortController) {
      if (controllers[cleanEndpoint]) controllers[cleanEndpoint].abort();
      controllers[cleanEndpoint] = new AbortController();
    }

    const searchParams = {};
    if (params) for (const key in params) searchParams[key] = params[key];

    if (page) {
      searchParams.page = page;
      if (perPage === PAGINATION_ALL) searchParams.per_page = 'all';
      else searchParams.per_page = perPage;
    }

    const searchParamsString = Object.entries(searchParams)
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    const hasSearchParams = endpoint.includes('?');
    let concatenatedEndpoint = endpoint;
    if (searchParamsString !== '') {
      if (hasSearchParams) concatenatedEndpoint += '&';
      else concatenatedEndpoint += '?';
      concatenatedEndpoint += searchParamsString;
    }
    return customFetch(concatenatedEndpoint, method, body, token, file, abortController, headers);
  };
}

function createOAuthFetch(method) {
  return (endpoint, { body, token, file, page, perPage = 10, params, abortController, headers } = {}) => {
    const cleanEndpoint = endpoint.split('?')[0];
    if (!abortController) {
      if (controllers[cleanEndpoint]) controllers[cleanEndpoint].abort();
      controllers[cleanEndpoint] = new AbortController();
    }

    const searchParams = {};
    if (params) for (const key in params) searchParams[key] = params[key];

    if (page) {
      searchParams.page = page;
      if (perPage === PAGINATION_ALL) searchParams.per_page = 'all';
      else searchParams.per_page = perPage;
    }

    const searchParamsString = Object.entries(searchParams)
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    const hasSearchParams = endpoint.includes('?');
    let concatenatedEndpoint = endpoint;
    if (searchParamsString !== '') {
      if (hasSearchParams) concatenatedEndpoint += '&';
      else concatenatedEndpoint += '?';
      concatenatedEndpoint += searchParamsString;
    }
    return customFetchOAuth(concatenatedEndpoint, method, body, token, file, abortController, headers);
  };
}

async function customFetchFile(endpoint, token, options = {}) {
  const response = await fetch(BASE_URL + endpoint, {
    headers: {
      Authorization: token ? `Bearer ${token}` : ''
    },
    signal: options.signal
  });

  const blob = await response.blob();
  const base64 = await blobToBase64(blob);
  return { isSuccess: response.ok, data: base64 };
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export default {
  get: createCustomFetch('GET'),
  post: createCustomFetch('POST'),
  patch: createCustomFetch('PATCH'),
  put: createCustomFetch('PUT'),
  delete: createCustomFetch('DELETE'),
  getFile: customFetchFile,
  oauth: {
    get: createOAuthFetch('GET'),
    post: createOAuthFetch('POST'),
    patch: createOAuthFetch('PATCH'),
    put: createOAuthFetch('PUT'),
    delete: createOAuthFetch('DELETE')
  }
};
