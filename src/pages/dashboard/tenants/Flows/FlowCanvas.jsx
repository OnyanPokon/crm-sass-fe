/* eslint-disable no-unused-vars */
import ReactFlow, { Background, Controls } from 'reactflow';
import 'reactflow/dist/style.css';

import { useFlowStore } from '@/store/flow.store';
import { Badge, Button, Card, FloatButton, Form, Input, Menu, Modal, Tabs, Typography } from 'antd';
import { InfoOutlined, MenuOutlined, PlusOutlined } from '@ant-design/icons';
import React from 'react';
import { BaseNode } from '@/components';
import { useCrudModal, useNotification, useService } from '@/hooks';
import { FlowNodesService, FlowNodeTypesService, FlowsService } from '@/services';
import { useParams } from 'react-router-dom';
import { mapFlowNodesToEdges, mapFlowNodesToReactFlowNodes } from '@/utils/mapFlowNodesToReactFlowNodes';
import { FlowNodes as FlowNodeModel } from '@/models';
import DeletableEdge from '@/components/dashboard/Flow/DeleteAbleEdge';
import { formatDateTime } from '@/utils/dateFormatter';
import PhoneNodeFormFields from './NodeFormFields/PhoneNodeFormFields';
import FilterNodeFormFields from './NodeFormFields/FilterNodeFormFields';
import RecipientTypeNodeFormFields from './NodeFormFields/RecipientTypeNodeFormFields';
import ConditionsFormFields from './NodeFormFields/ConditionsFormFields';
import { useForm } from 'antd/es/form/Form';
import TextArea from 'antd/es/input/TextArea';
import PromtFormFields from './NodeFormFields/PromtFormFields';

const nodeTypes = {
  base: BaseNode
};

const edgeTypes = {
  deletable: DeletableEdge
};

export default function FlowCanvas() {
  const { nodes, edges, onNodesChange, onEdgesChange, addEdgeLocal, addNode, loadFlow, reset } = useFlowStore();
  const { flowId } = useParams();
  const { success, error } = useNotification();
  const crudModal = useCrudModal();
  const [form] = useForm();

  const [activeMenuKey, setActiveMenuKey] = React.useState('wa_input');
  const [modal, setModal] = React.useState({ open: false, modalData: null });

  const { execute, ...getAllFlowNodeTypes } = useService(FlowNodeTypesService.getAll);
  const { execute: fetchDetailFlows, ...getAllDetailFlows } = useService(FlowsService.getById);
  const { execute: fetchFlowNodes, ...getAllFlowNodes } = useService(FlowNodesService.getAllByFlowId);
  const storeFlowNodes = useService(FlowNodesService.store);
  const updateFlowNode = useService(FlowNodesService.update);

  const fetchFlows = React.useCallback(() => {
    execute();
  }, [execute]);

  React.useEffect(() => {
    fetchFlows();
    fetchDetailFlows(flowId);
    fetchFlowNodes({ id: flowId });
  }, [fetchDetailFlows, fetchFlowNodes, fetchFlows, flowId]);

  const FlowNodeTypes = React.useMemo(() => {
    return getAllFlowNodeTypes.data ?? [];
  }, [getAllFlowNodeTypes.data]);

  React.useEffect(() => {
    if (!activeMenuKey && FlowNodeTypes.length > 0) {
      setActiveMenuKey(FlowNodeTypes[0].tipe);
    }
  }, [FlowNodeTypes, activeMenuKey]);

  const activeMenuData = React.useMemo(() => {
    return FlowNodeTypes.find((item) => item.tipe === activeMenuKey) ?? null;
  }, [FlowNodeTypes, activeMenuKey]);

  const detailFlow = getAllDetailFlows.data ?? {};

  const flowNodes = React.useMemo(() => {
    return getAllFlowNodes.data ?? [];
  }, [getAllFlowNodes.data]);

  const flowNodeTypeMap = React.useMemo(() => {
    return Object.fromEntries(FlowNodeTypes.map((type) => [type.id, type]));
  }, [FlowNodeTypes]);

  const handleDeleteEdge = React.useCallback(
    async ({ edgeId, target }) => {
      const res = await updateFlowNode.execute(target, {
        id_flow_node: null
      });

      if (!res.isSuccess) {
        error('Gagal', res.message);
        return;
      }

      onEdgesChange([
        {
          id: edgeId,
          type: 'remove'
        }
      ]);

      success('Berhasil', 'Koneksi berhasil diputus');
    },
    [updateFlowNode, onEdgesChange, success, error]
  );

  const isFlowLoadedRef = React.useRef(false);

  React.useEffect(() => {
    if (isFlowLoadedRef.current || !flowNodes.length || !FlowNodeTypes.length) return;

    const rfNodes = mapFlowNodesToReactFlowNodes(flowNodes, flowNodeTypeMap);

    const rfEdges = mapFlowNodesToEdges(flowNodes, handleDeleteEdge);

    loadFlow({
      nodes: rfNodes,
      edges: rfEdges
    });

    isFlowLoadedRef.current = true;
  }, [flowNodes, FlowNodeTypes, flowNodeTypeMap, loadFlow, handleDeleteEdge]);

  React.useEffect(() => {
    isFlowLoadedRef.current = false;
  }, [flowId]);

  React.useEffect(() => {
    reset();

    fetchFlows();
    fetchDetailFlows(flowId);
    fetchFlowNodes({ id: flowId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowId]);

  const handleAddToCanvas = async (type, values) => {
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

    const res = await storeFlowNodes.execute({
      nama: values.nama,
      id_flow: flowId,
      id_flow_node: null,
      id_flow_node_type: type.id,
      opsi: deepCleanObject(values),
      posisi: { x: 100, y: 100 }
    });

    if (!res.isSuccess) {
      error('Gagal', res.message);
      return false;
    }

    const createdNode = FlowNodeModel.fromApiData(res.data);

    const rfNode = mapFlowNodesToReactFlowNodes(createdNode, flowNodeTypeMap)[0];

    addNode(rfNode);

    setModal({ open: false, modalData: null });
    fetchFlowNodes({ id: flowId });
    form.resetFields();
    success('Berhasil', res.message);

    return true;
  };

  const onConnectHandler = React.useCallback(
    async (params) => {
      const { source, target } = params;
      if (!source || !target) return;

      const res = await updateFlowNode.execute(target, {
        id_flow_node: source
      });

      if (!res.isSuccess) return;

      addEdgeLocal({
        id: `e-${source}-${target}`,
        source,
        target,
        type: 'deletable',
        animated: true,
        data: {
          target,
          onDelete: handleDeleteEdge
        }
      });
    },
    [updateFlowNode, addEdgeLocal, handleDeleteEdge]
  );

  return (
    <div className="relative h-full flex-1">
      <Card className="absolute z-[98] w-fit max-w-sm">
        <Typography.Title level={5}>Flow Canvas {detailFlow.nama}</Typography.Title>
        <Typography.Text className="text-xs">Buat dan kelola alur otomatisasi Anda dengan mudah menggunakan Flow Canvas kami yang intuitif.</Typography.Text>
      </Card>
      <FloatButton
        onClick={() => {
          setModal({ open: true, modalData: null });
        }}
        style={{ insetBlockEnd: 100, insetInlineEnd: 32 }}
        icon={<PlusOutlined />}
        type="primary"
      />
      <FloatButton
        onClick={() => {
          crudModal.show.description({
            title: 'Flow Detail',
            data: [
              {
                key: 'nama',
                label: `Nama Flow`,
                children: detailFlow.nama
              },
              {
                key: 'deskripsi',
                label: `Deskripsi Flow`,
                children: detailFlow.deskripsi
              },
              {
                key: 'is_active',
                label: `Status Flow`,
                children: (() => {
                  let status;
                  switch (detailFlow.is_active) {
                    case true:
                      status = <Badge status="processing" text="Aktif" />;
                      break;
                    case false:
                      status = <Badge status="error" text="Non Aktif" />;
                      break;
                  }
                  return status;
                })()
              },
              {
                key: 'waktu_mulai',
                label: `Waktu mulai eksekusi Flow`,
                children: formatDateTime(detailFlow.waktu_mulai)
              },
              {
                key: 'waktu_selesai',
                label: `Waktu selesai eksekusi Flow`,
                children: formatDateTime(detailFlow.waktu_selesai)
              }
            ]
          });
        }}
        icon={<InfoOutlined />}
        type="default"
        style={{ insetBlockEnd: 150, insetInlineEnd: 32 }}
      />
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnectHandler} edgeTypes={edgeTypes}>
        <Background gap={12} />
        <Controls />
      </ReactFlow>
      <Modal open={modal.open} onCancel={() => setModal({ open: false, modalData: null })} footer={null} title="Tambah Node Baru" width={800}>
        <div className="mt-4 grid w-full grid-cols-6 gap-x-5">
          <div className="col-span-2 w-full">
            <Menu
              selectedKeys={[activeMenuKey]}
              onClick={({ key }) => {
                setActiveMenuKey(key);
                form.resetFields();
              }}
              items={FlowNodeTypes.map((item) => ({ key: item.tipe, icon: <MenuOutlined />, label: item.nama }))}
            />
          </div>
          <div className="col-span-4 w-full">
            {activeMenuData && (
              <Card className="mb-4">
                <div className="flex flex-col">
                  <Typography.Title level={5}>{activeMenuData.nama} Node</Typography.Title>
                  <Typography.Text className="mb-4 text-xs">{activeMenuData.deskripsi}</Typography.Text>
                  <Form form={form} layout="vertical" onFinish={(values) => handleAddToCanvas(activeMenuData, values)}>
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
                      {(activeMenuData.tipe === 'wa_input' || activeMenuData.tipe === 'wa_output') && (
                        <>
                          <Tabs.TabPane tab="Phone" key="phone">
                            <PhoneNodeFormFields />
                          </Tabs.TabPane>
                          <Tabs.TabPane tab="filter" key="filter">
                            <FilterNodeFormFields />
                          </Tabs.TabPane>
                          <Tabs.TabPane tab="Tipe Recipan" key="tipe_recipient">
                            <RecipientTypeNodeFormFields />
                          </Tabs.TabPane>
                        </>
                      )}
                      {activeMenuData.tipe === 'if' && (
                        <>
                          <Tabs.TabPane tab="phone" key="phone">
                            <PhoneNodeFormFields />
                          </Tabs.TabPane>
                          <Tabs.TabPane tab="Kondisi" key="kondisi">
                            <ConditionsFormFields data={flowNodes} />
                          </Tabs.TabPane>
                        </>
                      )}
                      {activeMenuData.tipe === 'ai' && (
                        <>
                          <Tabs.TabPane tab="phone" key="phone">
                            <PhoneNodeFormFields />
                          </Tabs.TabPane>
                          <Tabs.TabPane tab="AI" key="ai">
                            <PromtFormFields />
                          </Tabs.TabPane>
                        </>
                      )}
                    </Tabs>
                    <Form.Item className="mt-8">
                      <Button variant="outlined" color="primary" className="w-fit" htmlType="submit">
                        Tambah Pada Canvas
                      </Button>
                    </Form.Item>
                  </Form>
                </div>
              </Card>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
