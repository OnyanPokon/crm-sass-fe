import Model from './Model';

export interface IncomingApiData {
  id: string;
  name: string;
  flowId: string;
  flowNodeId: string;
  flowNodeTypeId: string;
  options: Record<string, unknown>;
  position: {
    x: number;
    y: number;
  };
}

export interface OutgoingApiData {
  name: string;
  flowId: string;
  flowNodeId: string;
  flowNodeTypeId: string;
  options: Record<string, unknown>;
  position: {
    x: number;
    y: number;
  };
}

interface FormValue {
  nama: string;
  id_flow: string;
  id_flow_node: string;
  id_flow_node_type: string;
  opsi: Record<string, unknown>;
  posisi: {
    x: number;
    y: number;
  };
}

type ReturnType<S, From, To> = S extends From[] ? To[] : To;

export default class FlowNodes extends Model {
  constructor(
    public id: string,
    public nama: string,
    public id_flow: string,
    public id_flow_node: string,
    public id_flow_node_type: string,
    public opsi: Record<string, unknown>,
    public posisi: {
      x: number;
      y: number;
    }
  ) {
    super();
  }

  public static fromApiData<T extends IncomingApiData | IncomingApiData[]>(apiData: T): ReturnType<T, IncomingApiData, FlowNodes> {
    if (Array.isArray(apiData)) return apiData.map((object) => this.fromApiData(object)) as ReturnType<T, IncomingApiData, FlowNodes>;
    return new FlowNodes(apiData.id, apiData.name, apiData.flowId, apiData.flowNodeId, apiData.flowNodeTypeId, apiData.options, {
      x: apiData.position.x,
      y: apiData.position.y
    }) as ReturnType<T, IncomingApiData, FlowNodes>;
  }

  public static toApiData<T extends FormValue | FormValue[]>(flowNodes: T): ReturnType<T, FormValue, OutgoingApiData> {
    if (Array.isArray(flowNodes)) return flowNodes.map((object) => this.toApiData(object)) as ReturnType<T, FormValue, OutgoingApiData>;
    const apiData: OutgoingApiData = {
      name: flowNodes.nama,
      flowId: flowNodes.id_flow,
      flowNodeId: flowNodes.id_flow_node,
      flowNodeTypeId: flowNodes.id_flow_node_type,
      options: flowNodes.opsi,
      position: flowNodes.posisi
    };

    return apiData as ReturnType<T, FormValue, OutgoingApiData>;
  }
}
