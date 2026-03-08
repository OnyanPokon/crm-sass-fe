import { DataTable, DataTableHeader, PageExplanation } from '@/components';
import Modul from '@/constants/Modul';
import { Card, Space, Button, List } from 'antd';
import { RecipientTypes as RecipientTypeModel } from '@/models';
import { InputType } from '@/constants';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { KnowledgesService } from '@/services';
import { DeleteOutlined, EditOutlined, FileOutlined, PaperClipOutlined, UploadOutlined } from '@ant-design/icons';
import React from 'react';

const RecipientTypes = () => {
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const storeKnowledge = useService(KnowledgesService.store);
  const updateKnowledge = useService(KnowledgesService.update);
  const addFilesKnowledge = useService(KnowledgesService.addFiles);
  const getFilesKnowledge = useService(KnowledgesService.getFiles);
  const deleteKnowledgeFile = useService(KnowledgesService.deleteFile);
  const { execute, ...getAllKnowledges } = useService(KnowledgesService.getAll);
  // const storeRecipientTypes = useService(RecipientTypesService.store);
  // const updateRecipientTypes = useService(RecipientTypesService.update);
  // const deleteRecipientTypes = useService(RecipientTypesService.delete);
  // const [filterValues, setFilterValues] = useState({ search: '' });
  const pagination = usePagination({ totalData: getAllKnowledges.totalData });

  const fetchKnowledges = React.useCallback(() => {
    execute({
      page: pagination.page,
      perPage: pagination.perPage
    });
  }, [execute, pagination.page, pagination.perPage]);

  React.useEffect(() => {
    fetchKnowledges();
  }, [fetchKnowledges]);

  const knowledges = getAllKnowledges.data ?? [];

  const column = [
    {
      title: 'Title',
      dataIndex: 'title',
      sorter: (a, b) => a.title.length - b.title.length,
      searchable: true
    },
    {
      title: 'Prompt',
      dataIndex: 'prompt',
      sorter: (a, b) => (a.prompt || '').length - (b.prompt || '').length,
      searchable: true
    },
    {
      title: 'Files',
      dataIndex: 'files',
      sorter: (a, b) => (a.files?.length || 0) - (b.files?.length || 0),
      searchable: false,
      render: (_, record) => (record.files ? record.files.length : 0)
    },
    {
      title: 'Aksi',
      render: (_, record) => (
        <Space size="small">
          <Button
            icon={<EditOutlined />}
            shape="circle"
            variant="outlined"
            color="primary"
            onClick={() => {
              modal.edit({
                title: `Edit ${Modul.KNOWLEDGES}`,
                data: record,
                formFields: [
                  {
                    label: 'Title',
                    name: 'title',
                    type: InputType.TEXT,
                    rules: [{ required: true, message: 'Title harus diisi' }]
                  },
                  {
                    label: 'Prompt',
                    name: 'prompt',
                    type: InputType.LONGTEXT,
                    rules: [{ required: true, message: 'Prompt harus diisi' }]
                  }
                ],
                onSubmit: async (values) => {
                  const { message, isSuccess } = await updateKnowledge.execute(record.id, values);
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchKnowledges({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error('Gagal', message);
                  }
                  return isSuccess;
                }
              });
            }}
          />
          <Button
            icon={<UploadOutlined />}
            shape="circle"
            variant="outlined"
            color="primary"
            onClick={() => {
              modal.create({
                title: `Tambah File`,
                formFields: [
                  {
                    label: 'Files',
                    name: 'files',
                    type: InputType.UPLOAD,
                    max: 10,
                    beforeUpload: () => false,
                    accept: ['.pdf', '.txt', '.doc', '.docx', '.md'],
                    extra: { multiple: true }
                  }
                ],
                onSubmit: async (values) => {
                  const files = (values.files?.fileList ?? []).map((f) => f.originFileObj).filter(Boolean);
                  const { message, isSuccess } = await addFilesKnowledge.execute(record.id, files);
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchKnowledges({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error('Gagal', message);
                  }
                  return isSuccess;
                }
              });
            }}
          />
          <Button
            icon={<PaperClipOutlined />}
            shape="circle"
            variant="outlined"
            color="primary"
            loading={getAllKnowledges.isLoading}
            onClick={async () => {
              const { data, isSuccess, message } = await getFilesKnowledge.execute(record.id);
              if (!isSuccess) {
                error('Gagal', message);
                return;
              }
              const files = data ?? [];
              modal.show.paragraph({
                data: {
                  title: {
                    text: `Files - ${record.title}`,
                    level: 5
                  },
                  content: (
                    <List
                      itemLayout="horizontal"
                      dataSource={files}
                      renderItem={(item) => (
                        <List.Item
                          actions={[
                            <Button
                              key="delete-file"
                              icon={<DeleteOutlined />}
                              onClick={async () => {
                                const { message, isSuccess } = await deleteKnowledgeFile.execute(item.id);
                                if (isSuccess) {
                                  success('Berhasil', message);
                                  await getFilesKnowledge.execute(record.id);
                                } else {
                                  error('Gagal', message);
                                }
                                return isSuccess;
                              }}
                            />
                          ]}
                        >
                          <List.Item.Meta avatar={<FileOutlined />} title={item.filename || item.originalName || item.path || '-'} />
                        </List.Item>
                      )}
                    />
                  )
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
      title: `Tambah ${Modul.KNOWLEDGES}`,
      formFields: [
        {
          label: 'Title',
          name: 'title',
          type: InputType.TEXT,
          rules: [{ required: true, message: 'Title harus diisi' }]
        },
        {
          label: 'Prompt',
          name: 'prompt',
          type: InputType.LONGTEXT,
          rules: [{ required: true, message: 'Prompt harus diisi' }]
        }
      ],
      onSubmit: async (values) => {
        const { message, isSuccess } = await storeKnowledge.execute({ title: values.title, prompt: values.prompt });
        if (isSuccess) {
          success('Berhasil', message);
          fetchKnowledges({ page: pagination.page, perPage: pagination.perPage });
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };

  const onImport = () => {};

  return (
    <>
      <PageExplanation title={Modul.KNOWLEDGES} subTitle="Kelola tipe penerima pesan untuk mengelompokkan recipient seperti customer, lead, reseller, atau partner." />
      <Card title={<DataTableHeader onStore={onCreate} modul={Modul.KNOWLEDGES} model={RecipientTypeModel} onImport={onImport} />}>
        {/* <Skeleton loading={getAllKnowledges.isLoading}> */}
        <div className="w-full max-w-full overflow-x-auto">
          <DataTable data={knowledges} columns={column} loading={getAllKnowledges.isLoading} pagination={pagination} />
        </div>
        {/* </Skeleton> */}
      </Card>
    </>
  );
};

export default RecipientTypes;
