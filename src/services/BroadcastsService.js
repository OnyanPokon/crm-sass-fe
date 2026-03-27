import { Broadcasts } from '@/models';
import api from '@/utils/api';

export default class BroadcastsService {
  /**
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: Messages[];
   * }>}
   * */
  static async getAll(token) {
    const response = await api.get('/broadcast', { token });
    if (!response.data) return response;
    return { ...response, data: Broadcasts.fromApiData(response.data) };
  }

  /**
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: Messages[];
   * }>}
   * */
  static async getAllMessageInActiveConversation(id, chatId) {
    const response = await api.get(`/message/${id}/chats/${chatId}/messages`);
    if (!response.data) return response;
    return { ...response, data: response.data };
  }

  /**
   * @param {Messages} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async getAllChatOverview({ data, id }) {
    return await api.post(`/message/${id}/chats/overview`, { body: data });
  }

  /**
   * @param {string} id
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: {
   *    totalTargets: number;
   *    processed: number;
   *    success: number;
   *    failed: number;
   *    pending: number;
   *    done: boolean;
   *    recipients: Array<{
   *      recipientId: string;
   *      number: string;
   *      processed: number;
   *      success: number;
   *      failed: number;
   *      pending: number;
   *      done: boolean;
   *      lastAt: string;
   *    }>;
   *  };
   * }>}
   */
  static async getBroadcastStatus(id) {
    return await api.get(`/message/${id}/broadcast/status`);
  }

  /**
   * @param {Messages} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async sendText(data, id) {
    return await api.post(`/message/${id}/text`, { body: data });
  }

  /**
   * @param {Messages} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async seenText(data, id) {
    return await api.post(`/message/${id}/seen`, { body: data });
  }

  /**
   * @param {Messages} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async sendImage(data, id, file) {
    return await api.post(`/message/${id}/image`, { body: data, file: { file: file } });
  }

  /**
   * @param {Messages} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async sendFile(data, id, file) {
    return await api.post(`/message/${id}/file`, { body: data, file: { file: file } });
  }

  /**
   * @param {Messages} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async store(data, token) {
    return await api.post('/broadcast', { body: Broadcasts.toApiData(data), token });
  }

  /**
   * @param {number} id
   * @param {Messages} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }>}
   */
  static async update(id, data, token) {
    return await api.patch(`/message/edit/${id}`, { body: data, token });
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
  static async delete(id, token) {
    return await api.delete(`/broadcast/${id}`, { token });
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
    return await api.delete(`/message/multi-delete/?id=${ids.join(',')}`, { token });
  }

  /**
   * @param {string} id
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: any;
   * }>}
   */
  static async getDetail(id) {
    return await api.get(`/broadcast/${id}`);
  }
}
