import Model from './Model';

export interface IncomingApiData {
  id: string;
  name: string;
  type: string;
  desc: string;
  fields: string[];
}

export interface OutgoingApiData {
  name: string;
  type: string;
  desc: string;
}

interface FormValues {
  nama: string;
  tipe: string;
  deskripsi: string;
}

type ReturnType<S, From, To> = S extends From[] ? To[] : To;

export default class FlowNodeTypes extends Model {
  constructor(
    public id: string,
    public nama: string,
    public tipe: string,
    public deskripsi: string,
    public fields: string[]
  ) {
    super();
  }

  public static fromApiData<T extends IncomingApiData | IncomingApiData[]>(apiData: T): ReturnType<T, IncomingApiData, FlowNodeTypes> {
    if (Array.isArray(apiData)) return apiData.map((object) => this.fromApiData(object)) as ReturnType<T, IncomingApiData, FlowNodeTypes>;
    return new FlowNodeTypes(apiData.id, apiData.name, apiData.type, apiData.desc, apiData.fields) as ReturnType<T, IncomingApiData, FlowNodeTypes>;
  }

  public static toApiData<T extends FormValues | FormValues[]>(flowNodeTypes: T): ReturnType<T, FormValues, OutgoingApiData> {
    if (Array.isArray(flowNodeTypes)) return flowNodeTypes.map((object) => this.toApiData(object)) as ReturnType<T, FormValues, OutgoingApiData>;
    const apiData: OutgoingApiData = {
      name: flowNodeTypes.nama,
      type: flowNodeTypes.tipe,
      desc: flowNodeTypes.tipe
    };

    return apiData as ReturnType<T, FormValues, OutgoingApiData>;
  }
}
