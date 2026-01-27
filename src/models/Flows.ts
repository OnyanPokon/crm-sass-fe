import Model from './Model';

export interface IncomingApiData {
  id: string;
  name: string;
  desc: string;
  isActive: boolean;
  startDateTime: string;
  endDateTime: string;
  phoneIds: string[];
}
export interface OutgoingApiData {
  name: string;
  desc: string;
  isActive: boolean;
  startDateTime: string;
  endDateTime: string;
  phoneIds: string[];
}

interface FormValue {
  nama: string;
  deskripsi: string;
  is_active: boolean;
  waktu_mulai: string;
  waktu_selesai: string;
  id_phone: string[];
}

type ReturnType<S, From, To> = S extends From[] ? To[] : To;

export default class Flows extends Model {
  constructor(
    public id: string,
    public nama: string,
    public deskripsi: string,
    public is_active: boolean,
    public waktu_mulai: string,
    public waktu_selesai: string,
    public id_phone: string[]
  ) {
    super();
  }

  public static fromApiData<T extends IncomingApiData | IncomingApiData[]>(apiData: T): ReturnType<T, IncomingApiData, Flows> {
    if (Array.isArray(apiData)) return apiData.map((object) => this.fromApiData(object)) as ReturnType<T, IncomingApiData, Flows>;
    return new Flows(apiData.id, apiData.name, apiData.desc, apiData.isActive, apiData.startDateTime, apiData.endDateTime, apiData.phoneIds) as ReturnType<T, IncomingApiData, Flows>;
  }

  public static toApiData<T extends FormValue | FormValue[]>(flows: T): ReturnType<T, FormValue, OutgoingApiData> {
    if (Array.isArray(flows)) return flows.map((object) => this.toApiData(object)) as ReturnType<T, FormValue, OutgoingApiData>;
    const apiData: OutgoingApiData = {
      name: flows.nama,
      desc: flows.deskripsi,
      isActive: flows.is_active,
      startDateTime: flows.waktu_mulai,
      endDateTime: flows.waktu_selesai,
      phoneIds: flows.id_phone
    };

    return apiData as ReturnType<T, FormValue, OutgoingApiData>;
  }
}
