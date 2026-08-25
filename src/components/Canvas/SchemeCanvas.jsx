import { useCallback, useEffect, useMemo } from 'react';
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

  // ✅ ФИКС #002: Мемоизируем типы нод ВНУТРИ компонента, если вынос не помогает
  const nodeTypes = useMemo(() => ({
    circuitComponent: CircuitNode,
  }), []);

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
          characteristics: obj.characteristics || gInfo?.characteristics || [],
          ports: obj.ports || gInfo?.ports || [],
        },
        style: { width: obj.width || 180, height: obj.height || 140 },
      };
    });
    setNodes(flowNodes);
  }, [objects, groups, setNodes]);

  // ✅ ФИКС #008: Синхронизация Edges
  useEffect(() => {
    // Ждем, пока ноды и соединения будут готовы
    if (!connections?.length || !nodes?.length) return;

    const flowEdges = connections.map((conn) => ({
      id: `edge-${conn.connection_id}`,
      source: String(conn.source_object_id),
      target: String(conn.target_object_id),
      // Мы используем строгий формат порта
      sourceHandle: `port-${conn.source_port_id}`,
      targetHandle: `port-${conn.target_port_id}`,
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#FF0072', strokeWidth: 2.5 },
      markerEnd: { 
        type: MarkerType.ArrowClosed, 
        color: '#FF0072',
      },
    }));

    setEdges(flowEdges);
  }, [connections, nodes, setEdges]);

  const onNodeDragStop = useCallback((_, node) => {
    updateObject?.(Number(node.id), { pos_x: node.position.x, pos_y: node.position.y });
  }, [updateObject]);

  return (
    <div style={{ width: '100%', height, background: '#f8fafc' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDragStop={onNodeDragStop}
        onNodeClick={(_, node) => selectObject?.(Number(node.id))}
        nodeTypes={nodeTypes}
        fitView
      >
        <Controls />
        <MiniMap nodeColor="#94a3b8" />
        <Background variant="dots" gap={20} color="#e2e8f0" size={1} />
      </ReactFlow>
    </div>
  );
};

export default SchemeCanvas;