import Modul from '@/constants/Modul';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { FlowRecipientsService, FlowRecipientTypesService } from '@/services';
import { DeleteOutlined, EditOutlined, GroupOutlined, PlusOutlined, TableOutlined } from '@ant-design/icons';
import { Avatar, Button, Card, Input, Menu, Pagination, Popover, Radio, Skeleton, Space, Tooltip, Typography } from 'antd';
import React from 'react';
import { useParams } from 'react-router-dom';
import { flowRecipientFormFields, flowRecipientTypeFormFields } from './FormFields';
import { DataTable } from '@/components';
import { toSlug } from '@/utils/toSlug';

const FlowRecipients = () => {
  const { flowId } = useParams();
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute: fetchFlowRecipientTypes, ...getAllFlowRecipientTypes } = useService(FlowRecipientTypesService.getAll);
  const { execute: fetchFlowRecipients, ...getAllFlowRecipients } = useService(FlowRecipientsService.getAll);
  const storeFlowRecipient = useService(FlowRecipientsService.store);
  const updateFlowRecipient = useService(FlowRecipientsService.update);
  const deleteFlowRecipient = useService(FlowRecipientsService.delete);
  const storeFlowRecipientType = useService(FlowRecipientTypesService.store);

  const pagination = usePagination({ totalData: getAllFlowRecipients.totalData });

  const [selectedKey, setSelectedKey] = React.useState(null);
  const [filterValues, setFilterValues] = React.useState({ search: '' });
  const [layout, setLayout] = React.useState('card');

  const fetchFlowRecipientTypesCallBack = React.useCallback(() => {
    fetchFlowRecipientTypes({
      page: 1,
      perPage: 999999,
      flowId: flowId
    });
  }, [fetchFlowRecipientTypes, flowId]);

  const fetchFlowRecipientsCallBack = React.useCallback(() => {
    fetchFlowRecipients({
      page: pagination.page,
      perPage: pagination.perPage,
      flowNodeRecipentTypeId: selectedKey,
      search: filterValues.search
    });
  }, [fetchFlowRecipients, filterValues.search, pagination.page, pagination.perPage, selectedKey]);

  React.useEffect(() => {
    fetchFlowRecipientTypesCallBack();
  }, [fetchFlowRecipientTypesCallBack]);

  const flowRecipientTypes = React.useMemo(() => {
    return getAllFlowRecipientTypes.data ?? [];
  }, [getAllFlowRecipientTypes.data]);

  React.useEffect(() => {
    if (flowRecipientTypes.length > 0 && !selectedKey) {
      setSelectedKey(flowRecipientTypes[0].id);
    }
  }, [flowRecipientTypes, selectedKey]);

  React.useEffect(() => {
    if (selectedKey) {
      fetchFlowRecipientsCallBack();
    }
  }, [fetchFlowRecipientsCallBack, selectedKey]);

  const flowRecipients = getAllFlowRecipients.data ?? [];

  const handleCreate = () => {
    modal.create({
      title: `Tambah ${Modul.FLOW_RECIPIENTS}`,
      formFields: flowRecipientFormFields(),
      onSubmit: async (values) => {
        const { message, isSuccess } = await storeFlowRecipient.execute({ ...values, id_flow_recipient_type: selectedKey });
        if (isSuccess) {
          success('Berhasil', message);
          fetchFlowRecipientsCallBack();
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };

  const handleUpdate = (record) => {
    modal.edit({
      title: `Edit ${Modul.FLOW_RECIPIENTS}`,
      data: record,
      formFields: flowRecipientFormFields(),
      onSubmit: async (values) => {
        const { message, isSuccess } = await updateFlowRecipient.execute(record.id, { ...values });
        if (isSuccess) {
          success('Berhasil', message);
          fetchFlowRecipientsCallBack();
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };

  const handleDelete = (record) => {
    modal.delete.default({
      title: `Delete ${Modul.FLOW_RECIPIENTS}`,
      onSubmit: async (values) => {
        const { message, isSuccess } = await deleteFlowRecipient.execute(record.id, values);
        if (isSuccess) {
          success('Berhasil', message);
          fetchFlowRecipientsCallBack();
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };

  const column = [
    {
      title: 'Nama',
      dataIndex: 'nama',
      sorter: (a, b) => a.nama.length - b.nama.length,
      searchable: true
    },
    {
      title: 'Number',
      dataIndex: 'nomor',
      sorter: (a, b) => a.nomor.length - b.nomor.length,
      searchable: true
    },
    {
      title: 'Tipe Recipient',
      dataIndex: ['id_tipe_recipient', 'nama'],
      sorter: (a, b) => a.id_tipe_recipient.nama.length - b.id_tipe_recipient.nama.length,
      searchable: true
    },
    {
      title: 'Aksi',
      render: (_, record) => (
        <Space size="small">
          <Button
            icon={<EditOutlined />}
            variant="outlined"
            color="primary"
            onClick={() => {
              handleUpdate(record);
            }}
          />
          <Button
            icon={<DeleteOutlined />}
            variant="outlined"
            color="danger"
            onClick={() => {
              handleDelete(record);
            }}
          />
        </Space>
      )
    }
  ];

  return (
    <Card>
      <Typography.Title level={5} style={{ margin: 0 }}>
        Data Recipan Flow
      </Typography.Title>
      <Typography.Text>lorem ipsum dolor sit amet</Typography.Text>
      {/* {(getAllFlowRecipientTypes.isLoading || getAllFlowRecipients.isLoading) ? (
                <Skeleton active className="mt-6" />
            ) : ( */}
      <div className="mt-6 grid grid-cols-12 items-start gap-4">
        {getAllFlowRecipientTypes.isLoading ? (
          <Skeleton active className="col-span-3" />
        ) : (
          <div className="col-span-3">
            <Menu
              items={flowRecipientTypes.map((item) => ({
                key: item.id,
                label: item.nama
              }))}
              selectedKeys={selectedKey ? [selectedKey] : []}
              onClick={({ key }) => setSelectedKey(key)}
            />
            <div className="mt-2 px-2">
              <Button
                variant="dashed"
                color="primary"
                size="large"
                className="w-full"
                icon={<PlusOutlined />}
                onClick={() => {
                  modal.create({
                    title: `Tambah ${Modul.FLOW_RECIPIENTTYPES}`,
                    formFields: flowRecipientTypeFormFields(),
                    onSubmit: async (values) => {
                      const { message, isSuccess } = await storeFlowRecipientType.execute({
                        ...values,
                        id_flow: flowId,
                        slug: toSlug(values.nama)
                      });
                      if (isSuccess) {
                        success('Berhasil', message);
                        fetchFlowRecipientTypesCallBack();
                      } else {
                        error('Gagal', message);
                      }
                      return isSuccess;
                    }
                  });
                }}
              >
                Tambah
              </Button>
            </div>
          </div>
        )}
        <div className="col-span-9 grid grid-cols-12 items-start gap-4">
          <div className="col-span-12 flex items-end">
            <div className="inline-flex items-center gap-x-2">
              <Input.Search
                allowClear
                placeholder="Cari recipient"
                onSearch={(values) => {
                  setFilterValues({ ...filterValues, search: values });
                }}
              />
              <Button disabled={!selectedKey} shape="round" icon={<PlusOutlined />} color="primary" variant="outlined" onClick={handleCreate}>
                Tambah
              </Button>
              <Radio.Group value={layout} onChange={(e) => setLayout(e.target.value)} className="w-full">
                <Radio.Button value="table">
                  <TableOutlined />
                </Radio.Button>
                <Radio.Button value="card">
                  <GroupOutlined />
                </Radio.Button>
              </Radio.Group>
            </div>
          </div>
          {getAllFlowRecipients.isLoading ? (
            <Skeleton active className="col-span-12" />
          ) : (
            <>
              {layout === 'card' && (
                <>
                  {flowRecipients.map((item, index) => (
                    <Popover
                      placement="bottom"
                      key={item.id}
                      content={
                        <div className="inline-flex items-center gap-x-2">
                          <Tooltip title="Hapus">
                            <Button icon={<DeleteOutlined />} size="small" variant="outlined" color="danger" shape="round" onClick={() => handleDelete(item)} />
                          </Tooltip>
                          <Tooltip title="Edit">
                            <Button icon={<EditOutlined />} size="small" variant="outlined" color="primary" shape="round" onClick={() => handleUpdate(item)} />
                          </Tooltip>
                        </div>
                      }
                    >
                      <Card className="col-span-4" hoverable>
                        <div className="inline-flex items-center gap-x-4">
                          <Avatar size="large" src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${index}`} />
                          <div className="flex flex-col">
                            <Typography.Title level={5} style={{ margin: 0 }}>
                              {item.nama}
                            </Typography.Title>
                            <small>{item.nomor}</small>
                          </div>
                        </div>
                      </Card>
                    </Popover>
                  ))}

                  <div className="col-span-12">
                    <Pagination current={pagination.page} total={pagination.totalData} onChange={pagination.onChange} pageSize={pagination.perPage} />
                  </div>
                </>
              )}

              {layout === 'table' && (
                <div className="col-span-12">
                  <DataTable data={flowRecipients} columns={column} loading={getAllFlowRecipients.isLoading} pagination={pagination} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {/* )} */}
    </Card>
  );
};

export default FlowRecipients;
