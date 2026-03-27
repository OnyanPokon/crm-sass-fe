import { DataTable, DataTableHeader, PageExplanation, PageSkeleton } from '@/components';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { AudioOutlined, DeleteOutlined, ExclamationOutlined, FileImageOutlined, FileOutlined, FontSizeOutlined, VideoCameraOutlined, ThunderboltOutlined, ClockCircleOutlined, ScheduleOutlined } from '@ant-design/icons';
import { Button, Card, Image, Skeleton, Space } from 'antd';
import React from 'react';
import { PhonesService, StatusesService } from '@/services';
import { InputType } from '@/constants';
import dayjs from 'dayjs';
import dateFormatter from '@/utils/dateFormatter';
import strings from '@/utils/strings';
import { getLanguage } from '@/utils/strings';
import { STATUS_TYPES, STATUS_STATUS, MESSAGE_TYPE } from '@/consts/Status';
import StatusBadge from '@/components/dashboard/StatusBadge';

const Statuses = () => {
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute, ...getAllStatuses } = useService(StatusesService.getAll);
  const { execute: fetchAllPhones, ...getAllPhones } = useService(PhonesService.getAll);
  const storeStatus = useService(StatusesService.create);
  const deleteStatus = useService(StatusesService.delete);
  const pagination = usePagination({ totalData: getAllStatuses.totalData });

  const fetchStatuses = React.useCallback(() => {
    execute({
      page: pagination.page,
      perPage: pagination.perPage
    });
  }, [execute, pagination.page, pagination.perPage]);

  React.useEffect(() => {
    fetchStatuses();
    fetchAllPhones();
  }, [fetchAllPhones, fetchStatuses]);

  const statuses = getAllStatuses.data ?? [];
  const phones = getAllPhones.data ?? [];

  const menuItems = [
    {
      label: 'Text',
      key: 'text',
      icon: <FontSizeOutlined />
    },
    {
      label: 'Image',
      key: 'image',
      icon: <FileImageOutlined />
    },
    {
      label: 'Voice',
      key: 'voice',
      icon: <AudioOutlined />
    },
    {
      label: 'Video',
      key: 'video',
      icon: <VideoCameraOutlined />
    },
    {
      label: 'File',
      key: 'file',
      icon: <FileOutlined />
    }
  ];

  const openCreateFlow = () => {
    modal.show.paragraph({
      data: {
        content: (
          <div className="mt-4 flex items-start justify-center gap-x-4">
            <Card className="h-full w-full" hoverable onClick={() => {
              modal.show.paragraph({
                data: {
                  content: (
                    <div className="mt-4 flex items-start justify-center gap-x-4">
                      {menuItems.map((mi) => (
                        <Card key={mi.key} className="h-full w-full" hoverable onClick={() => onCreate(mi.key, 'instant')}>
                          <div className="flex h-full flex-col items-center justify-center gap-y-2">
                            {mi.icon}
                            <span className="text-sm font-semibold">{mi.label}</span>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )
                }
              });
            }}>
              <div className="flex h-full flex-col items-center justify-center gap-y-2">
                <ThunderboltOutlined className="mb-2 text-3xl" />
                <span className="text-sm font-semibold">{strings('instant')}</span>
                <small className="text-center text-gray-500">{strings('send_now')}</small>
              </div>
            </Card>
            <Card className="h-full w-full" hoverable onClick={() => {
              modal.show.paragraph({
                data: {
                  content: (
                    <div className="mt-4 flex items-start justify-center gap-x-4">
                      {menuItems.map((mi) => (
                        <Card key={mi.key} className="h-full w-full" hoverable onClick={() => onCreate(mi.key, 'terjadwal')}>
                          <div className="flex h-full flex-col items-center justify-center gap-y-2">
                            {mi.icon}
                            <span className="text-sm font-semibold">{mi.label}</span>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )
                }
              });
            }}>
              <div className="flex h-full flex-col items-center justify-center gap-y-2">
                <ClockCircleOutlined className="mb-2 text-3xl" />
                <span className="text-sm font-semibold">{strings('scheduled')}</span>
                <small className="text-center text-gray-500">{strings('send_later')}</small>
              </div>
            </Card>
            <Card className="h-full w-full" hoverable onClick={() => {
              modal.show.paragraph({
                data: {
                  content: (
                    <div className="mt-4 flex items-start justify-center gap-x-4">
                      {menuItems.map((mi) => (
                        <Card key={mi.key} className="h-full w-full" hoverable onClick={() => onCreate(mi.key, 'rentang')}>
                          <div className="flex h-full flex-col items-center justify-center gap-y-2">
                            {mi.icon}
                            <span className="text-sm font-semibold">{mi.label}</span>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )
                }
              });
            }}>
              <div className="flex h-full flex-col items-center justify-center gap-y-2">
                <ScheduleOutlined className="mb-2 text-3xl" />
                <span className="text-sm font-semibold">{strings('recurring')}</span>
                <small className="text-center text-gray-500">{strings('send_recurring')}</small>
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

  const onCreate = (contentType, time) => {
    let fields = [
      {
        label: strings('name'),
        name: 'name',
        type: InputType.TEXT,
        rules: [{ required: true, message: strings('s_is_required', strings('name')) }]
      },
      {
        label: strings('phones'),
        name: 'phoneId',
        type: InputType.SELECT,
        options: phones.map((item) => ({ label: `${item.name} - ${item.number}`, value: item.id })),
        rules: [{ required: true, message: strings('s_is_required', strings('phones')) }]
      }
    ];

    if (contentType === MESSAGE_TYPE.TEXT) {
      fields.push(
        {
          label: 'Text',
          name: 'text',
          type: InputType.LONGTEXT,
          rules: [{ required: true, message: strings('s_is_required', 'Text') }]
        },
        {
          label: 'Background Color',
          name: 'backgroundColor',
          type: InputType.COLOR
        }
      );
    } else {
      fields.push(
        {
          label: 'Caption',
          name: 'caption',
          type: InputType.LONGTEXT
        },
        {
          label: 'File',
          name: 'file',
          type: InputType.UPLOAD,
          max: 1,
          beforeUpload: () => false,
          accept:
            contentType === MESSAGE_TYPE.IMAGE
              ? ['.png', '.jpg', '.jpeg']
              : contentType === MESSAGE_TYPE.VIDEO
              ? ['.mp4', '.mov', '.mkv']
              : contentType === MESSAGE_TYPE.VOICE
              ? ['.mp3', '.wav', '.ogg']
              : ['.pdf', '.doc', '.docx', '.txt']
        }
      );
    }

    if (time === 'terjadwal') {
      fields.push({
        label: strings('scheduled_at'),
        name: 'scheduleAt',
        type: InputType.DATE
      });
    }

    if (time === 'rentang') {
      fields.push(
        {
          label: strings('start_date'),
          name: 'recurringStart',
          type: InputType.DATE
        },
        {
          label: strings('end_date'),
          name: 'recurringEnd',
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
    }

    modal.create({
      title: `${strings('add_s', 'Status')} ${contentType} ${time}`,
      formFields: fields,
      onSubmit: async (values) => {
        const file = values.file?.file ?? null;
        const bgColor =
          typeof values.backgroundColor === 'string' ? values.backgroundColor : values.backgroundColor?.toHexString?.() || undefined;
        const body = {
          name: values.name,
          contentType,
          type: time === 'instant' ? STATUS_TYPES.INSTANT : time === 'terjadwal' ? STATUS_TYPES.SCHEDULED : STATUS_TYPES.RECURRING,
          status: STATUS_STATUS.PENDING,
          isActive: true,
          phoneId: values.phoneId,
          payload:
            contentType === MESSAGE_TYPE.TEXT
              ? { text: values.text, ...(bgColor ? { backgroundColor: bgColor } : {}), _type: MESSAGE_TYPE.TEXT }
              : { caption: values.caption, _type: contentType }
        };

        if (values.scheduleAt) body.scheduleAt = dayjs(values.scheduleAt).toISOString();
        if (values.recurringStart) body.recurringStart = dayjs(values.recurringStart).toISOString();
        if (values.recurringEnd) body.recurringEnd = dayjs(values.recurringEnd).toISOString();
        if (time === 'rentang') {
          const cron = buildCron({
            frequency: values.repeat_frequency,
            time: values.repeat_time,
            weekday: values.repeat_weekday,
            startDate: values.recurringStart,
            monthDay: values.repeat_month_day
          });
          if (cron) body.recurringRule = cron;
        }

        const { message, isSuccess } = await storeStatus.execute(body, file, getLanguage());

        if (isSuccess) {
          success(strings('success'), message);
          fetchStatuses({ page: pagination.page, per_page: pagination.perPage });
        } else {
          error(strings('failed'), message);
        }

        return isSuccess;
      }
    });
  };

  const column = [
    {
      title: strings('name'),
      dataIndex: 'nama',
      sorter: (a, b) => a.nama.length - b.nama.length,
      searchable: true
    },
    {
      title: strings('type'),
      dataIndex: 'tipe',
      sorter: (a, b) => a.tipe.length - b.tipe.length,
      searchable: true
    },
    {
      title: strings('active'),
      dataIndex: 'is_active',
      searchable: false,
      render: (_, record) => (record.is_active ? <StatusBadge color="green" text={strings('active')} /> : <StatusBadge color="gray" text={strings('inactive')} />)
    },
    {
      title: strings('start_date'),
      dataIndex: 'tanggal_mulai',
      sorter: (a, b) => a.tanggal_mulai.length - b.tanggal_mulai.length,
      searchable: true,
      render: (record) => (record ? dateFormatter(record) : '-')
    },
    {
      title: strings('end_date'),
      dataIndex: 'tanggal_berakhir',
      sorter: (a, b) => a.tanggal_berakhir.length - b.tanggal_berakhir.length,
      searchable: true,
      render: (record) => (record ? dateFormatter(record) : '-')
    },
    {
      title: strings('action'),
      render: (_, record) => (
        <Space size="small">
          <Button
            icon={<ExclamationOutlined />}
            shape="circle"
            variant="outlined"
            color="primary"
            onClick={() => {
              let data = [
                {
                  key: 'nama',
                  label: strings('name'),
                  children: record.nama
                },
                {
                  key: 'tipe',
                  label: strings('type'),
                  children: record.tipe
                },
                {
                  key: 'konten',
                  label: strings('content'),
                  children: record.konten
                },
                {
                  key: 'tanggal_mulai',
                  label: strings('start_date'),
                  children: dateFormatter(record.tanggal_mulai)
                },
                {
                  key: 'tanggal_berakhir',
                  label: strings('end_date'),
                  children: dateFormatter(record.tanggal_berakhir)
                }
              ];

              switch (record.tipe) {
                case 'image':
                  data.push({
                    key: 'file',
                    label: strings('file'),
                    children: <Image src={record.image} />
                  });
                  break;
                case 'video':
                  data.push({
                    key: 'file',
                    label: strings('file'),
                    children: <video src={record.file} controls style={{ width: '100%', maxHeight: 400, borderRadius: 8 }} />
                  });
                  break;

                case 'audio':
                  data.push({
                    key: 'file',
                    label: strings('file'),
                    children: <audio src={record.file} controls style={{ width: '100%' }} />
                  });
                  break;
              }

              modal.show.description({
                title: record.nama,
                data: data
              });
            }}
          />
          <Button
            icon={<DeleteOutlined />}
            shape="circle"
            variant="outlined"
            color="danger"
            onClick={() => {
              modal.delete.default({
                title: `${strings('delete')} ${strings('statuses')}`,
                onSubmit: async (values) => {
                  const { message, isSuccess } = await deleteStatus.execute(record.id, values);
                  if (isSuccess) {
                    success(strings('success'), message);
                    fetchStatuses({ page: pagination.page, perPage: pagination.perPage });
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

  if (getAllStatuses.isLoading) {
    return <PageSkeleton />;
  }

  return (
    <>
      <PageExplanation title={strings('statuses')} subTitle={strings('broadcasts_page_subtitle') || 'Manage statuses and promote updates.'} />
      <div className="grid w-full grid-cols-12 gap-4">
        <Card className="col-span-12 w-full" title={<DataTableHeader modul={strings('statuses')} onStore={openCreateFlow} />}>
          <Skeleton loading={getAllStatuses.isLoading}>
            <div className="w-full max-w-full overflow-x-auto">
              <DataTable data={statuses} columns={column} loading={getAllStatuses.isLoading} pagination={pagination} />
            </div>
          </Skeleton>
        </Card>
      </div>
    </>
  );
};

export default Statuses;
