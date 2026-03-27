import { DataTable, DataTableHeader, PageExplanation, PageSkeleton } from '@/components';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { ClockCircleOutlined, DeleteOutlined, ExclamationOutlined, ScheduleOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { Button, Card, Skeleton, Space } from 'antd';
import React from 'react';
import { InputType } from '@/constants';
import dayjs from 'dayjs';
import dateFormatter from '@/utils/dateFormatter';
import { BroadcastsService, PhonesService, RecipientTypesService, TemplateMessagesService } from '@/services';
import { messageFormFields } from './FormFields';
import { useNavigate } from 'react-router-dom';
import strings from '@/utils/strings';

import { BROADCAST_TYPES } from '@/consts/Broadcast';
import StatusBadge from '@/components/dashboard/StatusBadge';
const typeMap = {
  instant: BROADCAST_TYPES.INSTANT,
  terjadwal: BROADCAST_TYPES.SCHEDULED,
  rentang: BROADCAST_TYPES.RECURRENT
};

const Messages = () => {
  const naivgate = useNavigate();
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute, ...getAllBroadcasts } = useService(BroadcastsService.getAll);
  const { execute: fetchTemplateMessages, ...getAllTemplateMessages } = useService(TemplateMessagesService.getAll);
  const { execute: fetchRecipientTypes, ...getAllRecipientTypes } = useService(RecipientTypesService.getAll);
  const { execute: fetchPhones, ...getAllPhones } = useService(PhonesService.getAll);
  const deleteMessage = useService(BroadcastsService.delete);
  const storeMessage = useService(BroadcastsService.store);
  const [filterValues, setFilterValues] = React.useState({ search: '' });
  const pagination = usePagination({ totalData: getAllBroadcasts.totalData });

  const fetchBroadcasts = React.useCallback(() => {
    execute({
      page: pagination.page,
      perPage: pagination.perPage,
      search: filterValues.search
    });
  }, [execute, filterValues.search, pagination.page, pagination.perPage]);

  React.useEffect(() => {
    fetchBroadcasts();
    fetchRecipientTypes({ page: 1, perPage: 99999 });
    fetchTemplateMessages({ page: 1, perPage: 99999 });
    fetchPhones();
  }, [fetchBroadcasts, fetchPhones, fetchRecipientTypes, fetchTemplateMessages]);

  const broadcasts = getAllBroadcasts.data ?? [];
  const recipientTypes = getAllRecipientTypes.data ?? [];
  const templateMessages = getAllTemplateMessages.data ?? [];
  const phones = getAllPhones.data ?? [];

  const handleMenuClick = () => {
    modal.show.paragraph({
      data: {
        content: (
          <div className="mt-4 flex items-start justify-center gap-x-4">
            <Card
              className="h-full w-full"
              hoverable
              onClick={() => {
                onCreate('instant');
              }}
            >
              <div className="flex h-full flex-col items-center justify-center gap-y-2">
                <ThunderboltOutlined className="mb-2 text-3xl" />
                <span className="text-sm font-semibold">{strings('instant') || 'Instant'}</span>
                <small className="text-center text-gray-500">{strings('send_now') || 'Send now.'}</small>
              </div>
            </Card>
            <Card
              className="h-full w-full"
              hoverable
              onClick={() => {
                onCreate('terjadwal');
              }}
            >
              <div className="flex h-full flex-col items-center justify-center gap-y-2">
                <ClockCircleOutlined className="mb-2 text-3xl" />
                <span className="text-sm font-semibold">{strings('scheduled') || 'Scheduled'}</span>
                <small className="text-center text-gray-500">{strings('send_later') || 'Send later.'}</small>
              </div>
            </Card>
            <Card
              className="h-full w-full"
              hoverable
              onClick={() => {
                onCreate('rentang');
              }}
            >
              <div className="flex h-full flex-col items-center justify-center gap-y-2">
                <ScheduleOutlined className="mb-2 text-3xl" />
                <span className="text-sm font-semibold">{strings('recurring') || 'Recurring'}</span>
                <small className="text-center text-gray-500">{strings('send_recurring') || 'Send on a recurring schedule.'}</small>
              </div>
            </Card>
          </div>
        )
      }
    });
  };

  const buildCron = ({ frequency, time, weekday, startDate, monthDay }) => {
    try {
      const timeString = typeof time === 'string' ? time : (time ? dayjs(time).format('HH:mm') : '09:00');
      const [hourStr, minuteStr] = (timeString || '09:00').split(':');
      const H = parseInt(hourStr || '9', 10);
      const M = parseInt(minuteStr || '0', 10);
      if (Number.isNaN(H) || Number.isNaN(M)) return undefined;
      switch (frequency) {
        case 'DAILY':
          return `0 ${M} ${H} * * *`;
        case 'WEEKLY': {
          const map = { SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6 };
          const dow = map[weekday || 'MON'];
          return `0 ${M} ${H} * * ${dow}`;
        }
        case 'MONTHLY': {
          const day = monthDay && dayjs(monthDay).isValid() ? dayjs(monthDay).date() : (dayjs(startDate).isValid() ? dayjs(startDate).date() : 1);
          return `0 ${M} ${H} ${day} * *`;
        }
        default:
          return undefined;
      }
    } catch {
      return undefined;
    }
  };

  const onCreate = (time) => {
    let fields = [...messageFormFields({ options: { recipientTypes, templateMessages, phones } })];
    switch (time) {
      case 'terjadwal':
        fields.push({
          label: strings('scheduled_at'),
          name: 'dijadwalkan_pada',
          type: InputType.DATE
        });
        break;

      case 'rentang':
        fields.push(
          {
            label: strings('start_date'),
            name: 'recurring_mulai',
            type: InputType.DATE
          },
          {
            label: strings('end_date'),
            name: 'recurring_berakhir',
            type: InputType.DATE
          },
          {
            label: strings('repeat_frequency') || 'Repeat',
            name: 'repeat_frequency',
            type: InputType.SELECT,
            options: [
              { label: strings('daily') || 'Daily', value: 'DAILY' },
              { label: strings('weekly') || 'Weekly', value: 'WEEKLY' },
              { label: strings('monthly') || 'Monthly', value: 'MONTHLY' }
            ],
            rules: [{ required: true, message: strings('s_is_required', strings('repeat_frequency') || 'Repeat') }]
          },
          {
            label: strings('repeat_weekday') || 'Weekday',
            name: 'repeat_weekday',
            type: InputType.SELECT,
            options: [
              { label: strings('sun') || 'Sun', value: 'SUN' },
              { label: strings('mon') || 'Mon', value: 'MON' },
              { label: strings('tue') || 'Tue', value: 'TUE' },
              { label: strings('wed') || 'Wed', value: 'WED' },
              { label: strings('thu') || 'Thu', value: 'THU' },
              { label: strings('fri') || 'Fri', value: 'FRI' },
              { label: strings('sat') || 'Sat', value: 'SAT' }
            ],
            renderIf: (vals) => (vals?.repeat_frequency) === 'WEEKLY'
          },
          {
            label: strings('repeat_time') || 'Time',
            name: 'repeat_time',
            type: InputType.TIME,
            rules: [{ required: true, message: strings('s_is_required', strings('repeat_time') || 'Time') }]
          },
          {
            label: strings('monthly_day') || 'Month Day',
            name: 'repeat_month_day',
            type: InputType.DATE,
            renderIf: (vals) => (vals?.repeat_frequency) === 'MONTHLY'
          }
        );
        break;
    }

    modal.create({
      title: `${strings('add_s', strings('broadcast'))} ${time} `,
      formFields: fields,
      onSubmit: async (values) => {
        const payload = {
          ...values,
          type: typeMap[time],
          tipe: typeMap[time]
        };

        if (values.recurring_mulai) {
          payload.recurring_mulai = dayjs(values.recurring_mulai).toISOString();
        }

        if (values.recurring_berakhir) {
          payload.recurring_berakhir = dayjs(values.recurring_berakhir).toISOString();
        }

        if (time === 'rentang') {
          const cron = buildCron({
            frequency: values.repeat_frequency,
            time: values.repeat_time,
            weekday: values.repeat_weekday,
            startDate: values.recurring_mulai,
            monthDay: values.repeat_month_day
          });
          if (cron) payload.aturan_recurring = cron;
          delete payload.dijadwalkan_pada;
        } else if (time === 'terjadwal') {
          delete payload.aturan_recurring;
          delete payload.recurring_mulai;
          delete payload.recurring_berakhir;
          delete payload.repeat_frequency;
          delete payload.repeat_weekday;
          delete payload.repeat_time;
          delete payload.repeat_month_day;
        } else if (time === 'instant') {
          delete payload.dijadwalkan_pada;
          delete payload.aturan_recurring;
          delete payload.recurring_mulai;
          delete payload.recurring_berakhir;
          delete payload.repeat_frequency;
          delete payload.repeat_weekday;
          delete payload.repeat_time;
          delete payload.repeat_month_day;
        }

        const { message, isSuccess } = await storeMessage.execute(payload);

        if (isSuccess) {
          success(strings('success'), message);
          fetchBroadcasts({ page: pagination.page, per_page: pagination.perPage });
        } else {
          error(strings('failed'), message);
        }

        return isSuccess;
      }
    });
  };

  const onImport = () => {};

  const column = [
    {
      title: strings('name'),
      dataIndex: 'nama',
      sorter: (a, b) => a.nama.localeCompare(b.nama),
      searchable: true
    },
    {
      title: strings('start_date'),
      sorter: (a, b) => new Date(a.recurring_mulai || a.dijadwalkan_pada || a.createdAt) - new Date(b.recurring_mulai || b.dijadwalkan_pada || b.createdAt),
      render: (_, record) => {
        const value = record.recurring_mulai || record.dijadwalkan_pada || record.createdAt;

        return value ? dateFormatter(value) : '-';
      }
    },
    {
      title: strings('end_date'),
      sorter: (a, b) => new Date(a.recurring_berakhir || 0) - new Date(b.recurring_berakhir || 0),
      render: (_, record) => {
        return record.recurring_berakhir ? dateFormatter(record.recurring_berakhir) : '-';
      }
    },
    {
      title: strings('status'),
      dataIndex: 'status'
    },
    {
      title: strings('active'),
      dataIndex: 'isActive',
      searchable: false,
      render: (_, record) => (record.isActive ? <StatusBadge color="green" text={strings('active')} /> : <StatusBadge color="gray" text={strings('inactive')} />)
    },
    {
      title: strings('type') || 'Type',
      dataIndex: 'tipe'
    },
    {
      title: strings('action'),
      render: (_, record) => (
        <Space size="small">
          <Button icon={<ExclamationOutlined />} shape="circle" variant="outlined" color="primary" onClick={() => naivgate(`/dashboard/broadcast/${record.id}/recipients`)} />
          <Button
            icon={<DeleteOutlined />}
            shape="circle"
            variant="outlined"
            color="danger"
            onClick={() => {
              modal.delete.default({
                title: `${strings('delete')} ${strings('broadcast')}`,
                onSubmit: async (values) => {
                  const { message, isSuccess } = await deleteMessage.execute(record.id, values);
                  if (isSuccess) {
                    success(strings('success'), message);
                    fetchBroadcasts({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error(strings('failed'), message);
                  }
                  return isSuccess;
                }
              });
            }}
          />
        </Space>
      )
    }
  ];

  if (getAllBroadcasts.isLoading) {
    return <PageSkeleton />;
  }

  return (
    <>
      <PageExplanation title={strings('broadcast')} subTitle={strings('broadcasts_page_subtitle') || 'Manage broadcast campaigns and promote important info.'} />
      <div className="grid w-full grid-cols-12 gap-4">
        <Card title={<DataTableHeader modul={strings('broadcast')} onStore={handleMenuClick} onSearch={(values) => setFilterValues({ ...filterValues, search: values })} onImport={onImport} />} className="col-span-12 w-full">
          <Skeleton loading={getAllBroadcasts.isLoading}>
            <div className="w-full max-w-full overflow-x-auto">
              <DataTable data={broadcasts} columns={column} loading={getAllBroadcasts.isLoading} pagination={pagination} />
            </div>
          </Skeleton>
        </Card>
      </div>
    </>
  );
};

export default Messages;
