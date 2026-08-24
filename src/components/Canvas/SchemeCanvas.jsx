// src/components/features/Canvas/SchemeCanvas.jsx
import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

import CircuitNode from './customNodes/CircuitNode';
import useSchemeStore from '../../store/schemeStore';

// ✅ Выносим nodeTypes за пределы компонента (фикс предупреждения React Flow)
const nodeTypes = {
  circuitComponent: CircuitNode,
};

const SchemeCanvas = ({ schemeId, height = '100%' }) => {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const { 
    objects, 
    connections, 
    isLoading, 
    loadScheme, 
    loadTypesAndGroups,
    updateObject,
    addObject,
    deleteObject,
    getGroupById,
    selectObject,
    error,
  } = useSchemeStore();

  // ✅ Мемоизируем nodeTypes (фикс предупреждения)
  const memoizedNodeTypes = useMemo(() => nodeTypes, []);

  // ✅ Загрузка данных - проверяем schemeId
  useEffect(() => {
    const loadData = async () => {
      // ✅ Если schemeId не передан или невалидный — используем схему по умолчанию (1)
      const effectiveSchemeId = schemeId || 1;
      console.log('🔄 SchemeCanvas: Загрузка данных для схемы:', effectiveSchemeId);
      
      await loadTypesAndGroups();
      await loadScheme(Number(effectiveSchemeId));
    };
    
    loadData();
  }, [schemeId, loadScheme, loadTypesAndGroups]);

  // Преобразование объектов из БД в узлы ReactFlow
  useEffect(() => {
    if (!objects || objects.length === 0) {
      setNodes([]);
      return;
    }

    const flowNodes = objects.map((obj) => {
      const group = getGroupById(obj.group_id);
      return {
        id: `object-${obj.object_id}`,
        type: 'circuitComponent',
        position: { x: obj.pos_x || 100, y: obj.pos_y || 100 },
        data: {
          label: obj.custom_name || group?.name || 'Компонент',
          componentType: group?.type?.name?.toLowerCase() || 'default',
          imagePath: group?.image_path || null,
          isActive: obj.is_active !== undefined ? obj.is_active : true,
          groupId: obj.group_id,
          objectId: obj.object_id,
          params: obj.parameters || {},
          onUpdate: handleNodeUpdate,
          onSelect: handleNodeSelect,
        },
        style: {
          width: obj.width || group?.min_X || 160,
          height: obj.height || group?.min_Y || 120,
        },
      };
    });

    setNodes(flowNodes);
  }, [objects, getGroupById, setNodes]);

  // Преобразование соединений в ребра ReactFlow
  useEffect(() => {
    if (!connections || connections.length === 0) {
      setEdges([]);
      return;
    }

    const flowEdges = connections.map((conn) => ({
      id: `edge-${conn.connection_id}`,
      source: `object-${conn.source_object_id}`,
      target: `object-${conn.target_object_id}`,
      sourceHandle: conn.source_port_id ? `port-${conn.source_port_id}` : undefined,
      targetHandle: conn.target_port_id ? `port-${conn.target_port_id}` : undefined,
      type: 'smoothstep',
      animated: true,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#FF0072',
      },
      style: { stroke: '#FF0072', strokeWidth: 2 },
    }));

    setEdges(flowEdges);
  }, [connections, setEdges]);

  // Обработчик обновления узла
  const handleNodeUpdate = useCallback(async (nodeId, updates) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    const objectId = node.data.objectId;
    if (!objectId) return;

    try {
      const updatedObject = await updateObject(objectId, {
        parameters: updates.params,
        is_active: updates.isActive,
        custom_name: updates.label,
      });
      
      console.log(`✅ Объект ${objectId} обновлен:`, updatedObject);
    } catch (error) {
      console.error('Ошибка обновления объекта:', error);
    }
  }, [nodes, updateObject]);

  // Обработчик выбора узла
  const handleNodeSelect = useCallback((nodeId) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const objectId = node.data.objectId;
      selectObject(objectId);
      console.log(`📌 Выбран объект: ${objectId}`);
    }
  }, [nodes, selectObject]);

  // Обработчик перемещения узла
  const onNodeDragStop = useCallback(async (event, node) => {
    const objectId = node.data?.objectId;
    if (!objectId) return;

    try {
      await updateObject(objectId, {
        pos_x: node.position.x,
        pos_y: node.position.y,
      });
      console.log(`📍 Обновлена позиция объекта ${objectId}:`, node.position);
    } catch (error) {
      console.error('Ошибка обновления позиции:', error);
    }
  }, [updateObject]);

  // Обработчик удаления узла
  const onNodeDelete = useCallback(async (deletedNodes) => {
    for (const node of deletedNodes) {
      const objectId = node.data?.objectId;
      if (objectId) {
        try {
          await deleteObject(objectId);
          console.log(`🗑️ Удален объект: ${objectId}`);
        } catch (error) {
          console.error('Ошибка удаления объекта:', error);
        }
      }
    }
  }, [deleteObject]);

  // Обработчик соединения
  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        type: 'smoothstep',
        animated: true,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: '#FF0072',
        },
        style: { stroke: '#FF0072', strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
      console.log('🔗 Новое соединение:', params);
    },
    [setEdges],
  );

  // Обработчик перетаскивания из палитры
  const onDrop = useCallback(
    async (event) => {
      event.preventDefault();

      const rawData = event.dataTransfer.getData('application/reactflow');
      if (!rawData || !reactFlowInstance) return;

      const { type, data } = JSON.parse(rawData);

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      try {
        const newObject = await addObject({
          group_id: data.groupId,
          custom_name: data.label || 'Новый компонент',
          pos_x: position.x,
          pos_y: position.y,
          width: 160,
          height: 120,
          is_active: true,
        });
        
        console.log('✅ Создан новый объект:', newObject);
      } catch (error) {
        console.error('Ошибка создания объекта:', error);
      }
    },
    [reactFlowInstance, addObject],
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Отображение ошибки
  if (error) {
    return (
      <div style={{ 
        flexGrow: 1, 
        height, 
        minHeight: 300, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#fef2f2',
        color: '#b91c1c',
        flexDirection: 'column',
        gap: '12px',
      }}>
        <div style={{ fontSize: '24px' }}>⚠️</div>
        <div>Ошибка загрузки схемы: {error}</div>
        <button 
          onClick={() => window.location.reload()}
          style={{
            padding: '8px 16px',
            background: '#b91c1c',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          Перезагрузить
        </button>
      </div>
    );
  }

  return (
    <div
      ref={reactFlowWrapper}
      style={{
        flexGrow: 1,
        height,
        minHeight: 300,
        position: 'relative',
      }}
    >
      {isLoading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255,255,255,0.7)',
            zIndex: 10,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>⏳</div>
            <div>Загрузка схемы...</div>
          </div>
        </div>
      )}
      
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeDragStop={onNodeDragStop}
        onNodeClick={(event, node) => handleNodeSelect(node.id)}
        onNodesDelete={onNodeDelete}
        nodeTypes={memoizedNodeTypes} // ✅ Используем мемоизированный объект
        connectionLineStyle={{ stroke: '#999', strokeWidth: 2 }}
        connectionLineType="smoothstep"
        fitView
        deleteKeyCode={['Backspace', 'Delete']}
        multiSelectionKeyCode="Shift"
      >
        <Controls />
        <MiniMap
          nodeStrokeWidth={3}
          nodeColor={(n) => {
            if (n.data?.componentType === 'powerSource') return '#d32f2f';
            if (n.data?.componentType === 'resistor') return '#1976d2';
            if (n.data?.componentType === 'capacitor') return '#fbc02d';
            if (n.data?.componentType === 'chip') return '#7c3aed';
            return '#718096';
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
        <Background variant="dots" gap={20} size={1} color="#e2e8f0" />
      </ReactFlow>
    </div>
  );
};

export default SchemeCanvas;

// 1 версия 
// import { useCallback, useEffect, useRef, useState } from 'react';
// import ReactFlow, {
//   Controls,
//   Background,
//   MiniMap,
//   useNodesState,
//   useEdgesState,
//   addEdge,
//   MarkerType,
// } from 'reactflow';
// import 'reactflow/dist/style.css';

// import CircuitNode from './customNodes/CircuitNode';
// import { useScheme } from '../../store/SchemeContext';

// const nodeTypes = {
//   circuitComponent: CircuitNode,
// };

// let id = 0;
// const getId = () => `node_${++id}`;

// const SchemeCanvas = ({ height = '100%' }) => {
//   const reactFlowWrapper = useRef(null);
//   const [reactFlowInstance, setReactFlowInstance] = useState(null);

//   const [nodes, setNodes, onNodesChange] = useNodesState([]);
//   const [edges, setEdges, onEdgesChange] = useEdgesState([]);

//   const { loadScheme, registerSchemeData, isLoading } = useScheme();

//   useEffect(() => {
//     registerSchemeData({ nodes, edges });
//   }, [nodes, edges, registerSchemeData]);

//   useEffect(() => {
//     const fetchScheme = async () => {
//       const initialData = await loadScheme();
//       if (initialData) {
//         setNodes(initialData.nodes || []);
//         setEdges(initialData.edges || []);
//       }
//     };
//     fetchScheme();
//   }, [loadScheme, setNodes, setEdges]);

//   const onConnect = useCallback(
//     (params) => {
//       const newEdge = {
//         ...params,
//         type: 'smoothstep',
//         animated: true,
//         markerEnd: {
//           type: MarkerType.ArrowClosed,
//           width: 20,
//           height: 20,
//           color: '#FF0072',
//         },
//         style: { stroke: '#FF0072', strokeWidth: 2 },
//       };
//       setEdges((eds) => addEdge(newEdge, eds));
//     },
//     [setEdges],
//   );

//   const onDragOver = useCallback((event) => {
//     event.preventDefault();
//     event.dataTransfer.dropEffect = 'move';
//   }, []);

//   const onDrop = useCallback(
//     (event) => {
//       event.preventDefault();

//       const rawData = event.dataTransfer.getData('application/reactflow');
//       if (!rawData || !reactFlowInstance) return;

//       const { type, data } = JSON.parse(rawData);

//       const position = reactFlowInstance.screenToFlowPosition({
//         x: event.clientX,
//         y: event.clientY,
//       });

//       const newNode = {
//         id: getId(),
//         type,
//         position,
//         data: { ...data },
//       };

//       setNodes((nds) => nds.concat(newNode));
//     },
//     [reactFlowInstance, setNodes],
//   );

//   return (
//     <div
//       ref={reactFlowWrapper}
//       style={{
//         flexGrow: 1,
//         height,
//         minHeight: 300,
//         position: 'relative',
//       }}
//     >
//       {isLoading && (
//         <div
//           style={{
//             position: 'absolute',
//             inset: 0,
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             background: 'rgba(255,255,255,0.7)',
//             zIndex: 10,
//           }}
//         >
//           Загрузка схемы...
//         </div>
//       )}
//       <ReactFlow
//         nodes={nodes}
//         edges={edges}
//         onNodesChange={onNodesChange}
//         onEdgesChange={onEdgesChange}
//         onConnect={onConnect}
//         onInit={setReactFlowInstance}
//         onDrop={onDrop}
//         onDragOver={onDragOver}
//         nodeTypes={nodeTypes}
//         connectionLineStyle={{ stroke: '#999', strokeWidth: 2 }}
//         connectionLineType="smoothstep"
//         fitView
//         deleteKeyCode={['Backspace', 'Delete']}
//         multiSelectionKeyCode="Shift"
//       >
//         <Controls />
//         <MiniMap
//           nodeStrokeWidth={3}
//           nodeColor={(n) => {
//             if (n.data?.componentType === 'powerSource') return '#d32f2f';
//             if (n.data?.componentType === 'resistor') return '#1976d2';
//             return '#718096';
//           }}
//         />
//         <Background variant="dots" gap={20} size={1} color="#e2e8f0" />
//       </ReactFlow>
//     </div>
//   );
// };

// export default SchemeCanvas;
