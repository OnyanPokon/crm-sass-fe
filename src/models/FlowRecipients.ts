import Model from './Model';

export interface IncomingApiData {
  id: string;
  name: string;
  number: string;
  flowNodeRecipentType: string;
}

export interface OutgoingApiData {
  name: string;
  number: string;
  flowNodeRecipentTypeId: string;
}

interface FormValue {
  nama: string;
  nomor: string;
  id_flow_recipient_type: string;
}

type ReturnType<S, From, To> = S extends From[] ? To[] : To;

export default class FlowRecipients extends Model {
  constructor(
    public id: string,
    public nama: string,
    public nomor: string,
    public id_flow_recipient_type: string
  ) {
    super();
  }

  public static fromApiData<T extends IncomingApiData | IncomingApiData[]>(apiData: T): ReturnType<T, IncomingApiData, FlowRecipients> {
    if (Array.isArray(apiData)) return apiData.map((object) => this.fromApiData(object)) as ReturnType<T, IncomingApiData, FlowRecipients>;
    return new FlowRecipients(apiData.id, apiData.name, apiData.number, apiData.flowNodeRecipentType) as ReturnType<T, IncomingApiData, FlowRecipients>;
  }

  public static toApiData<T extends FormValue | FormValue[]>(flowRecipients: T): ReturnType<T, FormValue, OutgoingApiData> {
    if (Array.isArray(flowRecipients)) return flowRecipients.map((object) => this.toApiData(object)) as ReturnType<T, FormValue, OutgoingApiData>;
    const apiData: OutgoingApiData = {
      name: flowRecipients.nama,
      number: flowRecipients.nomor,
      flowNodeRecipentTypeId: flowRecipients.id_flow_recipient_type
    };

    return apiData as ReturnType<T, FormValue, OutgoingApiData>;
  }
}
