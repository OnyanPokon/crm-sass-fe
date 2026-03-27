import asset from '@/utils/asset';
import Model from './Model';

export interface IncomingApiData {
  id: string;
  name: string;
  desc: string;
  templateMessageItems: {
    id: string;
    templateId: string;
    desc: string;
    attachmentItems?: {
      id: string;
      itemId: string;
      types: string;
      file: string;
      name: string;
    }[];
  }[];
}

export interface OutgoingApiData {
  name: string;
  desc: string;
  templateMessageItemsIds?: string[];
}

interface FormValue {
  nama: string;
  deskripsi: string;
  templateMessageItemsIds?: string[];
}

type ReturnType<S, From, To> = S extends From[] ? To[] : To;

export default class TemplateMessages extends Model {
  constructor(
    public id: string,
    public nama: string,
    public deskripsi: string,
    public item_template_message: {
      id: string;
      template_message: string;
      deskripsi: string;
      items_attach: {
        id: string;
        nama: string;
        tipe: string;
        file: string;
      }[];
    }[]
  ) {
    super();
  }

  public static fromApiData<T extends IncomingApiData | IncomingApiData[]>(apiData: T): ReturnType<T, IncomingApiData, TemplateMessages> {
    if (Array.isArray(apiData)) return apiData.map((object) => this.fromApiData(object)) as ReturnType<T, IncomingApiData, TemplateMessages>;
    return new TemplateMessages(
      apiData.id,
      apiData.name,
      apiData.desc,
      apiData.templateMessageItems.map((item) => ({
        id: item.id,
        template_message: item.templateId,
        deskripsi: item.desc,
        items_attach:
          item.attachmentItems?.map((att) => ({
            id: att.id,
            nama: att.name,
            tipe: att.types,
            file: asset(att.file)
          })) ?? []
      }))
    ) as ReturnType<T, IncomingApiData, TemplateMessages>;
  }

  public static toApiData<T extends FormValue | FormValue[]>(templateMessages: T): ReturnType<T, FormValue, OutgoingApiData> {
    if (Array.isArray(templateMessages)) return templateMessages.map((object) => this.toApiData(object)) as ReturnType<T, FormValue, OutgoingApiData>;
    const apiData: OutgoingApiData = {
      name: templateMessages.nama,
      desc: templateMessages.deskripsi
    };

    if (templateMessages.templateMessageItemsIds) {
      apiData.templateMessageItemsIds = templateMessages.templateMessageItemsIds;
    }

    return apiData as ReturnType<T, FormValue, OutgoingApiData>;
  }
}
