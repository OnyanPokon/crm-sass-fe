import { DataTable, PageExplanation } from '@/components';
import Modul from '@/constants/Modul';
import { DatabaseOutlined, GroupOutlined, InfoOutlined, ReloadOutlined, TableOutlined } from '@ant-design/icons';
import { Avatar, Button, Card, Image, Input, Radio, Space, Tag, Typography } from 'antd';
import React from 'react';
import { useParams } from 'react-router-dom';
import { useCrudModal, useService } from '@/hooks';
import { BroadcastsService } from '@/services';
import dateFormatter from '@/utils/dateFormatter';
import strings from '@/utils/strings';
import { useNavigate } from 'react-router-dom';

const RecipientMessages = () => {
  const modal = useCrudModal();
  const navigate = useNavigate();
  const [layout, setLayout] = React.useState('card');
  const [query, setQuery] = React.useState('');
  const { messageId } = useParams();
  const { execute: fetchDetail, ...broadcastDetail } = useService(BroadcastsService.getDetail);

  React.useEffect(() => {
    if (!messageId) return;
    fetchDetail(messageId);
  }, [fetchDetail, messageId]);

  const summary = broadcastDetail.data?.summary;
  const displayGroups = React.useMemo(() => {
    const data = broadcastDetail.data?.groups ?? [];
    if (!query) return data;
    const q = query.toLowerCase();
    return data.filter((g) => g.chatId?.toLowerCase().includes(q));
  }, [broadcastDetail.data, query]);

  const readModalDetail = (group) => {
    const number = group.chatId?.split('@')[0];
    const renderBubble = (msg) => {
      const time = msg.createdAt ? dateFormatter(msg.createdAt) : '-';
      const statusText = (msg.status || '').toUpperCase();
      const type = (msg.type || '').toLowerCase();
      const textContent = msg.payload?.extendedTextMessage?.text || msg.payload?.text || msg.payload?.caption || '';
      const imgData = msg.payload?.file?.data;
      const imgSrc = imgData ? `data:image/*;base64,${imgData}` : undefined;

      return (
        <div key={msg.id} className="flex w-full flex-col gap-y-1">
          <div className="w-fit max-w-[80%] rounded-2xl bg-blue-500 px-3 py-2 text-xs text-white shadow">
            {type === 'image' && imgSrc ? (
              <div className="flex flex-col gap-y-2">
                <Image width={240} src={imgSrc} />
                {textContent && <div className="whitespace-pre-line text-xs text-white">{textContent}</div>}
              </div>
            ) : (
              <div className="whitespace-pre-line">{textContent || `${type.toUpperCase()} message`}</div>
            )}
          </div>
          <div className="inline-flex items-center gap-x-2 text-[10px] text-gray-500">
            <span>{time}</span>
            <span>•</span>
            <span>{statusText}</span>
          </div>
        </div>
      );
    };

    modal.show.paragraph({
      data: {
        content: (
          <div className="flex max-h-[70vh] flex-col gap-y-3 overflow-y-auto p-2">
            <div className="mb-2 text-xs text-gray-500">Chat: {number}</div>
            {group.messages?.map((m) => renderBubble(m))}
            {!group.messages?.length && <div className="text-center text-xs text-gray-400">No messages</div>}
          </div>
        )
      }
    });
  };

  const column = [
    {
      title: strings('phones'),
      dataIndex: 'chatId',
      sorter: (a, b) => a.chatId.length - b.chatId.length,
      searchable: true
    },
    {
      title: strings('status'),
      dataIndex: 'messages',
      render: (value) => {
        const statuses = Array.isArray(value) ? value.map((m) => m.status?.toUpperCase()).join(', ') : '-';
        return <Tag>{statuses}</Tag>;
      },
      searchable: false
    },
    {
      title: strings('created_at') || 'Created At',
      dataIndex: 'messages',
      render: (value) => {
        const latest = Array.isArray(value) ? value[value.length - 1]?.createdAt : undefined;
        return latest ? dateFormatter(latest) : '-';
      },
      searchable: false
    },
    {
      title: strings('updated_at') || 'Updated At',
      dataIndex: 'messages',
      searchable: false,
      render: (value) => {
        const latest = Array.isArray(value) ? value[value.length - 1]?.updatedAt : undefined;
        return latest ? dateFormatter(latest) : '-';
      }
    },
    {
      title: strings('action'),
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
          { label: 'Pending', value: summary?.pending ?? 0 },
          { label: 'Sent', value: summary?.sent ?? 0 },
          { label: 'Success', value: summary?.success ?? 0 },
          { label: 'Failed', value: summary?.failed ?? 0 }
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
              <Button icon={<DatabaseOutlined />} onClick={() => navigate(`/dashboard/template-messages/${broadcastDetail.data?.templateMessageId}`)} />
              <Button icon={<ReloadOutlined />} onClick={() => messageId && fetchDetail(messageId)} loading={broadcastDetail.isLoading}>
                Refresh
              </Button>
            </div>
          </div>
        }
      >
        <div className="col-span-12 grid grid-cols-12 items-start gap-4">
          {layout === 'card' && (
            <>
              {displayGroups.map((item) => (
                <Card key={item.chatId} className="col-span-12 md:col-span-4 lg:col-span-3" hoverable onClick={() => readModalDetail(item)}>
                  <div className="inline-flex w-full items-center justify-between gap-x-4">
                    <div className="inline-flex items-center gap-x-4">
                      <Avatar size="large" src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${item.chatId}`} />
                      <div className="flex flex-col gap-y-2">
                        <Tag className="w-fit" color="blue">
                          Group
                        </Tag>
                        <Typography.Title level={5} style={{ margin: 0 }}>
                          {item.chatId?.split('@')[0]}
                        </Typography.Title>
                        <small className="text-gray-500">{item.messages?.length ?? 0} messages</small>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}

              {(!broadcastDetail.data || displayGroups.length === 0) && !broadcastDetail.isLoading && (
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
              <DataTable data={displayGroups} columns={column} loading={broadcastDetail.isLoading} />
            </div>
          )}
        </div>
      </Card>
    </>
  );
};

export default RecipientMessages;
