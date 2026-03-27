const baseUrl = import.meta.env.VITE_FILE_BASE_URL;
export const FILE_BASE_URL = baseUrl;

export default function asset(url) {
  return FILE_BASE_URL + '/' + url;
}
