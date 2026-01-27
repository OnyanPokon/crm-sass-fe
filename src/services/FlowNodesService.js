/* eslint-disable no-unused-vars */
import { FlowNodes } from '@/models';
import api from '@/utils/api';

export default class FlowNodesService {
  /**
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: FlowNodes[];
   * }>}
   * */
  static async getAllByFlowId({ id, ...filters }) {
    const params = Object.fromEntries(Object.entries(filters).filter(([_, value]) => value !== null && value !== undefined && value !== ''));
    const response = await api.get(`/flow/${id}/nodes`, { params });
    if (!response.data) return response;
    return { ...response, data: FlowNodes.fromApiData(response.data) };
  }

  /**
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  data?: FlowNodes[];
   * }>}
   * */
  static async getAll(token) {
    const response = await api.get('/flow-node', { token });
    if (!response.data) return response;
    return { ...response, data: FlowNodes.fromApiData(response.data) };
  }

  /**
   * @param {FlowNodes} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }}
   */
  static async store(data) {
    return await api.post('/flow-node', { body: FlowNodes.toApiData(data) });
  }

  /**
   * @param {number} id
   * @param {FlowNodes} data
   * @param {string} token
   * @returns {Promise<{
   *  code: HTTPStatusCode;
   *  status: boolean;
   *  message: string;
   *  errors?: { [key: string]: string[] };
   * }>}
   */
  static async update(id, data, token) {
    return await api.patch(`/flow-node/${id}`, { body: FlowNodes.toApiData(data), token });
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
    return await api.delete(`/flow-node/${id}`, { token });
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
    return await api.delete(`/flow-node/multi-delete/?id=${ids.join(',')}`, { token });
  }
}
