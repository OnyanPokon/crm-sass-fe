/* eslint-disable no-unused-vars */
import { FlowRecipientTypes } from '@/models';
import api from '@/utils/api';

export default class FlowRecipientTypesService {
  /**
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: FlowRecipientTypes[];
   * }>}
   * */
  static async getAll({ ...filters }) {
    const params = Object.fromEntries(Object.entries(filters).filter(([_, value]) => value !== null && value !== undefined && value !== ''));
    const response = await api.get('/flow-node-recipent-type', { params });
    if (!response.data) return response;
    return { ...response, data: FlowRecipientTypes.fromApiData(response.data) };
  }

  /**
   * @param {FlowRecipientTypes} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async store(data, token) {
    return await api.post('/flow-node-recipent-type', { body: FlowRecipientTypes.toApiData(data), token });
  }

  /**
   * @param {number} id
   * @param {FlowRecipientTypes} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }>}
   */
  static async update(id, data, token) {
    return await api.patch(`/flow-node-recipent-type/${id}`, { body: FlowRecipientTypes.toApiData(data), token });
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
    return await api.delete(`/flow-node-recipent-type/delete/${id}`, { token });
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
    return await api.delete(`/flow-node-recipent-type/multi-delete/?id=${ids.join(',')}`, { token });
  }
}
