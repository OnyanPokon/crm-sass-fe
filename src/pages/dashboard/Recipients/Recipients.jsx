import { DataTable, DataTableHeader, PageExplanation, PageSkeleton } from '@/components';
import Modul from '@/constants/Modul';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { CheckCircleFilled, CopyOutlined, DeleteOutlined, EditOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { Button, Card, List, Popover, Skeleton, Space } from 'antd';
import React from 'react';
import { toSlug } from '@/utils/toSlug';
import { RecipientsService, RecipientTypesService } from '@/services';
import { recipientsFormFields, recipientTypesFormFields } from './FormFields';
import { InputType } from '@/constants';
import * as XLSX from 'xlsx';

const Recipients = () => {
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute, ...getAllRecipients } = useService(RecipientsService.getAll);
  const { execute: fetchRecipientTypes, ...getAllRecipientTypes } = useService(RecipientTypesService.getAll);
  const storeRecipientTypes = useService(RecipientTypesService.store);
  const bulkRecipient = useService(RecipientsService.bulk);
  const storeRecipient = useService(RecipientsService.store);
  const updateRecipient = useService(RecipientsService.update);
  const deleteRecipient = useService(RecipientsService.delete);
  const getTemplate = useService(RecipientsService.getTemplate);
  const [filterValues, setFilterValues] = React.useState({ search: '' });
  const pagination = usePagination({ totalData: getAllRecipients.totalData });

  const fetchRecipients = React.useCallback(() => {
    execute({
      page: pagination.page,
      perPage: pagination.perPage,
      search: filterValues.search
    });
  }, [execute, filterValues.search, pagination.page, pagination.perPage]);

  React.useEffect(() => {
    fetchRecipients();
    fetchRecipientTypes({});
  }, [fetchRecipientTypes, fetchRecipients]);

  const recipient = getAllRecipients.data ?? [];
  const recipientTypes = getAllRecipientTypes.data ?? [];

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
            shape="circle"
            variant="outlined"
            color="primary"
            onClick={() => {
              modal.edit({
                title: `Edit ${Modul.RECIPIENTTYPES}`,
                data: { ...record, id_tipe_recipient: record.id_tipe_recipient.id },
                formFields: recipientsFormFields({ options: { recipientTypes: recipientTypes } }),
                onSubmit: async (values) => {
                  const { message, isSuccess } = await updateRecipient.execute(record.id, { ...values, slug: toSlug(values.nama) });
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchRecipients({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error('Gagal', message);
                  }
                  return isSuccess;
                }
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
                title: `Delete ${Modul.RECIPIENTTYPES}`,
                onSubmit: async (values) => {
                  const { message, isSuccess } = await deleteRecipient.execute(record.id, values);
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchRecipients({ page: pagination.page, perPage: pagination.perPage });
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
      title: `Tambah ${Modul.RECIPIENTTYPES}`,
      formFields: recipientsFormFields({ options: { recipientTypes: recipientTypes } }),
      onSubmit: async (values) => {
        const { message, isSuccess } = await storeRecipient.execute({ ...values, slug: toSlug(values.nama) });
        if (isSuccess) {
          success('Berhasil', message);
          fetchRecipients({ page: pagination.page, perPage: pagination.perPage });
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };

  const onCreateReciepentType = () => {
    modal.create({
      title: `Tambah ${Modul.RECIPIENTTYPES}`,
      formFields: recipientTypesFormFields(),
      onSubmit: async (values) => {
        const { message, isSuccess } = await storeRecipientTypes.execute({ ...values });
        if (isSuccess) {
          success('Berhasil', message);
          fetchRecipientTypes({ page: pagination.page, perPage: pagination.perPage });
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };

  const readExcel = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.readAsArrayBuffer(file);

      reader.onload = (e) => {
        try {
          const buffer = e.target.result;

          const workbook = XLSX.read(buffer, { type: 'array' });

          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];

          const json = XLSX.utils.sheet_to_json(sheet);

          resolve(json);
        } catch (err) {
          reject(err);
          error('Gagal', 'Gagal Membaca file');
        }
      };

      reader.onerror = reject;
    });
  };

  const onImport = () => {
    modal.create({
      formFields: [
        {
          label: `File ${Modul.RECIPIENTS} `,
          name: 'file',
          type: InputType.UPLOAD,
          max: 1,
          beforeUpload: () => {
            return false;
          },
          getFileList: (data) => {
            return [
              {
                url: data?.file,
                name: data?.name
              }
            ];
          },
          accept: ['.xlsx'],
          rules: [{ required: true, message: 'File import harus diisi' }]
        }
      ],
      title: `Import ${Modul.RECIPIENTS} `,
      onSubmit: async (values) => {
        try {
          const file = values.file.file;

          const json = await readExcel(file);

          const { message, isSuccess } = await bulkRecipient.execute({
            data: json
          });

          if (isSuccess) {
            fetchRecipients();
            success('Berhasil', message);
          } else {
            error('Gagal', message);
          }

          return isSuccess;
          // eslint-disable-next-line no-unused-vars
        } catch (err) {
          error('Error', 'Gagal membaca file Excel');
          return false;
        }
      }
    });
  };

  const onDownloadTemplate = async () => {
    const { data, isSuccess } = await getTemplate.execute();
    if (!isSuccess || !data) {
      error('Gagal', 'Gagal mengunduh template');
      return;
    }
    const link = document.createElement('a');
    link.href = data;
    link.setAttribute('download', 'recipient_template.xlsx');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    success('Berhasil', 'Template berhasil diunduh');
  };

  if (getAllRecipients.isLoading) {
    return <PageSkeleton />;
  }

  return (
    <>
      <PageExplanation title={Modul.RECIPIENTS} subTitle="Kelola daftar penerima pesan untuk kebutuhan broadcast dan komunikasi." />
      <div className="grid w-full grid-cols-12 gap-4">
        <Card
          title={<DataTableHeader onStore={onCreate} modul={Modul.RECIPIENTS} onSearch={(values) => setFilterValues({ ...filterValues, search: values })} onImport={{ templateHandler: onDownloadTemplate, importHandler: onImport }} />}
          className="col-span-8 w-full"
        >
          <Skeleton loading={getAllRecipients.isLoading}>
            <div className="w-full max-w-full overflow-x-auto">
              <DataTable data={recipient} columns={column} loading={getAllRecipients.isLoading} pagination={pagination} />
            </div>
          </Skeleton>
        </Card>
        <Card title={<DataTableHeader onStore={onCreateReciepentType} modul={Modul.RECIPIENTTYPES} />} className="col-span-4 h-fit w-full">
          <Skeleton loading={getAllRecipientTypes.isLoading}>
            <div className="w-full max-w-full overflow-x-auto">
              <List
                size="small"
                bordered
                dataSource={recipientTypes}
                renderItem={(item) => (
                  <List.Item>
                    <div className="inline-flex w-full items-center justify-between">
                      <div className="inline-flex w-full items-center gap-x-2">
                        <CheckCircleFilled className="me-2 text-green-500" />
                        {item.nama}
                      </div>
                      <Popover
                        title={item.nama}
                        content={
                          <div className="flex flex-col gap-y-2">
                            <span>{item.deskripsi}</span>
                            <Button
                              icon={<CopyOutlined />}
                              variant="filled"
                              color="primary"
                              onClick={() => {
                                navigator.clipboard.writeText(item.id);
                                success('Berhasil', 'Id berhasil disalin');
                              }}
                            >
                              Salin Id
                            </Button>
                          </div>
                        }
                      >
                        <Button className="w-full" icon={<InfoCircleOutlined />} variant="filled" color="primary" />
                      </Popover>
                    </div>
                  </List.Item>
                )}
              />
            </div>
          </Skeleton>
        </Card>
      </div>
    </>
  );
};

export default Recipients;
