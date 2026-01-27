/* eslint-disable react/prop-types */
// BaseNode.jsx
import { Handle, Position } from 'reactflow';
import { RobotOutlined, LoginOutlined, ExportOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useCrudModal, useNotification, useService } from '@/hooks';
import { FlowNodesService } from '@/services';
import { useFlowStore } from '@/store/flow.store';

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
  }
};

export default function BaseNode({ data }) {
  const deleteNode = useService(FlowNodesService.delete);
  const { removeNode } = useFlowStore();
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const meta = NODE_META[data.nodeType] || {};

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

  return (
    <div className={`w-56 rounded-xl border-2 bg-white p-4 shadow-md ${meta.color} relative`}>
      <Button className="absolute right-4" variant="outlined" color="danger" size="small" icon={<DeleteOutlined />} onClick={handleDeleteFlow} />
      <div className="mb-2 flex items-center gap-2 font-semibold">
        {meta.icon}
        {data.title}
      </div>

      <p className="text-sm text-gray-500">{data.description}</p>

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
  );
}
