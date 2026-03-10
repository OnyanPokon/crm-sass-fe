import { DataTable, DataTableHeader, PageExplanation, PageSkeleton } from '@/components';
import Modul from '@/constants/Modul';
import { InputType } from '@/constants';
import { useCrudModal, useNotification, usePagination, useService } from '@/hooks';
import { ProductsService } from '@/services';
import { DeleteOutlined, EditOutlined, PaperClipOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Card, Image, Space } from 'antd';
import React from 'react';

const Products = () => {
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const { execute, ...getAllProducts } = useService(ProductsService.getAll);
  const storeProduct = useService(ProductsService.store);
  const updateProduct = useService(ProductsService.update);
  const addImagesProduct = useService(ProductsService.addImages);
  const getImagesProduct = useService(ProductsService.getImages);
  const deleteImageProduct = useService(ProductsService.deleteImage);

  const pagination = usePagination({ totalData: getAllProducts.totalData });

  const fetchProducts = React.useCallback(() => {
    execute({
      page: pagination.page,
      perPage: pagination.perPage
    });
  }, [execute, pagination.page, pagination.perPage]);

  React.useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const products = getAllProducts.data ?? [];

  const column = [
    {
      title: 'Name',
      dataIndex: 'name',
      searchable: true,
      sorter: (a, b) => a.name.length - b.name.length
    },
    {
      title: 'Price',
      dataIndex: 'price',
      searchable: true,
      sorter: (a, b) => String(a.price).length - String(b.price).length
    },
    {
      title: 'Link',
      dataIndex: 'link',
      searchable: true
    },
    {
      title: 'Images',
      dataIndex: 'images',
      searchable: false,
      render: (_, record) => (record.images ? record.images.length : 0)
    },
    {
      title: 'Action',
      render: (_, record) => (
        <Space size="small">
          <Button
            icon={<EditOutlined />}
            shape="circle"
            variant="outlined"
            color="primary"
            onClick={() => {
              modal.edit({
                title: `Edit ${Modul.PRODUCTS || 'Product'}`,
                data: record,
                formFields: [
                  { label: 'Name', name: 'name', type: InputType.TEXT, rules: [{ required: true, message: 'Name is required' }] },
                  { label: 'Price', name: 'price', type: InputType.NUMBER, rules: [{ required: true, message: 'Price is required' }] },
                  { label: 'Link', name: 'link', type: InputType.TEXT },
                  { label: 'Description', name: 'desc', type: InputType.LONGTEXT }
                ],
                onSubmit: async (values) => {
                  const payload = { ...values };
                  const { message, isSuccess } = await updateProduct.execute(record.id, payload);
                  if (isSuccess) {
                    success('Success', message);
                    fetchProducts({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error('Failed', message);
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
                title: 'Add Images',
                formFields: [
                  {
                    label: 'Images',
                    name: 'files',
                    type: InputType.UPLOAD,
                    max: 10,
                    beforeUpload: () => false,
                    accept: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'],
                    extra: { multiple: true }
                  }
                ],
                onSubmit: async (values) => {
                  const files = (values.files?.fileList ?? []).map((f) => f.originFileObj).filter(Boolean);
                  const { message, isSuccess } = await addImagesProduct.execute(record.id, files);
                  if (isSuccess) {
                    success('Success', message);
                    fetchProducts({ page: pagination.page, perPage: pagination.perPage });
                  } else {
                    error('Failed', message);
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
            onClick={async () => {
              const { data, isSuccess, message } = await getImagesProduct.execute(record.id);
              if (!isSuccess) {
                error('Failed', message);
                return;
              }
              const images = data ?? [];
              const columns = [
                {
                  title: 'Preview',
                  dataIndex: 'preview',
                  render: (_, rec) => {
                    const url = rec.url || rec.path || rec.file || rec.location || rec.src;
                    if (!url) return '-';
                    return <Image src={url} alt={rec.name || 'image'} width={80} height={80} style={{ objectFit: 'cover', borderRadius: 6 }} />;
                  }
                },
                { title: 'ID', dataIndex: 'id' },
                { title: 'Name', dataIndex: 'name', render: (value, rec) => value || rec.filename || rec.originalName || rec.path || '-' },
                {
                  title: 'Action',
                  render: (_, rec) => (
                    <Button
                      icon={<DeleteOutlined />}
                      danger
                      variant="outlined"
                      onClick={async () => {
                        const { message, isSuccess } = await deleteImageProduct.execute(record.id, rec.id);
                        if (isSuccess) {
                          success('Success', message);
                          modal.close();
                          fetchProducts({ page: pagination.page, perPage: pagination.perPage });
                        } else {
                          error('Failed', message);
                        }
                      }}
                    />
                  )
                }
              ];
              modal.show.table({ title: `Images - ${record.name}`, data: images, columns });
            }}
          />
        </Space>
      )
    }
  ];

  const onCreate = () => {
    modal.create({
      title: `Add ${Modul.PRODUCTS || 'Product'}`,
      formFields: [
        { label: 'Name', name: 'name', type: InputType.TEXT, rules: [{ required: true, message: 'Name is required' }] },
        { label: 'Price', name: 'price', type: InputType.NUMBER, rules: [{ required: true, message: 'Price is required' }] },
        { label: 'Link', name: 'link', type: InputType.TEXT },
        { label: 'Description', name: 'desc', type: InputType.LONGTEXT }
      ],
      onSubmit: async (values) => {
        const payload = { ...values };
        const { message, isSuccess } = await storeProduct.execute(payload);
        if (isSuccess) {
          success('Success', message);
          fetchProducts({ page: pagination.page, perPage: pagination.perPage });
        } else {
          error('Failed', message);
        }
        return isSuccess;
      }
    });
  };

  const onImport = () => {};

  if (getAllProducts.isLoading) {
    return <PageSkeleton />;
  }

  return (
    <>
      <PageExplanation title={Modul.PRODUCTS || 'Products'} subTitle="Manage products and images for your catalog." />
      <Card title={<DataTableHeader onStore={onCreate} modul={Modul.PRODUCTS || 'Products'} onImport={onImport} />}>
        <div className="w-full max-w-full overflow-x-auto">
          <DataTable data={products} columns={column} loading={getAllProducts.isLoading} pagination={pagination} />
        </div>
      </Card>
    </>
  );
};

export default Products;
