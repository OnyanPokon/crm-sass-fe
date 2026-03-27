import { DataTable, DataTableHeader, PageExplanation, PageSkeleton } from '@/components';
import Modul from '@/constants/Modul';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Button, Card, Space } from 'antd';
import { recipientTypesFormFields } from './FormFields';
import { RecipientTypesService } from '@/services';
import React, { useState } from 'react';
import { RecipientTypes as RecipientTypeModel } from '@/models';
import * as XLSX from 'xlsx';
import { InputType } from '@/constants';

const RecipientTypes = () => {
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute, ...getAllRecipientTypes } = useService(RecipientTypesService.getAll);
  const storeRecipientTypes = useService(RecipientTypesService.store);
  const bulkRecipientTypes = useService(RecipientTypesService.bulk);
  const updateRecipientTypes = useService(RecipientTypesService.update);
  const deleteRecipientTypes = useService(RecipientTypesService.delete);
  const [filterValues, setFilterValues] = useState({ search: '' });
  const pagination = usePagination({ totalData: getAllRecipientTypes.totalData });

  const fetchRecipientTypes = React.useCallback(() => {
    execute({
      page: pagination.page,
      perPage: pagination.perPage,
      search: filterValues.search
    });
  }, [execute, filterValues.search, pagination.page, pagination.perPage]);

  React.useEffect(() => {
    fetchRecipientTypes();
  }, [fetchRecipientTypes]);

  const recipientTypes = getAllRecipientTypes.data ?? [];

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
                data: record,
                formFields: recipientTypesFormFields(),
                onSubmit: async (values) => {
                  const { message, isSuccess } = await updateRecipientTypes.execute(record.id, { ...values });
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchRecipientTypes({ page: pagination.page, perPage: pagination.perPage });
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
                  const { message, isSuccess } = await deleteRecipientTypes.execute(record.id, values);
                  if (isSuccess) {
                    success('Berhasil', message);
                    fetchRecipientTypes({ page: pagination.page, perPage: pagination.perPage });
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
          label: `File ${Modul.RECIPIENTTYPES} `,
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
      title: `Import ${Modul.RECIPIENTTYPES} `,
      onSubmit: async (values) => {
        try {
          const file = values.file.file;

          const json = await readExcel(file);

          const { message, isSuccess } = await bulkRecipientTypes.execute({
            data: json
          });

          if (isSuccess) {
            fetchRecipientTypes();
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

  if (getAllRecipientTypes.isLoading) {
    return <PageSkeleton />;
  }

  return (
    <>
      <PageExplanation title={Modul.RECIPIENTTYPES} subTitle="Kelola tipe penerima pesan untuk mengelompokkan recipient seperti customer, lead, reseller, atau partner." />
      <Card
        title={
          <DataTableHeader
            onStore={onCreate}
            modul={Modul.RECIPIENTTYPES}
            model={RecipientTypeModel}
            onSearch={(values) => setFilterValues({ ...filterValues, search: values })}
            onImport={{ templateFile: 'recipient_type.xlsx', importHandler: onImport }}
          />
        }
      >
        <div className="w-full max-w-full overflow-x-auto">
          <DataTable data={recipientTypes} columns={column} pagination={pagination} />
        </div>
      </Card>
    </>
  );
};

export default RecipientTypes;
