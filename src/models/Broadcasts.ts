import Model from './Model';

export interface IncomingApiData {
  id: string;
  name: string;
  type: 'INSTANT' | 'SCHEDULED' | 'RECURRING';
  status: 'PENDING' | 'SENT' | 'FAILED';
  isActive: boolean;

  scheduleAt: string | null;
  recurringRule: string | null;
  recurringStart: string | null;
  recurringEnd: string | null;

  templateMessageId: string;
  phoneId: string;

  createdAt: string;
  updatedAt: string;
}

export interface OutgoingApiData {
  name: string;
  type?: 'INSTANT' | 'SCHEDULED' | 'RECURRING';
  status: 'PENDING' | 'SENT' | 'FAILED';
  isActive: boolean;
  recipientTypeId: string;
  templateMessageId: string;
  phoneId: string;
  scheduleAt?: string | null;
  recurringRule?: string | null;
  recurringStart?: string | null;
  recurringEnd?: string | null;
}

interface FormValues {
  nama: string;
  tipe: 'INSTANT' | 'SCHEDULED' | 'RECURRING';
  status: 'PENDING' | 'SENT' | 'FAILED';
  is_active: boolean;
  id_recipient_type: string;
  id_template_message: string;
  id_phone: string;
  dijadwalkan_pada: string | null;
  aturan_recurring: string | null;
  recurring_mulai: string | null;
  recurring_berakhir: string | null;
}

type ReturnType<S, From, To> = S extends From[] ? To[] : To;

export default class Broadcasts extends Model {
  constructor(
    public id: string,
    public nama: string,
    public tipe: 'INSTANT' | 'SCHEDULED' | 'RECURRING',
    public status: 'PENDING' | 'SENT' | 'FAILED',
    public is_active: boolean,

    public dijadwalkan_pada: string | null,
    public aturan_recurring: string | null,
    public recurring_mulai: string | null,
    public recurring_berakhir: string | null,

    public id_template_message: string,
    public id_phone: string,

    public createdAt: string,
    public updatedAt: string
  ) {
    super();
  }

  public static fromApiData<T extends IncomingApiData | IncomingApiData[]>(apiData: T): ReturnType<T, IncomingApiData, Broadcasts> {
    if (Array.isArray(apiData)) return apiData.map((object) => this.fromApiData(object)) as ReturnType<T, IncomingApiData, Broadcasts>;
    return new Broadcasts(
      apiData.id,
      apiData.name,
      apiData.type,
      apiData.status,
      apiData.isActive,
      apiData.scheduleAt,
      apiData.recurringRule,
      apiData.recurringStart,
      apiData.recurringEnd,
      apiData.templateMessageId,
      apiData.phoneId,
      apiData.createdAt,
      apiData.updatedAt
    ) as ReturnType<T, IncomingApiData, Broadcasts>;
  }

  public static toApiData<T extends FormValues | FormValues[]>(messages: T): ReturnType<T, FormValues, OutgoingApiData> {
    if (Array.isArray(messages)) return messages.map((object) => this.toApiData(object)) as ReturnType<T, FormValues, OutgoingApiData>;
    const apiData: OutgoingApiData = {
      name: messages.nama,
      type: messages.tipe,
      status: messages.status,
      isActive: messages.is_active,
      recipientTypeId: messages.id_recipient_type,
      templateMessageId: messages.id_template_message,
      phoneId: messages.id_phone,
      ...(messages.dijadwalkan_pada ? { scheduleAt: messages.dijadwalkan_pada } : {}),
      ...(messages.aturan_recurring ? { recurringRule: messages.aturan_recurring } : {}),
      ...(messages.recurring_mulai ? { recurringStart: messages.recurring_mulai } : {}),
      ...(messages.recurring_berakhir ? { recurringEnd: messages.recurring_berakhir } : {})
    };

    return apiData as ReturnType<T, FormValues, OutgoingApiData>;
  }
}
