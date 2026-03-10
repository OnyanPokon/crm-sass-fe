const baseUrl = import.meta.env.VITE_ORIGIN_URL;
export const ORIGIN_URL = baseUrl;

export default function asset(url) {
  return ORIGIN_URL + '/' + url;
}
