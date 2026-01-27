import ReactFlow, { Background, Controls } from 'reactflow';
import 'reactflow/dist/style.css';

import { useFlowStore } from '@/store/flow.store';
import { Badge, Button, Card, FloatButton, Menu, Modal, Typography } from 'antd';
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

  console.log(edges, 'outside');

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

  const handleAddToCanvas = async (type) => {
    const res = await storeFlowNodes.execute({
      nama: type.nama,
      id_flow: flowId,
      id_flow_node: null,
      id_flow_node_type: type.id,
      opsi: {},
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

  console.log(detailFlow);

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
            <Menu selectedKeys={[activeMenuKey]} onClick={({ key }) => setActiveMenuKey(key)} items={FlowNodeTypes.map((item) => ({ key: item.tipe, icon: <MenuOutlined />, label: item.nama }))} />
          </div>
          <div className="col-span-4 w-full">
            {activeMenuData && (
              <Card className="mb-4">
                <div className="flex flex-col">
                  <Typography.Title level={5}>{activeMenuData.nama} Node</Typography.Title>
                  <Typography.Text className="mb-8 text-xs">{activeMenuData.deskripsi}</Typography.Text>
                  <Button variant="outlined" color="primary" className="w-fit" onClick={() => handleAddToCanvas(activeMenuData)}>
                    Tambah Pada Canvas
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
