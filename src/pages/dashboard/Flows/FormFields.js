import { InputType } from '@/constants';
import Modul from '@/constants/Modul';

export const flowFormFields = ({ options }) => [
  {
    label: `Nama ${Modul.FLOWS}`,
    name: 'nama',
    type: InputType.TEXT,
    rules: [
      {
        required: true,
        message: `Nama ${Modul.FLOWS} harus diisi`
      }
    ]
  },
  {
    label: `Deskripsi ${Modul.FLOWS}`,
    name: 'deskripsi',
    type: InputType.LONGTEXT,
    rules: [
      {
        required: true,
        message: `Deskripsi ${Modul.FLOWS} harus diisi`
      }
    ]
  },
  {
    label: `Status ${Modul.FLOWS}`,
    name: 'is_active',
    type: InputType.SELECT,
    rules: [
      {
        required: true,
        message: `Status ${Modul.FLOWS} harus diisi`
      }
    ],
    options: [
      {
        label: 'Aktif',
        value: true
      },
      {
        label: 'Tidak Aktif',
        value: false
      }
    ]
  },
  {
    label: `Waktu mulai ${Modul.FLOWS}`,
    name: 'waktu_mulai',
    type: InputType.DATE,
    rules: [
      {
        required: true,
        message: `Waktu mulai ${Modul.FLOWS} harus diisi`
      }
    ],
    extra: {
      showTime: {
        format: 'HH:mm'
      },
      format: 'YYYY-MM-DD HH:mm'
    }
  },
  {
    label: `Waktu selesai ${Modul.FLOWS}`,
    name: 'waktu_selesai',
    type: InputType.DATE,
    rules: [
      {
        required: true,
        message: `Waktu selesai ${Modul.FLOWS} harus diisi`
      }
    ],
    extra: {
      showTime: {
        format: 'HH:mm'
      },
      format: 'YYYY-MM-DD HH:mm'
    }
  },
  {
    label: `Phone ${Modul.FLOWS}`,
    name: 'id_phone',
    type: InputType.SELECT,
    mode: 'multiple',
    rules: [
      {
        required: true,
        message: `Phone ${Modul.FLOWS} harus diisi`
      }
    ],
    options: options.phones.map((item) => ({
      label: item.name,
      value: item.id
    }))
  }
];

export const flowRecipientTypeFormFields = () => [
  {
    label: `Nama ${Modul.FLOW_RECIPIENTTYPES}`,
    name: 'nama',
    type: InputType.TEXT,
    rules: [
      {
        required: true,
        message: `Nama ${Modul.FLOW_RECIPIENTTYPES} harus diisi`
      }
    ]
  },
  {
    label: `Deskripsi ${Modul.FLOW_RECIPIENTTYPES}`,
    name: 'deskripsi',
    type: InputType.LONGTEXT,
    rules: [
      {
        required: true,
        message: `Deskripsi ${Modul.FLOW_RECIPIENTTYPES} harus diisi`
      }
    ]
  }
];

export const flowRecipientFormFields = () => [
  {
    label: `Nama ${Modul.FLOW_RECIPIENTS}`,
    name: 'nama',
    type: InputType.TEXT,
    rules: [
      {
        required: true,
        message: `Nama ${Modul.FLOW_RECIPIENTS} harus diisi`
      }
    ]
  },
  {
    label: `Nomor telp ${Modul.FLOW_RECIPIENTS}`,
    name: 'nomor',
    type: InputType.TEXT,
    rules: [
      {
        required: true,
        message: `Nomor telp ${Modul.FLOW_RECIPIENTS} harus diisi`
      },
      {
        pattern: /^62[0-9]{7,13}$/,
        message: 'Nomor telepon harus diawali dengan 62 dan berisi 9–15 digit angka!'
      }
    ]
  }
];

export const nodeFilterFormFields = () => [
  {
    label: `Start With`,
    name: '',
    type: InputType.TEXT,
    rules: [
      {
        required: true,
        message: `Nama ${Modul.FLOW_RECIPIENTS} harus diisi`
      }
    ]
  },
  {
    label: `Nomor telp ${Modul.FLOW_RECIPIENTS}`,
    name: 'nomor',
    type: InputType.TEXT,
    rules: [
      {
        required: true,
        message: `Nomor telp ${Modul.FLOW_RECIPIENTS} harus diisi`
      },
      {
        pattern: /^62[0-9]{7,13}$/,
        message: 'Nomor telepon harus diawali dengan 62 dan berisi 9–15 digit angka!'
      }
    ]
  }
];
