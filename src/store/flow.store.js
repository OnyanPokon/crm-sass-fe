import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';

const initialState = {
  nodes: [],
  edges: [],
  nodeTypes: []
};

export const useFlowStore = create((set, get) => ({
  ...initialState,

  setNodeTypes: (nodeTypes) =>
    set(() => ({
      nodeTypes
    })),

  loadFlow: (flow) => {
    set(() => ({
      nodes: [...(flow.nodes || [])], // spread wajib
      edges: [...(flow.edges || [])]
    }));
  },

  reset: () =>
    set(() => ({
      nodes: [], // jangan pakai initialState
      edges: []
    })),

  removeNode: (nodeId) =>
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId)
    })),

  onNodesChange: (changes) =>
    set({
      nodes: applyNodeChanges(changes, get().nodes)
    }),

  addEdgeLocal: (edge) =>
    set({
      edges: [...get().edges, edge]
    }),

  onEdgesChange: (changes) =>
    set({
      edges: applyEdgeChanges(changes, get().edges)
    }),

  onConnect: (connection) =>
    set({
      edges: addEdge(connection, get().edges)
    }),

  addNode: (node) =>
    set({
      nodes: [...get().nodes, node]
    }),

  updateNodeData: (nodeId, newData) =>
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                ...newData
              }
            }
          : node
      )
    }))
}));
