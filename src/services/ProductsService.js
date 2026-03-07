import api from '@/utils/api';

export default class ProductsService {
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
    return await api.get('/product', { params });
  }

  /**
   * @param {{ name: string; price: number|string; link?: string; desc?: string }} data
   */
  static async store(data) {
    return await api.post('/product', { body: data });
  }

  /**
   * @param {string} id
   * @param {{ name: string; price: number|string; link?: string; desc?: string }} data
   */
  static async update(id, data) {
    return await api.patch(`/product/${id}`, { body: data });
  }

  /**
   * @param {string} id
   * @param {File[]} files
   */
  static async addImages(id, files = []) {
    return await api.post(`/product/${id}/images`, { file: { files } });
  }

  /**
   * @param {string} id
   */
  static async getImages(id) {
    return await api.get(`/product/${id}/images`);
  }

  /**
   * @param {string|number} productId
   * @param {string|number} imageId
   */
  static async deleteImage(productId, imageId) {
    return await api.delete(`/product/${productId}/images/${imageId}`);
  }
}
