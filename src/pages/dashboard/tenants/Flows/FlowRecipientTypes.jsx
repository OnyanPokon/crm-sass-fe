import { DataTable, DataTableHeader } from '@/components';
import Modul from '@/constants/Modul';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Card, Space } from 'antd';
import React from 'react';
import { flowRecipientTypeFormFields } from './FormFields';
import { FlowRecipientTypesService, FlowsService } from '@/services';
import { toSlug } from '@/utils/toSlug';
import { InputType } from '@/constants';

const modulName = Modul.FLOW_RECIPIENTTYPES;

const FlowRecipientTypes = () => {
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute, ...getAllFlowRecipientTypes } = useService(FlowRecipientTypesService.getAll);
  const storeFlowRecipientType = useService(FlowRecipientTypesService.store);
  const updateFlowRecipientType = useService(FlowRecipientTypesService.update);
  const deleteFlowRecipientType = useService(FlowRecipientTypesService.delete);
  const { execute: fetchFlows, ...getAllFlows } = useService(FlowsService.getAll);

  const pagination = usePagination({ totalData: getAllFlowRecipientTypes.totalData });

  const fetchFlowRecipientTypes = React.useCallback(() => {
    execute({
      page: pagination.page,
      perPage: pagination.perPage
    });
  }, [execute, pagination.page, pagination.perPage]);

  React.useEffect(() => {
    fetchFlowRecipientTypes();
    fetchFlows({ page: 10, perPage: 99999 });
  }, [fetchFlowRecipientTypes, fetchFlows]);

  const flowRecipientTypes = getAllFlowRecipientTypes.data ?? [];
  const flows = getAllFlows.data ?? [];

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
      title: 'Flow',
      dataIndex: ['flow', 'nama'],
      sorter: (a, b) => a.flow.nama.length - b.flow.nama.length,
      searchable: true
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
              modal.edit({
                title: `Edit ${modulName}`,
                data: record,
                formFields: [
                  ...flowRecipientTypeFormFields(),
                  {
                    label: `Flow ${Modul.FLOW_RECIPIENTTYPES}`,
                    name: 'id_flow',
                    type: InputType.SELECT,
                    rules: [
                      {
                        required: true,
                        message: `Flow ${Modul.FLOW_RECIPIENTTYPES} harus diisi`
                      }
                    ],
                    options: flows.map((item) => ({
                      label: item.nama,
                      value: item.id
                    }))
                  }
                ],
                onSubmit: async (values) => {
                  const { message, isSuccess } = await updateFlowRecipientType.execute(record.id, { ...values, slug: toSlug(values.nama) });
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchFlowRecipientTypes({ page: pagination.page, perPage: pagination.perPage });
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
                  const { message, isSuccess } = await deleteFlowRecipientType.execute(record.id, values);
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchFlowRecipientTypes({ page: pagination.page, perPage: pagination.perPage });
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

  const onCreate = () => {
    modal.create({
      title: `Tambah ${modulName}`,
      formFields: [
        ...flowRecipientTypeFormFields(),
        {
          label: `Flow ${Modul.FLOW_RECIPIENTTYPES}`,
          name: 'id_flow',
          type: InputType.SELECT,
          rules: [
            {
              required: true,
              message: `Flow ${Modul.FLOW_RECIPIENTTYPES} harus diisi`
            }
          ],
          options: flows.map((item) => ({
            label: item.nama,
            value: item.id
          }))
        }
      ],
      onSubmit: async (values) => {
        const { message, isSuccess } = await storeFlowRecipientType.execute({
          ...values,
          slug: toSlug(values.nama)
        });
        if (isSuccess) {
          success('Berhasil', message);
          fetchFlowRecipientTypes({ page: pagination.page, perPage: pagination.perPage });
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };
  return (
    <Card title={<DataTableHeader onStore={onCreate} modul={modulName} />}>
      <div className="w-full max-w-full overflow-x-auto">
        <DataTable data={flowRecipientTypes} columns={column} loading={getAllFlowRecipientTypes.isLoading} pagination={pagination} />
      </div>
    </Card>
  );
};

export default FlowRecipientTypes;
