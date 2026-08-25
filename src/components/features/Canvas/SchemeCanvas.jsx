import React, { useCallback, useEffect, useMemo } from 'react';
import ReactFlow, { 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState, 
  MarkerType 
} from 'reactflow';
import 'reactflow/dist/style.css';
import CircuitNode from '../../Canvas/customNodes/CircuitNode'; 
import useSchemeStore from '../../../store/schemeStore';

// 1. Выносим nodeTypes СТРОГО ВНЕ КОМПОНЕНТА (исправляет ошибку #002)
const NODE_TYPES_CONST = {
  circuitComponent: CircuitNode
};

const SchemeCanvas = ({ schemeId }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Получаем данные напрямую из состояния
  const objects = useSchemeStore((state) => state.objects) || [];
  const connections = useSchemeStore((state) => state.connections) || [];
  const groupsStore = useSchemeStore((state) => state.groups) || []; // Переименовал для надежности
  
  const loadScheme = useSchemeStore((state) => state.loadScheme);
  const loadTypesAndGroups = useSchemeStore((state) => state.loadTypesAndGroups);
  const updateObject = useSchemeStore((state) => state.updateObject);
  const selectObject = useSchemeStore((state) => state.selectObject);

  // Загрузка
  useEffect(() => {
    const startLoad = async () => {
      if (loadTypesAndGroups) await loadTypesAndGroups();
      if (schemeId && loadScheme) await loadScheme(Number(schemeId));
    };
    startLoad();
  }, [schemeId]);

  // Сборка Nodes без использования внешних функций-помощников
  useEffect(() => {
    if (!objects.length) return;

    const newNodes = objects.map((obj) => {
      // Ищем вручную прямо в массиве
      const groupInfo = groupsStore.find(g => Number(g.id) === Number(obj.group_id));
      
      return {
        id: obj.object_id.toString(),
        type: 'circuitComponent',
        position: { x: obj.pos_x || 0, y: obj.pos_y || 0 },
        data: {
          ...obj,
          label: obj.custom_name || groupInfo?.name || 'Блок',
          characteristics: obj.characteristics?.length ? obj.characteristics : (groupInfo?.characteristics || []),
          ports: obj.ports?.length ? obj.ports : (groupInfo?.ports || []),
        },
        style: { width: obj.width || 180, height: obj.height || 140 },
      };
    });
    setNodes(newNodes);
  }, [objects, groupsStore, setNodes]);

  // Сборка Edges
  useEffect(() => {
    if (!connections.length || nodes.length === 0) return;

    const newEdges = connections.map((conn) => ({
      id: `edge-${conn.connection_id}`,
      source: conn.source_object_id.toString(),
      target: conn.target_object_id.toString(),
      sourceHandle: `port-${conn.source_port_id}`,
      targetHandle: `port-${conn.target_port_id}`,
      animated: true,
      style: { stroke: '#FF0072', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#FF0072' },
    }));
    setEdges(newEdges);
  }, [connections, nodes.length, setEdges]);

  return (
    <div style={{ width: '100%', height: '800px', background: '#fff' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDragStop={(_, n) => updateObject && updateObject(Number(n.id), { pos_x: n.position.x, pos_y: n.position.y })}
        onNodeClick={(_, n) => selectObject && selectObject(Number(n.id))}
        nodeTypes={NODE_TYPES_CONST}
        fitView
      >
        <Controls />
        <Background variant="dots" gap={20} />
      </ReactFlow>
    </div>
  );
};

export default SchemeCanvas;