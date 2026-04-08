export const DummyChartdata = [
  { type: 'Customer', value: 420 },
  { type: 'Lead', value: 180 },
  { type: 'Reseller', value: 120 },
  { type: 'Partner', value: 80 }
];

export const dummyChartconfig = {
  data: DummyChartdata,
  angleField: 'value',
  colorField: 'type',
  innerRadius: 0.5,
  label: {
    type: 'inner'
  }
};

export const staticPayloadCreatePhone = {
  metadata: {
    'user.id': '123',
    'user.email': 'email@example.com'
  },
  proxy: null,
  debug: false,
  ignore: {
    status: null,
    groups: null,
    channels: null
  },
  noweb: {
    store: {
      enabled: true,
      fullSync: false
    }
  },
  webjs: {
    tagsEventsOn: false
  },
  webhooks: [
    {
      url: 'https://webhook.site/11111111-1111-1111-1111-11111111',
      events: ['message', 'session.status'],
      hmac: null,
      retries: null,
      customHeaders: null
    }
  ]
};

export const dummyDataStatus = [
  {
    id: '1',
    name: 'Status Pagi',
    contentType: 'text',
    type: 'INSTANT',
    status: 'SENT',
    isActive: true,
    createdAt: '2026-03-28T08:00:00Z',
    payload: {
      text: 'Selamat pagi ☀️',
      backgroundColor: '#FFB703',
      font: 1,
      contacts: ['6281242219002', '6289876543210']
    }
  },
  {
    id: '2',
    name: 'Motivasi Hari Ini',
    contentType: 'text',
    type: 'SCHEDULED',
    status: 'PENDING',
    isActive: true,
    createdAt: '2026-03-28T09:00:00Z',
    scheduledAt: '2026-03-28T12:00:00Z',
    payload: {
      text: 'Tetap semangat! 💪🔥',
      backgroundColor: '#023047',
      font: 2,
      contacts: ['6281111111111']
    }
  },
  {
    id: '3',
    name: 'Promo Produk',
    contentType: 'image',
    type: 'INSTANT',
    status: 'SENT',
    isActive: true,
    createdAt: '2026-03-27T14:00:00Z',
    payload: {
      imageUrl: 'https://via.placeholder.com/300',
      caption: 'Diskon besar hari ini!',
      contacts: []
    }
  },
  {
    id: '4',
    name: 'Reminder Event',
    contentType: 'text',
    type: 'SCHEDULED',
    status: 'FAILED',
    isActive: false,
    createdAt: '2026-03-26T10:00:00Z',
    scheduledAt: '2026-03-26T15:00:00Z',
    payload: {
      text: 'Jangan lupa meeting jam 3',
      backgroundColor: '#8ECAE6',
      font: 3,
      contacts: ['6282222222222']
    }
  },
  {
    id: '5',
    name: 'Status Malam',
    contentType: 'text',
    type: 'INSTANT',
    status: 'SENT',
    isActive: true,
    createdAt: '2026-03-28T20:00:00Z',
    payload: {
      text: 'Good night 🌙',
      backgroundColor: '#1D3557',
      font: 1,
      contacts: []
    }
  }
];
