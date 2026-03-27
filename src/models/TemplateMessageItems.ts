import asset from '@/utils/asset';
import Model from './Model';

export interface IncomingApiData {
  id: string;
  templateId: string;
  desc: string;
  template: {
    id: string;
    name: string;
    desc: string;
  };
  attachmentItems: {
    id: string;
    name: string;
    types: string;
    file: string;
  }[];
}

export interface OutgoingApiData {
  templateId: string;
  desc: string;
}

interface FormValue {
  id_template: string;
  deskripsi: string;
}

type ReturnType<S, From, To> = S extends From[] ? To[] : To;

export default class TemplateMessageItems extends Model {
  constructor(
    public id: string,
    public id_template_message: string,
    public deskripsi: string,
    public template: {
      id: string;
      nama: string;
      deskripsi: string;
    },
    public items_attach: {
      id: string;
      nama: string;
      tipe: string;
      file: string;
    }[]
  ) {
    super();
  }

  public static fromApiData<T extends IncomingApiData | IncomingApiData[]>(apiData: T): ReturnType<T, IncomingApiData, TemplateMessageItems> {
    if (Array.isArray(apiData)) return apiData.map((object) => this.fromApiData(object)) as ReturnType<T, IncomingApiData, TemplateMessageItems>;
    return new TemplateMessageItems(
      apiData.id,
      apiData.templateId,
      apiData.desc,
      {
        id: apiData.template.id,
        nama: apiData.template.name,
        deskripsi: apiData.template.desc
      },
      apiData.attachmentItems.map((item) => ({
        id: item.id,
        nama: item.name,
        tipe: item.types,
        file: asset(item.file)
      }))
    ) as ReturnType<T, IncomingApiData, TemplateMessageItems>;
  }

  public static toApiData<T extends FormValue | FormValue[]>(subTemplates: T): ReturnType<T, FormValue, OutgoingApiData> {
    if (Array.isArray(subTemplates)) return subTemplates.map((object) => this.toApiData(object)) as ReturnType<T, FormValue, OutgoingApiData>;
    const apiData: OutgoingApiData = {
      templateId: subTemplates.id_template,
      desc: subTemplates.deskripsi
    };

    return apiData as ReturnType<T, FormValue, OutgoingApiData>;
  }
}
