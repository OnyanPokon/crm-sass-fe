import api from '@/utils/api';

export default class KnowledgesService {
  /**
   * @param {{ page?: number; perPage?: number; search?: string }} filters
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: any[];
   *  pagination?: { total: number; per_page: number; current_page: number; last_page: number };
   * }>}
   */
  static async getAll(filters = {}) {
    const params = Object.fromEntries(Object.entries(filters).filter((entry) => entry[1] !== null && entry[1] !== undefined && entry[1] !== ''));
    return await api.get('/knowledge', { params });
  }

  /**
   * @param {{ title: string; prompt: string }} data
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }>}
   */
  static async store(data) {
    return await api.post('/knowledge', { body: data });
  }

  /**
   * @param {string} id
   * @param {{ title: string; prompt: string }} data
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }>}
   */
  static async update(id, data) {
    return await api.patch(`/knowledge/${id}`, { body: data });
  }

  /**
   * @param {string} id
   * @param {File[]} files
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }>}
   */
  static async addFiles(id, files = []) {
    return await api.post(`/knowledge/${id}/files`, { file: { files } });
  }

  /**
   * @param {string} id
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: any[];
   * }>}
   */
  static async getFiles(id) {
    return await api.get(`/knowledge/${id}/files`);
  }

  /**
   * @param {string|number} fileId
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   * }>}
   */
  static async deleteFile(fileId) {
    return await api.delete(`/knowledge/s/files/${fileId}`);
  }
}
