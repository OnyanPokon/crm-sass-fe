/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import { Handle, Position } from 'reactflow';
import { RobotOutlined, LoginOutlined, ExportOutlined, DeleteOutlined, InfoOutlined, CheckCircleOutlined, FlagOutlined, EditOutlined, NodeExpandOutlined } from '@ant-design/icons';
import { Button, Card, Descriptions, Drawer, Form, Input, Popover, Tabs, Tooltip } from 'antd';
import { useCrudModal, useNotification, useService } from '@/hooks';
import { FlowNodesService, FlowNodeTypesService } from '@/services';
import { useFlowStore } from '@/store/flow.store';
import React from 'react';

import { useForm } from 'antd/es/form/Form';
import { mapFlowNodesToReactFlowNodes } from '@/utils/mapFlowNodesToReactFlowNodes';
import { FlowNodes as FlowNodeModel } from '@/models';
import PhoneNodeFormFields from '@/pages/dashboard/Flows/NodeFormFields/PhoneNodeFormFields';
import FilterNodeFormFields from '@/pages/dashboard/Flows/NodeFormFields/FilterNodeFormFields';
import ConditionsFormFields from '@/pages/dashboard/Flows/NodeFormFields/ConditionsFormFields';
import KnowledgeNodeFormFields from '@/pages/dashboard/Flows/NodeFormFields/KnowledgeNodeFormFields';
import RecipientTypeNodeFormFields from '@/pages/dashboard/Flows/NodeFormFields/RecipientTypeNodeFormFields';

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
  },
  classification: {
    color: 'border-red-500',
    icon: <NodeExpandOutlined />
  }
};

export default function BaseNode({ data }) {
  const { updateNodeData } = useFlowStore();
  const deleteFlowNode = useService(FlowNodesService.delete);
  const updateFlowNode = useService(FlowNodesService.update);
  const { execute: fetchFlowNodeTypes, ...getAllFlowNodeTypes } = useService(FlowNodeTypesService.getAll);

  React.useEffect(() => {
    fetchFlowNodeTypes();
  }, [fetchFlowNodeTypes]);

  const { removeNode, nodes } = useFlowStore();
  const modal = useCrudModal();
  const { success, error } = useNotification();
  const meta = NODE_META[data.nodeType] || {};

  const FlowNodeTypes = React.useMemo(() => {
    return getAllFlowNodeTypes.data ?? [];
  }, [getAllFlowNodeTypes.data]);

  const flowNodeTypeMap = React.useMemo(() => {
    return Object.fromEntries(FlowNodeTypes.map((type) => [type.id, type]));
  }, [FlowNodeTypes]);

  // Use nodes from store directly instead of fetching from API inside each node
  const flowNodes = React.useMemo(() => {
    return nodes.map((n) => ({
      id: n.id,
      nama: n.data.title,
      id_flow_node_type: n.data.nodeTypeId,
      opsi: n.data.options
    }));
  }, [nodes]);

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
        const { message, isSuccess } = await deleteFlowNode.execute(data.id);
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

  // const renderOptionValue = (value) => {
  //   if (typeof value === 'string') {
  //     return value;
  //   }

  //   if (Array.isArray(value)) {
  //     return (
  //       <ul className="flex flex-col gap-y-2">
  //         {value.map((item, idx) => (
  //           <li key={idx} className="inline-flex items-start gap-x-2">
  //             <CheckCircleOutlined className="mt-1.5 text-green-500" />
  //             {item}
  //           </li>
  //         ))}
  //       </ul>
  //     );
  //   }

  //   if (typeof value === 'object' && value !== null) {
  //     return Object.entries(value).map(([key, arr]) => (
  //       <div key={key} className="mb-3">
  //         <div className="mb-1 font-medium">{key}</div>
  //         <ul className="flex flex-col gap-y-2">
  //           {arr.map((item, idx) => (
  //             <li key={idx} className="inline-flex items-center gap-x-2">
  //               <CheckCircleOutlined className="text-green-500" />
  //               {item}
  //             </li>
  //           ))}
  //         </ul>
  //         <hr className="my-2" />
  //       </div>
  //     ));
  //   }

  //   return null;
  // };

  const handleUpdateNode = async (nodeId, values) => {
    const deepCleanObject = (obj) => {
      if (Array.isArray(obj)) {
        return obj.filter((v) => v !== undefined && v !== null);
      }

      if (obj && typeof obj === 'object') {
        return Object.fromEntries(
          Object.entries(obj)
            .map(([key, value]) => [key, deepCleanObject(value)])
            .filter(([_, value]) => {
              if (value === undefined || value === null) return false;
              if (Array.isArray(value) && value.length === 0) return false;
              if (typeof value === 'object' && Object.keys(value).length === 0) return false;
              return true;
            })
        );
      }

      return obj;
    };

    const {
      isSuccess,
      message,
      data: updateData
    } = await updateFlowNode.execute(nodeId, {
      nama: values.nama,
      id_flow_node_type: data.nodeTypeId,
      opsi: deepCleanObject(values)
    });

    if (isSuccess) {
      success('Berhasil', message);
      updateNodeData(data.id, {
        title: values.nama,
        options: deepCleanObject(values)
      });
      modal.close();
    } else {
      error('Gagal', message);
    }
    return isSuccess;
  };

  console.log(data);

  return (
    <Popover
      trigger={'click'}
      placement="bottom"
      content={
        <div className="inline-flex items-center gap-x-2">
          <Tooltip title="Hapus">
            <Button icon={<DeleteOutlined />} size="small" variant="outlined" color="danger" shape="round" onClick={handleDeleteFlow} />
          </Tooltip>
          <Tooltip title="Info">
            <Button icon={<InfoOutlined />} size="small" variant="outlined" color="primary" shape="round" onClick={showDrawer} />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              icon={<EditOutlined />}
              size="small"
              variant="outlined"
              color="primary"
              shape="round"
              onClick={() => {
                modal.show.paragraph({
                  data: {
                    title: {
                      text: data.title,
                      level: 5
                    },
                    content: (
                      <Form
                        key={data.id}
                        layout="vertical"
                        initialValues={{
                          nama: data.title,
                          ...(data.options ?? {})
                        }}
                        onFinish={(values) => handleUpdateNode(data.id, values)}
                      >
                        <Form.Item
                          label="Nama node"
                          name={'nama'}
                          className="m-0"
                          rules={[
                            {
                              required: true,
                              message: `Nama node harus diisi`
                            }
                          ]}
                        >
                          <Input placeholder="Masukan Nama Node" size="large" />
                        </Form.Item>
                        <Tabs>
                          {(data.nodeType === 'wa_input' || data.nodeType === 'wa_output') && (
                            <>
                              <Tabs.TabPane tab="Phone" key="phone">
                                <PhoneNodeFormFields />
                              </Tabs.TabPane>
                              <Tabs.TabPane tab="filter" key="filter">
                                <FilterNodeFormFields />
                              </Tabs.TabPane>
                            </>
                          )}
                          {data.nodeType === 'if' && (
                            <>
                              <Tabs.TabPane tab="phone" key="phone">
                                <PhoneNodeFormFields />
                              </Tabs.TabPane>
                              <Tabs.TabPane tab="Kondisi" key="kondisi">
                                <ConditionsFormFields data={flowNodes} />
                              </Tabs.TabPane>
                            </>
                          )}
                          {data.nodeType === 'ai' && (
                            <>
                              <Tabs.TabPane tab="AI" key="ai">
                                <KnowledgeNodeFormFields />
                                <Form.Item name="phone_ids" hidden initialValue={['']}>
                                  <Input type="hidden" />
                                </Form.Item>
                              </Tabs.TabPane>
                            </>
                          )}
                          {data.nodeType === 'classification' && (
                            <>
                              <Tabs.TabPane tab="Tipe Recipan Flow" key="flow_recipient_type">
                                <RecipientTypeNodeFormFields />
                              </Tabs.TabPane>
                              <Tabs.TabPane tab="Phone" key="phone">
                                <PhoneNodeFormFields />
                              </Tabs.TabPane>
                            </>
                          )}
                        </Tabs>
                        <Form.Item className="mt-8">
                          <Button variant="outlined" color="primary" className="w-fit" htmlType="submit">
                            Edit
                          </Button>
                        </Form.Item>
                      </Form>
                    )
                  }
                });
              }}
            />
          </Tooltip>
        </div>
      }
    >
      <div className={`w-fit rounded-xl border-2 bg-white p-4 shadow-md ${meta.color} relative`}>
        <div className="flex flex-col gap-y-2">
          <div className="flex items-center gap-2 font-semibold">
            {meta.icon}
            {data.title}
          </div>
          <small>Tipe node : {data.nodeType}</small>
        </div>

        {data.nodeType !== 'wa_input' && (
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
        )}
        {data.nodeType !== 'wa_output' && (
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
        )}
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
              {/* {data.options &&
                Object.entries(data.options).map(([key, value]) => (
                  <>
                    <Descriptions.Item key={key} label={key}>
                      {renderOptionValue(value)}
                    </Descriptions.Item>
                  </>
                ))} */}
            </Descriptions>
          </Card>
        </div>
      </Drawer>
    </Popover>
  );
}
