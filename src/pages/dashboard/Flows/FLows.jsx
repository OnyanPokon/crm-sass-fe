import { DataTable, DataTableHeader, PageExplanation, PageSkeleton } from '@/components';
import Modul from '@/constants/Modul';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { DatabaseOutlined, DeleteOutlined, EditOutlined, ExclamationOutlined, UserOutlined } from '@ant-design/icons';
import { Badge, Button, Card, Space, Tabs } from 'antd';
import { FlowsService, PhonesService } from '@/services';
import React from 'react';
import { toSlug } from '@/utils/toSlug';
import { flowFormFields } from './FormFields';
import { useNavigate } from 'react-router-dom';
import { formatDateTime } from '@/utils/dateFormatter';
import FlowRecipientTypes from './FlowRecipientTypes';
import dayjs from 'dayjs';

const modulName = Modul.FLOWS;

const Flows = () => {
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute, ...getAllFlows } = useService(FlowsService.getAll);
  const storeFlow = useService(FlowsService.store);
  const updateFlow = useService(FlowsService.update);
  const deleteFlow = useService(FlowsService.delete);
  const { execute: fetchPhones, ...getAllPhones } = useService(PhonesService.getAll);

  const navigate = useNavigate();
  const [filterValues, setFilterValues] = React.useState({ search: '' });

  const pagination = usePagination({ totalData: getAllFlows.totalData });

  const fetchFlows = React.useCallback(() => {
    execute({
      page: pagination.page,
      perPage: pagination.perPage,
      search: filterValues.search
    });
  }, [execute, filterValues.search, pagination.page, pagination.perPage]);

  React.useEffect(() => {
    fetchFlows();
    fetchPhones();
  }, [fetchFlows, fetchPhones]);

  const flows = getAllFlows.data ?? [];
  const phones = getAllPhones.data ?? [];

  const column = [
    {
      title: 'Nama',
      dataIndex: 'nama',
      sorter: (a, b) => a.nama.length - b.nama.length,
      searchable: true
    },
    {
      title: 'Deskripsi',
      dataIndex: 'deskripsi',
      sorter: (a, b) => a.deskripsi.length - b.deskripsi.length,
      searchable: true
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      sorter: (a, b) => a.is_active.length - b.is_active.length,
      searchable: true,
      render: (record) =>
        (() => {
          let status;
          switch (record) {
            case true:
              status = <Badge status="processing" text="Aktif" />;
              break;
            case false:
              status = <Badge status="error" text="Non Aktif" />;
              break;
          }
          return status;
        })()
    },
    {
      title: 'Aksi',
      render: (_, record) => (
        <Space size="small">
          <Button
            shape="round"
            icon={<EditOutlined />}
            variant="outlined"
            color="primary"
            onClick={() => {
              const mappedRecord = {
                ...record,
                waktu_mulai: record.waktu_mulai ? dayjs(record.waktu_mulai) : null,
                waktu_selesai: record.waktu_selesai ? dayjs(record.waktu_selesai) : null
              };

              modal.edit({
                title: `Edit ${modulName}`,
                data: mappedRecord,
                formFields: flowFormFields({ options: { phones } }),
                onSubmit: async (values) => {
                  const payload = {
                    ...values,
                    slug: toSlug(values.nama),
                    waktu_mulai: values.waktu_mulai?.toISOString(),
                    waktu_selesai: values.waktu_selesai?.toISOString()
                  };

                  const { message, isSuccess } = await updateFlow.execute(record.id, payload);

                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchFlows({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error('Gagal', message);
                  }

                  return isSuccess;
                }
              });
            }}
          />
          <Button
            shape="round"
            icon={<DeleteOutlined />}
            variant="outlined"
            color="danger"
            onClick={() => {
              modal.delete.default({
                title: `Delete ${modulName}`,
                onSubmit: async (values) => {
                  const { message, isSuccess } = await deleteFlow.execute(record.id, values);
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchFlows({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error('Gagal', message);
                  }
                  return isSuccess;
                }
              });
            }}
          />
          <Button
            shape="round"
            icon={<ExclamationOutlined />}
            variant="outlined"
            color="primary"
            onClick={() => {
              modal.show.description({
                title: record.nama,
                data: [
                  {
                    key: 'nama',
                    label: `Nama ${modulName}`,
                    children: record.nama
                  },
                  {
                    key: 'deskripsi',
                    label: `Deskripsi ${modulName}`,
                    children: record.deskripsi
                  },
                  {
                    key: 'is_active',
                    label: `Status ${modulName}`,
                    children: (() => {
                      let status;
                      switch (record.is_active) {
                        case true:
                          status = <Badge status="processing" text="Aktif" />;
                          break;
                        case false:
                          status = <Badge status="error" text="Non Aktif" />;
                          break;
                      }
                      return status;
                    })()
                  },
                  {
                    key: 'waktu_mulai',
                    label: `Waktu Mulai ${modulName}`,
                    children: formatDateTime(record.waktu_mulai)
                  },
                  {
                    key: 'waktu_selesai',
                    label: `Waktu Selesai ${modulName}`,
                    children: formatDateTime(record.waktu_selesai)
                  }
                ]
              });
            }}
          />
          <Button
            shape="round"
            icon={<DatabaseOutlined />}
            variant="outlined"
            color="primary"
            onClick={() => {
              navigate(`/dashboard/flows/${record.id}`);
            }}
          />
          <Button
            shape="round"
            icon={<UserOutlined />}
            variant="outlined"
            color="primary"
            onClick={() => {
              navigate(`/dashboard/flows/${record.id}/recipients`);
            }}
          />
        </Space>
      )
    }
  ];

  const onCreate = () => {
    modal.create({
      title: `Tambah ${modulName}`,
      formFields: flowFormFields({ options: { phones } }),
      onSubmit: async (values) => {
        const { message, isSuccess } = await storeFlow.execute({
          ...values,
          waktu_mulai: values.waktu_mulai.format('YYYY-MM-DD HH:mm:ss'),
          waktu_selesai: values.waktu_selesai.format('YYYY-MM-DD HH:mm:ss')
        });
        if (isSuccess) {
          success('Berhasil', message);
          fetchFlows({ page: pagination.page, perPage: pagination.perPage });
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };

  const onImport = () => {};

  if (getAllFlows.isLoading) {
    return <PageSkeleton />;
  }

  return (
    <>
      <PageExplanation title={modulName} subTitle="Rancang dan atur alur interaksi pesan otomatis dengan pelanggan Anda." />
      <Tabs>
        <Tabs.TabPane tab="Flow" key="flow">
          <Card title={<DataTableHeader onStore={onCreate} modul={modulName} onSearch={(values) => setFilterValues({ ...filterValues, search: values })} onImport={onImport} />}>
            <div className="w-full max-w-full overflow-x-auto">
              <DataTable data={flows} columns={column} loading={getAllFlows.isLoading} pagination={pagination} />
            </div>
          </Card>
        </Tabs.TabPane>
        <Tabs.TabPane tab="Tipe Recipient" key="tipe">
          <FlowRecipientTypes />
        </Tabs.TabPane>
      </Tabs>
    </>
  );
};

export default Flows;
