import { FlowNodeTypes } from '@/models';
import api from '@/utils/api';

export default class FlowNodeTypesService {
  /**
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: FlowNodeTypes[];
   * }>}
   * */
  static async getAll(token) {
    const response = await api.get('/flow-node-type', { token });
    if (!response.data) return response;
    return { ...response, data: FlowNodeTypes.fromApiData(response.data) };
  }

  /**
   * @param {FlowNodeTypes} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async store(data, token) {
    return await api.post('/flow-node-type', { body: FlowNodeTypes.toApiData(data), token });
  }

  /**
   * @param {number} id
   * @param {FlowNodeTypes} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }>}
   */
  static async update(id, data, token) {
    return await api.patch(`/flow-node-type/edit/${id}`, { body: FlowNodeTypes.toApiData(data), token });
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
    return await api.delete(`/flow-node-type/delete/${id}`, { token });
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
    return await api.delete(`/flow-node-type/multi-delete/?id=${ids.join(',')}`, { token });
  }
}
