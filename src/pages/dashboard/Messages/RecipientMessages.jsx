import { DataTable, PageExplanation } from '@/components';
import Modul from '@/constants/Modul';
import { DeleteOutlined, EditOutlined, GroupOutlined, ReloadOutlined, TableOutlined } from '@ant-design/icons';
import { Avatar, Badge, Button, Card, Input, Popover, Radio, Skeleton, Space, Tag, Typography } from 'antd';
import React from 'react';
import { useParams } from 'react-router-dom';
import { useService } from '@/hooks';
import { MessagesService } from '@/services';
import dateFormatter from '@/utils/dateFormatter';

const RecipientMessages = () => {
  const [layout, setLayout] = React.useState('card');
  const [query, setQuery] = React.useState('');
  const { messageId } = useParams();
  const { execute: fetchStatus, ...broadcastStatus } = useService(MessagesService.getBroadcastStatus);

  React.useEffect(() => {
    if (!messageId) return;
    fetchStatus(messageId);
  }, [fetchStatus, messageId]);

  const recipients = React.useMemo(() => {
    const data = broadcastStatus.data?.recipients ?? [];
    if (!query) return data;
    const q = query.toLowerCase();
    return data.filter((r) => r.number?.toLowerCase().includes(q));
  }, [broadcastStatus.data, query]);

  const column = [
    {
      title: 'Phone Number',
      dataIndex: 'number',
      sorter: (a, b) => a.number.length - b.number.length,
      searchable: true
    },
    {
      title: 'Processed',
      dataIndex: 'processed',
      searchable: false
    },
    {
      title: 'Success',
      dataIndex: 'success',
      searchable: false
    },
    {
      title: 'Failed',
      dataIndex: 'failed',
      searchable: false
    },
    {
      title: 'Pending',
      dataIndex: 'pending',
      searchable: false
    },
    {
      title: 'Status',
      dataIndex: 'done',
      searchable: false,
      render: (value) => (value ? <Tag color="green">Done</Tag> : <Tag color="blue">Processing</Tag>)
    },
    {
      title: 'Last Update',
      dataIndex: 'lastAt',
      searchable: false,
      render: (value) => (value ? dateFormatter(value) : '-')
    },
    {
      title: 'Action',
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
      <PageExplanation title={Modul.RECIPIENT_MESSAGES} subTitle="View broadcast overview and recipients delivery status." />
      <Card
        title={
          <div className="col-span-12 flex flex-wrap items-end justify-between gap-2">
            <div className="inline-flex items-center gap-x-2">
              <Input.Search
                allowClear
                placeholder="Search recipient by phone number"
                onSearch={(v) => setQuery(v)}
                onChange={(e) => {
                  if (e.target.value === '') setQuery('');
                }}
              />
              <Radio.Group value={layout} onChange={(e) => setLayout(e.target.value)} className="w-full">
                <Radio.Button value="table">
                  <TableOutlined />
                </Radio.Button>
                <Radio.Button value="card">
                  <GroupOutlined />
                </Radio.Button>
              </Radio.Group>
            </div>
            <div className="inline-flex items-center gap-x-2">
              <Button icon={<ReloadOutlined />} onClick={() => messageId && fetchStatus(messageId)} loading={broadcastStatus.isLoading}>
                Refresh
              </Button>
            </div>
          </div>
        }
      >
        <Skeleton active loading={broadcastStatus.isLoading}>
          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
            <Card>
              <div className="flex flex-col">
                <small className="text-gray-500">Total Targets</small>
                <Typography.Title level={5} style={{ margin: 0 }}>
                  {broadcastStatus.data?.totalTargets ?? 0}
                </Typography.Title>
              </div>
            </Card>
            <Card>
              <div className="flex flex-col">
                <small className="text-gray-500">Processed</small>
                <Typography.Title level={5} style={{ margin: 0 }}>
                  {broadcastStatus.data?.processed ?? 0}
                </Typography.Title>
              </div>
            </Card>
            <Card>
              <div className="flex flex-col">
                <small className="text-gray-500">Success</small>
                <Typography.Title level={5} style={{ margin: 0 }}>
                  {broadcastStatus.data?.success ?? 0}
                </Typography.Title>
              </div>
            </Card>
            <Card>
              <div className="flex flex-col">
                <small className="text-gray-500">Failed</small>
                <Typography.Title level={5} style={{ margin: 0 }}>
                  {broadcastStatus.data?.failed ?? 0}
                </Typography.Title>
              </div>
            </Card>
            <Card>
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <small className="text-gray-500">Pending</small>
                  <Typography.Title level={5} style={{ margin: 0 }}>
                    {broadcastStatus.data?.pending ?? 0}
                  </Typography.Title>
                </div>
                <Badge color={(broadcastStatus.data?.done && 'green') || 'blue'} text={broadcastStatus.data?.done ? 'Done' : 'Processing'} />
              </div>
            </Card>
          </div>
        </Skeleton>

        <div className="col-span-12 grid grid-cols-12 items-start gap-4">
          {layout === 'card' && (
            <>
              {recipients.map((item) => (
                <Popover
                  placement="bottom"
                  key={item.recipientId}
                  content={
                    <div className="inline-flex items-center gap-x-2">
                      <Tag color={item.done ? 'green' : 'blue'}>{item.done ? 'Done' : 'Processing'}</Tag>
                      <Tag color="default">Processed: {item.processed}</Tag>
                      <Tag color="success">Success: {item.success}</Tag>
                      <Tag color="error">Failed: {item.failed}</Tag>
                      <Tag color="warning">Pending: {item.pending}</Tag>
                    </div>
                  }
                >
                  <Card className="col-span-12 md:col-span-4 lg:col-span-3" hoverable>
                    <div className="inline-flex w-full items-center justify-between gap-x-4">
                      <div className="inline-flex items-center gap-x-4">
                        <Avatar size="large" src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${item.recipientId}`} />
                        <div className="flex flex-col">
                          <Typography.Title level={5} style={{ margin: 0 }}>
                            {item.number}
                          </Typography.Title>
                          <small className="text-gray-500">{item.lastAt ? dateFormatter(item.lastAt) : '-'}</small>
                        </div>
                      </div>
                      <Tag color={item.done ? 'green' : 'blue'}>{item.done ? 'Done' : 'Processing'}</Tag>
                    </div>
                  </Card>
                </Popover>
              ))}

              {(!broadcastStatus.data || recipients.length === 0) && !broadcastStatus.isLoading && (
                <Card className="col-span-12">
                  <div className="flex items-center justify-center py-8">
                    <small className="text-gray-500">No recipients to display</small>
                  </div>
                </Card>
              )}
            </>
          )}

          {layout === 'table' && (
            <div className="col-span-12">
              <DataTable data={recipients} columns={column} loading={broadcastStatus.isLoading} />
            </div>
          )}
        </div>
      </Card>
    </>
  );
};

export default RecipientMessages;
