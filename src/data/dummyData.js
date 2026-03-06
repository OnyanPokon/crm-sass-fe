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
