/* eslint-disable no-unused-vars */
import ReactFlow, { Background, Controls } from 'reactflow';
import 'reactflow/dist/style.css';

import { useFlowStore } from '@/store/flow.store';
import { Badge, Button, Card, FloatButton, Form, Input, Menu, Modal, Spin, Tabs, Typography } from 'antd';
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
import PromtFormFields from './NodeFormFields/PromtFormFields';
import KnowledgeNodeFormFields from './NodeFormFields/KnowledgeNodeFormFields';
import RecipientTypeFormFields from './NodeFormFields/RecipientTypeFormFields';

const nodeTypes = {
  base: BaseNode
};

const edgeTypes = {
  deletable: DeletableEdge
};

export default function FlowCanvas() {
  const nodes = useFlowStore((s) => s.nodes);
  const edges = useFlowStore((s) => s.edges);
  const onNodesChange = useFlowStore((s) => s.onNodesChange);
  const onEdgesChange = useFlowStore((s) => s.onEdgesChange);
  const addEdgeLocal = useFlowStore((s) => s.addEdgeLocal);
  const addNode = useFlowStore((s) => s.addNode);
  const loadFlow = useFlowStore((s) => s.loadFlow);
  const reset = useFlowStore((s) => s.reset);

  const { flowId } = useParams();
  const { success, error } = useNotification();
  const crudModal = useCrudModal();

  const [form] = useForm();
  const [modal, setModal] = React.useState({ open: false, modalData: null });
  const [activeMenuKey, setActiveMenuKey] = React.useState(null);
  const [isLoadingFlow, setIsLoadingFlow] = React.useState(true);

  const { execute: fetchNodeTypes, data: nodeTypesData } = useService(FlowNodeTypesService.getAll);
  const { execute: fetchDetailFlow, data: detailFlow } = useService(FlowsService.getById);
  const { execute: fetchFlowNodes, data: flowNodesData } = useService(FlowNodesService.getAllByFlowId);

  const storeFlowNodes = useService(FlowNodesService.store);
  const updateFlowNode = useService(FlowNodesService.update);

  const FlowNodeTypes = React.useMemo(() => nodeTypesData ?? [], [nodeTypesData]);

  const flowNodeTypeMap = React.useMemo(() => Object.fromEntries(FlowNodeTypes.map((t) => [t.id, t])), [FlowNodeTypes]);

  const activeMenuData = React.useMemo(() => FlowNodeTypes.find((i) => i.tipe === activeMenuKey) ?? null, [FlowNodeTypes, activeMenuKey]);

  const flowNodes = React.useMemo(() => flowNodesData ?? [], [flowNodesData]);

  React.useEffect(() => {
    if (!activeMenuKey && FlowNodeTypes.length) {
      setActiveMenuKey(FlowNodeTypes[0].tipe);
    }
  }, [FlowNodeTypes, activeMenuKey]);

  /*
  |--------------------------------------------------------------------------
  | DELETE EDGE
  |--------------------------------------------------------------------------
  */

  const handleDeleteEdge = React.useCallback(
    async ({ edgeId, target }) => {
      const res = await updateFlowNode.execute(target, { id_flow_node: null });

      if (!res.isSuccess) {
        error('Gagal', res.message);
        return;
      }

      onEdgesChange([{ id: edgeId, type: 'remove' }]);

      success('Berhasil', 'Koneksi berhasil diputus');
    },
    [updateFlowNode, onEdgesChange, success, error]
  );

  /*
  |--------------------------------------------------------------------------
  | INITIAL LOAD FLOW
  |--------------------------------------------------------------------------
  */

  React.useEffect(() => {
    if (!flowId) return;

    let mounted = true;

    const init = async () => {
      try {
        setIsLoadingFlow(true);
        reset();

        const resTypes = await fetchNodeTypes();
        if (!mounted || !resTypes?.isSuccess) return;

        const resDetail = await fetchDetailFlow(flowId);
        if (!mounted || !resDetail?.isSuccess) return;

        const resNodes = await fetchFlowNodes({ id: flowId });
        if (!mounted || !resNodes?.isSuccess) return;

        const nodeTypes = resTypes.data ?? [];
        const nodes = resNodes.data ?? [];

        useFlowStore.getState().setNodeTypes(nodeTypes);

        const typeMap = Object.fromEntries(nodeTypes.map((t) => [t.id, t]));

        loadFlow({
          nodes: mapFlowNodesToReactFlowNodes(nodes, typeMap),
          edges: mapFlowNodesToEdges(nodes, handleDeleteEdge)
        });
      } catch (err) {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
          return;
        }

        console.error(err);
      } finally {
        if (mounted) setIsLoadingFlow(false);
      }
    };

    init();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flowId]);

  /*
  |--------------------------------------------------------------------------
  | ADD NODE
  |--------------------------------------------------------------------------
  */

  const deepCleanObject = (obj) => {
    if (Array.isArray(obj)) {
      return obj.filter((v) => v !== undefined && v !== null);
    }

    if (obj && typeof obj === 'object') {
      return Object.fromEntries(
        Object.entries(obj)
          .map(([k, v]) => [k, deepCleanObject(v)])
          .filter(([_, v]) => {
            if (v === undefined || v === null) return false;
            if (Array.isArray(v) && !v.length) return false;
            if (typeof v === 'object' && !Object.keys(v).length) return false;
            return true;
          })
      );
    }

    return obj;
  };

  const handleNodeDragStop = async (_, node) => {
    try {
      await FlowNodesService.update(node.id, {
        nama: node.data.title,
        id_flow: flowId,
        id_flow_node: node.data.id_flow_node,
        id_flow_node_type: node.data.nodeTypeId,
        opsi: node.data.options,
        posisi: node.position
      });
    } catch (err) {
      console.error('Failed update node position', err);
    }
  };

  const handleAddToCanvas = async (type, values) => {
    let cleanedOpsi = deepCleanObject(values);

    if (type.tipe === 'if' && !cleanedOpsi.conditions) {
      cleanedOpsi.conditions = [];
    }

    const res = await storeFlowNodes.execute({
      nama: values.nama,
      id_flow: flowId,
      id_flow_node: null,
      id_flow_node_type: type.id,
      opsi: cleanedOpsi,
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
    form.resetFields();

    success('Berhasil', res.message);

    return true;
  };

  /*
  |--------------------------------------------------------------------------
  | CONNECT EDGE
  |--------------------------------------------------------------------------
  */

  const onConnectHandler = React.useCallback(
    async ({ source, target }) => {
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

  if (isLoadingFlow) {
    return <Spin />;
  }

  return (
    <div className="relative h-full flex-1">
      <Card className="absolute z-[98] w-fit max-w-sm">
        <Typography.Title level={5}>Flow Canvas {detailFlow?.nama}</Typography.Title>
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
                children: detailFlow?.nama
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
      <ReactFlow onNodeDragStop={handleNodeDragStop} key={flowId} nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnectHandler} edgeTypes={edgeTypes}>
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
                        </>
                      )}
                      {activeMenuData.tipe === 'if' && (
                        <>
                          <Tabs.TabPane tab="Kondisi" key="kondisi">
                            <ConditionsFormFields data={flowNodes} />
                            <Form.Item name="phone_ids" hidden initialValue={['']}>
                              <Input type="hidden" />
                            </Form.Item>
                          </Tabs.TabPane>
                        </>
                      )}
                      {activeMenuData.tipe === 'ai' && (
                        <>
                          <Tabs.TabPane tab="AI" key="ai">
                            <KnowledgeNodeFormFields />
                            <Form.Item name="phone_ids" hidden initialValue={['']}>
                              <Input type="hidden" />
                            </Form.Item>
                          </Tabs.TabPane>
                        </>
                      )}
                      {activeMenuData.tipe === 'classification' && (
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
