import { InputType } from '@/constants';
import strings from '@/utils/strings';

export const messageFormFields = ({ options }) => [
  {
    label: strings('name'),
    name: 'nama',
    type: InputType.TEXT,
    rules: [
      {
        required: true,
        message: strings('s_is_required', strings('name'))
      }
    ]
  },
  {
    label: strings('message_templates'),
    name: 'id_template_message',
    type: InputType.SELECT,
    rules: [
      {
        required: true,
        message: strings('s_is_required', strings('message_templates'))
      }
    ],
    options: options.templateMessages.map((item) => ({
      label: item.nama,
      value: item.id
    }))
  },

  {
    label: strings('recipient_types'),
    name: 'id_recipient_type',
    type: InputType.SELECT,
    rules: [
      {
        required: true,
        message: strings('s_is_required', strings('recipient_types'))
      }
    ],
    options: options.recipientTypes.map((item) => ({
      label: item.nama,
      value: item.id
    }))
  },
  {
    label: strings('phones'),
    name: 'id_phone',
    type: InputType.SELECT,
    rules: [
      {
        required: true,
        message: strings('s_is_required', strings('phones'))
      }
    ],
    options: options.phones.map((item) => ({
      label: item.name,
      value: item.id
    }))
  }
];
