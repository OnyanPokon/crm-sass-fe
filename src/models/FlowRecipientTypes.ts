import Model from './Model';

export interface IncomingApiData {
  id: string;
  name: string;
  slug: string;
  desc: string;
  flowId: string;
  flow: {
    id: string;
    name: string;
  };
}

export interface OutgoingApiData {
  name: string;
  slug: string;
  desc: string;
  flowId: string;
}

interface FormValue {
  nama: string;
  slug: string;
  deskripsi: string;
  id_flow: string;
}

type ReturnType<S, From, To> = S extends From[] ? To[] : To;

export default class FlowRecipientTypes extends Model {
  constructor(
    public id: string,
    public nama: string,
    public slug: string,
    public deskripsi: string,
    public id_flow: string,
    public flow: {
      id: string;
      nama: string;
    }
  ) {
    super();
  }

  public static fromApiData<T extends IncomingApiData | IncomingApiData[]>(apiData: T): ReturnType<T, IncomingApiData, FlowRecipientTypes> {
    if (Array.isArray(apiData)) return apiData.map((object) => this.fromApiData(object)) as ReturnType<T, IncomingApiData, FlowRecipientTypes>;
    return new FlowRecipientTypes(apiData.id, apiData.name, apiData.slug, apiData.desc, apiData.flowId, {
      id: apiData.flow.id,
      nama: apiData.flow.name
    }) as ReturnType<T, IncomingApiData, FlowRecipientTypes>;
  }

  public static toApiData<T extends FormValue | FormValue[]>(flowRecipientTypes: T): ReturnType<T, FormValue, OutgoingApiData> {
    if (Array.isArray(flowRecipientTypes)) return flowRecipientTypes.map((object) => this.toApiData(object)) as ReturnType<T, FormValue, OutgoingApiData>;
    const apiData: OutgoingApiData = {
      name: flowRecipientTypes.nama,
      slug: flowRecipientTypes.slug,
      desc: flowRecipientTypes.deskripsi,
      flowId: flowRecipientTypes.id_flow
    };

    return apiData as ReturnType<T, FormValue, OutgoingApiData>;
  }
}
