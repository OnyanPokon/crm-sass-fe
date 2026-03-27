/* eslint-disable no-unused-vars */
import { TemplateMessageItems } from '@/models';
import api from '@/utils/api';

export default class TemplateMessageItemsService {
  /**
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: TemplateMessageItems[];
   * }>}
   * */
  static async getAll({ ...filters }) {
    const params = Object.fromEntries(Object.entries(filters).filter(([_, value]) => value !== null && value !== undefined && value !== ''));
    const response = await api.get('/template-message-items', { params });
    if (!response.data) return response;
    return { ...response, data: TemplateMessageItems.fromApiData(response.data) };
  }

  /**
   * @param {TemplateMessageItems} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async store(data, file, lang = '') {
    if (file) {
      return api.post('/template-message-items', {
        body: TemplateMessageItems.toApiData(data),
        file: { file: file },
        headers: { 'x-lang': lang }
      });
    }

    return api.post('/template-message-items', {
      body: TemplateMessageItems.toApiData(data),
      headers: { 'x-lang': lang }
    });
  }

  /**
   * @param  {TemplateMessageItems} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async storeText(data) {
    return await api.post('/content-template-message/text', { body: data });
  }

  /**
   * @param  TemplateMessageItems} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async storeImage(data, file) {
    return await api.post('/content-template-message/image', { body: data, file: { file: file } });
  }

  /**
   * @param  {TemplateMessageItems} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async storeFile(data, file) {
    return await api.post('/content-template-message/file', { body: data, file: { file: file } });
  }

  /**
   * @param  {TemplateMessageItems} data
   * @param  {File} [file] // optional
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async storeAttachment(id, data, file) {
    const payload = {
      body: data,
      ...(file && { file: { file } })
    };

    return await api.post(`/template-message-items/${id}/attachment`, payload);
  }

  /**
   * @param {number} id
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   * }>}
   */
  static async deleteAttachment(itemsId, attachmentItemsId) {
    return await api.delete(`/template-message-items/${itemsId}/attachment/${attachmentItemsId}`);
  }

  /**
   * @param {string} id
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   * }>}
   */
  static async deleteItem(id, lang = '') {
    return await api.delete(`/template-message-items/${id}`, { headers: { 'x-lang': lang } });
  }

  /**
   * @param {number} id
   * @param  {TemplateMessageItems} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }>}
   */
  static async update(id, data, token) {
    return await api.patch(`/content-template-message/${id}`, { body: TemplateMessageItems.toApiData(data), token });
  }

  /**
   * @param {number} id
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   * }>}
   */
  static async delete(id) {
    return await api.delete(`/content-template-message/${id}`);
  }

  /**
   * @param {number[]} ids
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   * }>}
   */
  static async deleteBatch(ids, token) {
    return await api.delete(`/content-template-message/multi-delete/?id=${ids.join(',')}`, { token });
  }
}
