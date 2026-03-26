import { DataTable, PageExplanation } from '@/components';
import Modul from '@/constants/Modul';
import { GroupOutlined, InfoOutlined, ReloadOutlined, TableOutlined } from '@ant-design/icons';
import { Avatar, Button, Card, Input, Radio, Space, Tag, Typography } from 'antd';
import React from 'react';
import { useParams } from 'react-router-dom';
import { useCrudModal, useService } from '@/hooks';
import { BroadcastsService } from '@/services';
import dateFormatter from '@/utils/dateFormatter';

const RecipientMessages = () => {
  const modal = useCrudModal();
  const [layout, setLayout] = React.useState('card');
  const [query, setQuery] = React.useState('');
  const { messageId } = useParams();
  const { execute: fetchStatus, ...broadcastStatus } = useService(BroadcastsService.getBroadcastStatus);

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

  const readModalDetail = (record) => {
    modal.show.description({
      title: 'Recipient Details',
      data: [
        {
          label: 'Phone Number',
          children: record.number
        },
        {
          label: 'Processed Message',
          children: record.processed
        },
        {
          label: 'Success Message',
          children: record.success
        },
        {
          label: 'Failed Message',
          children: record.failed
        },
        {
          label: 'Pending Message',
          children: record.pending
        },
        {
          label: 'Status',
          children: record.done ? 'Done' : 'Processing'
        }
      ]
    });
  };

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
      render: (_, record) => (
        <Space size="small">
          <Button
            icon={<InfoOutlined />}
            variant="outlined"
            color="primary"
            shape="circle"
            onClick={() => {
              readModalDetail(record);
            }}
          />
        </Space>
      )
    }
  ];

  return (
    <>
      <PageExplanation
        title={Modul.RECIPIENT_MESSAGES}
        subTitle="View broadcast overview and recipients delivery status."
        pageSummaryData={[
          {
            label: 'Total Targets',
            value: broadcastStatus.data?.totalTargets ?? 0
          },
          {
            label: 'Processed',
            value: broadcastStatus.data?.processed ?? 0
          },
          {
            label: 'Success',
            value: broadcastStatus.data?.success ?? 0
          },
          {
            label: 'Failed',
            value: broadcastStatus.data?.failed ?? 0
          },
          {
            label: 'Pending',
            value: broadcastStatus.data?.pending ?? 0
          },
          {
            label: 'Status',
            value: broadcastStatus.data?.done ? 'Done' : 'Processing'
          }
        ]}
      />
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
        <div className="col-span-12 grid grid-cols-12 items-start gap-4">
          {layout === 'card' && (
            <>
              {recipients.map((item) => (
                <Card key={item.id} className="col-span-12 md:col-span-4 lg:col-span-3" hoverable onClick={() => readModalDetail(item)}>
                  <div className="inline-flex w-full items-center justify-between gap-x-4">
                    <div className="inline-flex items-center gap-x-4">
                      <Avatar size="large" src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${item.recipientId}`} />
                      <div className="flex flex-col gap-y-2">
                        <Tag className="w-fit" color={item.done ? 'green' : 'blue'}>
                          {item.done ? 'Done' : 'Processing'}
                        </Tag>
                        <Typography.Title level={5} style={{ margin: 0 }}>
                          {item.number}
                        </Typography.Title>
                        <small className="text-gray-500">{item.lastAt ? dateFormatter(item.lastAt) : '-'}</small>
                      </div>
                    </div>
                  </div>
                </Card>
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
