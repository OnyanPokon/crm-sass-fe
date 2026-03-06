import { DataTable, PageExplanation } from '@/components';
import Modul from '@/constants/Modul';
import { DeleteOutlined, EditOutlined, GroupOutlined, PlusOutlined, TableOutlined } from '@ant-design/icons';
import { Avatar, Button, Card, Input, Popover, Radio, Space, Tooltip, Typography } from 'antd';
import React from 'react';

const RecipientMessages = () => {
  const [layout, setLayout] = React.useState('card');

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
      render: () => (
        <Space size="small">
          <Button
            icon={<EditOutlined />}
            variant="outlined"
            color="primary"
            // onClick={() => {
            //     handleUpdate(record);
            // }}
          />
          <Button
            icon={<DeleteOutlined />}
            variant="outlined"
            color="danger"
            // onClick={() => {
            //     handleDelete(record);
            // }}
          />
        </Space>
      )
    }
  ];

  return (
    <>
      <PageExplanation title={Modul.RECIPIENT_MESSAGES} subTitle="Kelola kampanye pesan siaran dan promosikan informasi penting ke banyak penerima sekaligus." />
      <Card
        title={
          <div className="col-span-12 flex items-end">
            <div className="inline-flex items-center gap-x-2">
              <Input.Search
                allowClear
                placeholder="Cari recipient"
                // onSearch={(values) => {
                //     setFilterValues({ ...filterValues, search: values });
                // }}
              />
              <Button shape="round" icon={<PlusOutlined />} color="primary" variant="outlined">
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
        }
      >
        <div className="col-span-12 grid grid-cols-12 items-start gap-4">
          {/* {getAllFlowRecipients.isLoading ? (
                    <Skeleton active className="col-span-12" />
                ) : (
                    <> */}
          {layout === 'card' && (
            <>
              {/* {flowRecipients.map((item, index) => ( */}
              <Popover
                placement="bottom"
                // key={item.id}
                content={
                  <div className="inline-flex items-center gap-x-2">
                    <Tooltip title="Hapus">
                      <Button icon={<DeleteOutlined />} size="small" variant="outlined" color="danger" shape="round" />
                    </Tooltip>
                    <Tooltip title="Edit">
                      <Button icon={<EditOutlined />} size="small" variant="outlined" color="primary" shape="round" />
                    </Tooltip>
                  </div>
                }
              >
                <Card className="col-span-3" hoverable>
                  <div className="inline-flex items-center gap-x-4">
                    <Avatar size="large" src={`https://api.dicebear.com/7.x/miniavs/svg?seed=1`} />
                    <div className="flex flex-col">
                      <Typography.Title level={5} style={{ margin: 0 }}>
                        Andrian Saleh
                      </Typography.Title>
                      <small>08123456789</small>
                    </div>
                  </div>
                </Card>
              </Popover>
              {/* ))} */}

              {/* <div className="col-span-12">
                            <Pagination current={pagination.page} total={pagination.totalData} onChange={pagination.onChange} pageSize={pagination.perPage} />
                        </div> */}
            </>
          )}

          {layout === 'table' && (
            <div className="col-span-12">
              <DataTable data={[]} columns={column} />
            </div>
          )}
          {/* </>
                )} */}
        </div>
      </Card>
    </>
  );
};

export default RecipientMessages;
