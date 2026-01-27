export function mapFlowNodesToReactFlowNodes(flowNodes, typeMap) {
  const nodesArray = Array.isArray(flowNodes) ? flowNodes : [flowNodes];

  return nodesArray.map((node) => {
    const typeMeta = typeMap[node.id_flow_node_type];

    return {
      id: node.id,
      type: 'base',
      position: {
        x: node.posisi?.x ?? 100,
        y: node.posisi?.y ?? 100
      },
      data: {
        id: node.id,
        nodeType: typeMeta?.tipe,
        title: node.nama,
        description: typeMeta?.deskripsi,
        icon: `/image_asset/${typeMeta?.tipe}.png`,
        options: node.opsi
      }
    };
  });
}

export function mapFlowNodesToEdges(flowNodes, onDelete) {
  return flowNodes
    .filter((node) => node.id_flow_node)
    .map((node) => ({
      id: `e-${node.id_flow_node}-${node.id}`,
      source: node.id_flow_node,
      target: node.id,
      animated: true,
      type: 'deletable',
      data: {
        target: node.id,
        onDelete
      }
    }));
}
