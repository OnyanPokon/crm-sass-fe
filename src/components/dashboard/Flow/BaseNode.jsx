/* eslint-disable react/prop-types */
import { Handle, Position } from 'reactflow';
import { RobotOutlined, LoginOutlined, ExportOutlined, DeleteOutlined, InfoOutlined, CheckCircleOutlined, FlagOutlined } from '@ant-design/icons';
import { Button, Card, Descriptions, Drawer, Popover, Tooltip } from 'antd';
import { useCrudModal, useNotification, useService } from '@/hooks';
import { FlowNodesService } from '@/services';
import { useFlowStore } from '@/store/flow.store';
import React from 'react';

const NODE_META = {
  ai: {
    color: 'border-purple-500',
    icon: <RobotOutlined />
  },
  wa_input: {
    color: 'border-blue-500',
    icon: <LoginOutlined />
  },
  wa_output: {
    color: 'border-green-500',
    icon: <ExportOutlined />
  },
  if: {
    color: 'border-yellow-500',
    icon: <FlagOutlined />
  }
};

export default function BaseNode({ data }) {
  const deleteNode = useService(FlowNodesService.delete);
  const { removeNode } = useFlowStore();
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const meta = NODE_META[data.nodeType] || {};

  const [open, setOpen] = React.useState(false);

  const showDrawer = () => {
    setOpen(true);
  };

  const onClose = () => {
    setOpen(false);
  };

  const handleDeleteFlow = () => {
    modal.delete.default({
      title: `Delete Flow Node`,
      onSubmit: async () => {
        const { message, isSuccess } = await deleteNode.execute(data.id);
        if (isSuccess) {
          removeNode(data.id);
          success('Berhasil', message);
        } else {
          error('Gagal', message);
        }
        return isSuccess;
      }
    });
  };

  const renderOptionValue = (value) => {
    if (typeof value === 'string') {
      return value;
    }

    if (Array.isArray(value)) {
      return (
        <ul className="flex flex-col gap-y-2">
          {value.map((item, idx) => (
            <li key={idx} className="inline-flex items-start gap-x-2">
              <CheckCircleOutlined className="mt-1.5 text-green-500" />
              {item}
            </li>
          ))}
        </ul>
      );
    }

    if (typeof value === 'object' && value !== null) {
      return Object.entries(value).map(([key, arr]) => (
        <div key={key} className="mb-3">
          <div className="mb-1 font-medium">{key}</div>
          <ul className="flex flex-col gap-y-2">
            {arr.map((item, idx) => (
              <li key={idx} className="inline-flex items-center gap-x-2">
                <CheckCircleOutlined className="text-green-500" />
                {item}
              </li>
            ))}
          </ul>
          <hr className="my-2" />
        </div>
      ));
    }

    return null;
  };

  return (
    <Popover
      trigger={'click'}
      placement="bottom"
      content={
        <div className="inline-flex items-center gap-x-2">
          <Tooltip title="Hapus">
            <Button icon={<DeleteOutlined />} size="small" variant="outlined" color="danger" shape="round" onClick={handleDeleteFlow} />
          </Tooltip>
          <Tooltip title="Edit">
            <Button icon={<InfoOutlined />} size="small" variant="outlined" color="primary" shape="round" onClick={showDrawer} />
          </Tooltip>
        </div>
      }
    >
      <div className={`w-fit rounded-xl border-2 bg-white p-4 shadow-md ${meta.color} relative`}>
        <div className="flex items-center gap-2 font-semibold">
          {meta.icon}
          {data.title}
        </div>
        <Handle
          type="target"
          position={Position.Left}
          style={{
            width: 10,
            height: 10,
            background: '#555',
            borderRadius: 2,
            left: '-7px'
          }}
        />

        <Handle
          type="source"
          position={Position.Right}
          style={{
            width: 10,
            height: 10,
            background: '#555',
            borderRadius: 2,
            right: '-7px'
          }}
        />
      </div>

      <Drawer width={600} title={data.title} closable={{ 'aria-label': 'Close Button' }} onClose={onClose} open={open}>
        <div className="flex flex-col gap-y-2">
          <Card title="Visual">
            <div className={`w-full rounded-xl border-2 bg-white p-4 shadow-md ${meta.color} relative`}>
              <div className="mb-2 flex items-center gap-2 font-semibold">
                {meta.icon}
                {data.title}
              </div>

              <p className="text-sm text-gray-500">{data.description}</p>
            </div>
          </Card>
          <Card title="Atribut">
            <Descriptions size="small" column={1} bordered>
              <Descriptions.Item label="Nama">{data.title}</Descriptions.Item>
              <Descriptions.Item label="Deskripsi">{data.description}</Descriptions.Item>
              <Descriptions.Item label="Tipe">{data.nodeType}</Descriptions.Item>
              {data.options &&
                Object.entries(data.options).map(([key, value]) => (
                  <Descriptions.Item key={key} label={key}>
                    {renderOptionValue(value)}
                  </Descriptions.Item>
                ))}
            </Descriptions>
          </Card>
        </div>
      </Drawer>
    </Popover>
  );
}
