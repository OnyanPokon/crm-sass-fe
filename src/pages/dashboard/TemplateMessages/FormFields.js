import { InputType } from '@/constants';
import Modul from '@/constants/Modul';

export const templateMessageFormFields = () => [
  {
    label: `Nama ${Modul.TEMPLATE_MESSAGE}`,
    name: 'nama',
    type: InputType.TEXT,
    rules: [
      {
        required: true,
        message: `Nama ${Modul.TEMPLATE_MESSAGE} harus diisi`
      }
    ]
  },
  {
    label: 'Deskripsi',
    name: 'deskripsi',
    type: InputType.LONGTEXT,
    rules: [
      {
        required: true,
        message: `Deskripsi ${Modul.TEMPLATE_MESSAGE} harus diisi`
      }
    ]
  }
];

export const itemTemplateMessageFormFields = () => [
  {
    label: `Deskripsi ${Modul.SUB_TEMPLATE}`,
    name: 'deskripsi',
    type: InputType.LONGTEXT,
    rules: [
      {
        required: true,
        message: `Deskripsi ${Modul.SUB_TEMPLATE} harus diisi`
      }
    ]
  }
];
