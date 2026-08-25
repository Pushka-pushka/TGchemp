import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
// ✅ ПУТЬ ИСПРАВЛЕН под вашу структуру (3 уровня вверх и в slices)
import useSimStore from '../../../store/slices/simSlice'; 

const CircuitNode = ({ data, selected }) => {
  // Получаем текущие значения параметров из симулятора
  const states = useSimStore((state) => state.states) || {};
  
  const characteristics = data.characteristics || [];
  const ports = data.ports || [];

  return (
    <div style={{
      background: '#fff',
      border: selected ? '2px solid #3b82f6' : '1px solid #d1d5db',
      borderRadius: '4px',
      height: '100%',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      fontSize: '10px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      position: 'relative'
    }}>
      {/* ПОРТЫ: Самое важное для связей */}

      {ports.map((port) => (
        <Handle
          key={port.port_id}
          id={`port-${port.port_id}`} // Синхронизировано с SchemeCanvas.jsx
          type={port.port_type === 'input' ? 'target' : 'source'}
          position={port.port_type === 'input' ? Position.Left : Position.Right}
          style={{ 
            top: `${port.top}%`, 
            background: port.port_type === 'input' ? '#3b82f6' : '#10b981',
            width: '10px',
            height: '10px',
            border: '2px solid white'
          }}
        />
      ))}

      <div style={{ background: '#f8fafc', padding: '4px', fontWeight: 'bold', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}>
        {data.label}
      </div>

      <div style={{ padding: '6px', flexGrow: 1, overflowY: 'auto' }}>
        {characteristics.map((c) => (
          <div key={c.char_id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', borderBottom: '1px solid #f8fafc' }}>
            <span style={{ color: '#64748b', marginRight: '5px' }}>{c.designation}:</span>
            <span style={{ fontWeight: 'bold' }}>
              {states[c.designation] !== undefined ? states[c.designation].toFixed(1) : c.min_value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default memo(CircuitNode);