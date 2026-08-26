import { useCallback, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

import CircuitNode from './customNodes/CircuitNode';
import useSchemeStore from '../../store/schemeStore';

// ✅ ВЫНОСИМ nodeTypes ЗА ПРЕДЕЛЫ КОМПОНЕНТА
const nodeTypes = {
  circuitComponent: CircuitNode,
};

const SchemeCanvas = ({ schemeId, height = '700px' }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const { 
    objects, 
    connections, 
    groups, 
    loadScheme, 
    loadTypesAndGroups,
    updateObject,
    selectObject,
  } = useSchemeStore();

  useEffect(() => {
    const init = async () => {
      await loadTypesAndGroups();
      if (schemeId) await loadScheme(Number(schemeId));
    };
    init();
  }, [schemeId, loadScheme, loadTypesAndGroups]);

  // Синхронизация Nodes
  useEffect(() => {
    if (!objects?.length) return;
    
    const flowNodes = objects.map((obj) => {
      const gInfo = (groups || []).find(g => Number(g.id) === Number(obj.group_id));
      return {
        id: String(obj.object_id),
        type: 'circuitComponent',
        position: { x: obj.pos_x || 0, y: obj.pos_y || 0 },
        data: {
          ...obj,
          label: obj.custom_name || gInfo?.name || 'Блок',
          image: gInfo?.image_path,
          characteristics: obj.characteristics || gInfo?.characteristics || [],
          ports: obj.ports || gInfo?.ports || [],
        },
        style: { width: 160, height: 140 },
      };
    });
    setNodes(flowNodes);
  }, [objects, groups, setNodes]);

  // Синхронизация Edges с защитой от ошибок
  useEffect(() => {
    if (!connections?.length || !nodes?.length) return;

    const flowEdges = connections
      .map((conn) => {
        const sourceNode = nodes.find(n => n.id === String(conn.source_object_id));
        const targetNode = nodes.find(n => n.id === String(conn.target_object_id));

        if (!sourceNode || !targetNode) return null;

        const sourceHasPort = sourceNode.data.ports?.some(p => p.port_id === conn.source_port_id);
        const targetHasPort = targetNode.data.ports?.some(p => p.port_id === conn.target_port_id);

        if (!sourceHasPort || !targetHasPort) {
          console.warn(`[SchemeCanvas] Пропущена связь edge-${conn.connection_id}`);
          return null;
        }

        return {
          id: `edge-${conn.connection_id}`,
          source: String(conn.source_object_id),
          target: String(conn.target_object_id),
          sourceHandle: `port-${conn.source_port_id}`,
          targetHandle: `port-${conn.target_port_id}`,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#FF0072', strokeWidth: 2.5 },
          markerEnd: { 
            type: MarkerType.ArrowClosed, 
            color: '#FF0072',
          },
        };
      })
      .filter(Boolean);

    setEdges(flowEdges);
  }, [connections, nodes, setEdges]);

  const onNodeDragStop = useCallback((_, node) => {
    updateObject?.(Number(node.id), { pos_x: node.position.x, pos_y: node.position.y });
  }, [updateObject]);

  const onNodeClick = useCallback((_, node) => {
    // Можно добавить дополнительную логику при клике
    selectObject?.(Number(node.id));
  }, [selectObject]);

  return (
    <div style={{ width: '100%', height, background: '#f8fafc' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDragStop={onNodeDragStop}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
        }}
      >
        <Controls />
        <MiniMap nodeColor="#94a3b8" />
        <Background variant="dots" gap={20} color="#e2e8f0" size={1} />
      </ReactFlow>
    </div>
  );
};

export default SchemeCanvas;