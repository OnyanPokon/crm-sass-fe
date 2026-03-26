import { DataTable, DataTableHeader, PageExplanation, PageSkeleton } from '@/components';
import Modul from '@/constants/Modul';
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

const typeMap = {
  instant: 'INSTANT',
  terjadwal: 'SCHEDULED',
  rentang: 'RECURRING'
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
                <span className="text-sm font-semibold">Instan</span>
                <small className="text-center text-gray-500">Kirim pesan Instan.</small>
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
                <span className="text-sm font-semibold">Terjadwal</span>
                <small className="text-center text-gray-500">Kirim pesan untuk nanti.</small>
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
                <span className="text-sm font-semibold">Rentang</span>
                <small className="text-center text-gray-500">Kirim pesan rentang waktu.</small>
              </div>
            </Card>
          </div>
        )
      }
    });
  };

  const onCreate = (time) => {
    let fields = [...messageFormFields({ options: { recipientTypes, templateMessages, phones } })];
    switch (time) {
      case 'terjadwal':
        fields.push({
          label: 'Dijadwalkan Pada',
          name: 'dijadwalkan_pada',
          type: InputType.DATE
        });
        break;

      case 'rentang':
        fields.push(
          {
            label: 'Recurring',
            name: 'aturan_recurring',
            type: InputType.CRON
          },
          {
            label: 'Tanggal Mulai',
            name: 'recurring_mulai',
            type: InputType.DATE
          },
          {
            label: 'Tanggal Berakhir',
            name: 'recurring_berakhir',
            type: InputType.DATE
          }
        );
        break;
    }

    modal.create({
      title: `Tambah ${Modul.BROADCAST} ${time} `,
      formFields: fields,
      onSubmit: async (values) => {
        const payload = {
          ...values,
          type: typeMap[time]
        };

        if (values.recurring_mulai) {
          payload.recurring_mulai = dayjs(values.recurring_mulai).toISOString();
        }

        if (values.recurring_berakhir) {
          payload.recurring_berakhir = dayjs(values.recurring_berakhir).toISOString();
        }

        const { message, isSuccess } = await storeMessage.execute(payload);

        if (isSuccess) {
          success('Berhasil', message);
          fetchBroadcasts({ page: pagination.page, per_page: pagination.perPage });
        } else {
          error('Gagal', message);
        }

        return isSuccess;
      }
    });
  };

  const onImport = () => {};

  const column = [
    {
      title: 'Nama',
      dataIndex: 'nama',
      sorter: (a, b) => a.nama.localeCompare(b.nama),
      searchable: true
    },
    {
      title: 'Tanggal Mulai',
      sorter: (a, b) => new Date(a.recurring_mulai || a.dijadwalkan_pada || a.createdAt) - new Date(b.recurring_mulai || b.dijadwalkan_pada || b.createdAt),
      render: (_, record) => {
        const value = record.recurring_mulai || record.dijadwalkan_pada || record.createdAt;

        return value ? dateFormatter(value) : '-';
      }
    },
    {
      title: 'Tanggal Berakhir',
      sorter: (a, b) => new Date(a.recurring_berakhir || 0) - new Date(b.recurring_berakhir || 0),
      render: (_, record) => {
        return record.recurring_berakhir ? dateFormatter(record.recurring_berakhir) : '-';
      }
    },
    {
      title: 'Status',
      dataIndex: 'status'
    },
    {
      title: 'Tipe',
      dataIndex: 'tipe'
    },
    {
      title: 'Aksi',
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
                title: `Delete ${Modul.BROADCAST}`,
                onSubmit: async (values) => {
                  const { message, isSuccess } = await deleteMessage.execute(record.id, values);
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchBroadcasts({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error('Gagal', message);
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
      <PageExplanation title={Modul.BROADCAST} subTitle="Kelola kampanye pesan siaran dan promosikan informasi penting ke banyak penerima sekaligus." />
      <div className="grid w-full grid-cols-12 gap-4">
        <Card title={<DataTableHeader modul={Modul.BROADCAST} onStore={handleMenuClick} onSearch={(values) => setFilterValues({ ...filterValues, search: values })} onImport={onImport} />} className="col-span-12 w-full">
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
