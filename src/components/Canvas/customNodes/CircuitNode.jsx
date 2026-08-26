import React, { memo, useState } from 'react';
import { Handle, Position } from 'reactflow';
import useSchemeStore from '../../../store/schemeStore';

const BACKEND_URL = 'http://10.52.68.43:8000';

const CircuitNode = ({ id, data, selected }) => {
  const updateObjectParameter = useSchemeStore((state) => state.updateObjectParameter);
  
  const [isExpanded, setIsExpanded] = useState(false);
  
  const characteristics = data.characteristics || [];
  const ports = data.ports || [];
  const objectId = data.object_id || id;
  const label = data.label || data.custom_name || `Объект ${objectId}`;
  const rawImagePath = data.image;
  
  const fullImagePath = rawImagePath 
    ? new URL(rawImagePath, BACKEND_URL).href 
    : null;

  // 🔥 Обновляем параметр при потере фокуса (onBlur), чтобы не спамить бэкенд 
  // и позволить пользователю спокойно вводить десятичные дроби (например, "12.5")
  const handleParameterBlur = (char, inputValue) => {
    if (objectId && updateObjectParameter) {
      const numValue = inputValue === '' ? 0 : parseFloat(inputValue);
      if (!isNaN(numValue)) {
        // Ограничиваем значение пределами min/max перед отправкой на бэкенд
        const clampedValue = Math.max(
          char.min_value ?? -Infinity, 
          Math.min(char.max_value ?? Infinity, numValue)
        );
        updateObjectParameter(objectId, char.designation, clampedValue);
      }
    }
  };

  const handleHeaderClick = (e) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  return (
    <div 
      onClick={(e) => e.stopPropagation()}
      style={{
        background: '#fff', 
        border: selected ? '2px solid #3b82f6' : '1px solid #cbd5e1',
        borderRadius: '6px', 
        width: isExpanded ? '280px' : '160px',
        minHeight: isExpanded ? 'auto' : '140px',
        display: 'flex', 
        flexDirection: 'column',
        fontSize: '10px', 
        boxShadow: selected 
          ? '0 4px 6px -1px rgba(59, 130, 246, 0.3)' 
          : '0 1px 3px rgba(0,0,0,0.1)',
        position: 'relative', 
        transition: 'width 0.3s ease, min-height 0.3s ease',
        cursor: 'pointer'
      }}
    >
      {/* ПОРТЫ (всегда видны) */}
      {ports.map((port) => (
        <Handle
          key={port.port_id}
          id={`port-${port.port_id}`}
          type={port.port_type === 'input' ? 'target' : 'source'}
          position={port.port_type === 'input' ? Position.Left : Position.Right}
          style={{ 
            top: `${port.top}%`, 
            background: port.port_type === 'input' ? '#3b82f6' : '#10b981',
            width: '10px', 
            height: '10px', 
            border: '2px solid white', 
            cursor: 'crosshair'
          }}
          title={`${port.port_name} (ID: ${port.port_id})`}
        />
      ))}

      {/* ЗАГОЛОВОК НОДЫ (кликабельный) */}
      <div 
        onClick={handleHeaderClick}
        style={{ 
          background: isExpanded ? '#e0f2fe' : '#f8fafc',
          padding: '8px 12px', 
          fontWeight: 'bold', 
          textAlign: 'center', 
          borderBottom: '1px solid #e2e8f0', 
          fontSize: '11px', 
          color: '#1e293b',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          cursor: 'pointer',
          transition: 'background 0.2s'
        }}
        title={isExpanded ? 'Свернуть' : 'Развернуть'}
      >
        <span style={{ 
          fontSize: '8px', 
          color: '#64748b',
          transition: 'transform 0.3s',
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          display: 'inline-block'
        }}>
          ▼
        </span>
        <span>{label}</span>
      </div>

      {/* ИЗОБРАЖЕНИЕ (всегда видно) */}
      {fullImagePath && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          padding: '12px', 
          flexGrow: 1, 
          minHeight: '80px', 
          backgroundColor: '#fafafa'
        }}>
          <img 
            src={fullImagePath} 
            alt={label} 
            style={{ 
              maxWidth: '100%', 
              maxHeight: isExpanded ? '100px' : '80px', 
              objectFit: 'contain', 
              pointerEvents: 'none' 
            }} 
            onError={(e) => { 
              console.error(`[CircuitNode] Ошибка загрузки: ${fullImagePath}`);
              e.target.style.display = 'none'; 
            }}
          />
        </div>
      )}

      {/* РАСКРЫВАЕМАЯ СЕКЦИЯ С ПАРАМЕТРАМИ */}
      {isExpanded && (
        <div 
          style={{ 
            padding: '12px', 
            borderTop: '2px solid #e2e8f0', 
            maxHeight: '300px', 
            overflowY: 'auto', 
            background: '#ffffff',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          <div style={{ 
            fontSize: '10px', 
            fontWeight: '600', 
            color: '#475569', 
            marginBottom: '8px',
            paddingBottom: '4px',
            borderBottom: '1px solid #f1f5f9'
          }}>
            Параметры оборудования:
          </div>

          {characteristics.length > 0 ? (
            characteristics.map((c) => {
              const currentValue = c.current_value !== undefined ? c.current_value : c.min_value;
              const isEditable = c.is_technological || c.is_required;
              
              return (
                <div 
                  key={c.char_id || c.designation} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: '8px', 
                    borderBottom: '1px solid #f1f5f9',
                    paddingBottom: '6px'
                  }}
                >
                  <span 
                    style={{ 
                      color: '#64748b', 
                      marginRight: '8px', 
                      fontSize: '10px', 
                      flexShrink: 0, 
                      maxWidth: '50%', 
                      overflow: 'hidden',
                      textOverflow: 'ellipsis', 
                      whiteSpace: 'nowrap',
                      fontWeight: '500'
                    }} 
                    title={c.description || c.characteristic_name}
                  >
                    {c.designation}
                  </span>
                  {isEditable ? (
                    <input 
                      type="number" 
                      step="0.1" 
                      min={c.min_value} 
                      max={c.max_value} 
                      defaultValue={currentValue} // 🔥 Используем defaultValue, чтобы инпут не "дергался" при вводе
                      onBlur={(e) => handleParameterBlur(c, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.target.blur(); // Триггерим сохранение при нажатии Enter
                        }
                      }}
                      onPointerDown={(e) => e.stopPropagation()} // 🔥 КРИТИЧЕСКИ ВАЖНО: запрещает React Flow перетаскивать ноду при клике на инпут
                      style={{ 
                        width: '70px', 
                        padding: '4px 6px', 
                        border: '1px solid #cbd5e1', 
                        borderRadius: '4px', 
                        fontSize: '10px', 
                        textAlign: 'right', 
                        outline: 'none' 
                      }} 
                      onFocus={(e) => e.target.style.borderColor = '#3b82f6'} 
                      onBlurCapture={(e) => e.target.style.borderColor = '#cbd5e1'} 
                    />
                  ) : (
                    <span style={{ 
                      fontWeight: '600', 
                      fontSize: '10px', 
                      color: '#334155', 
                      textAlign: 'right' 
                    }}>
                      {currentValue}
                      {c.unit_of_measure && (
                        <span style={{ fontSize: '9px', color: '#94a3b8', marginLeft: '2px' }}>
                          {c.unit_of_measure}
                        </span>
                      )}
                    </span>
                  )}
                </div>
              );
            })
          ) : (
            <div style={{ 
              color: '#94a3b8', 
              fontSize: '10px', 
              textAlign: 'center', 
              padding: '12px 4px',
              fontStyle: 'italic'
            }}>
              Нет параметров для отображения
            </div>
          )}

          {/* Кнопка закрыть */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(false);
            }}
            style={{
              width: '100%',
              marginTop: '12px',
              padding: '6px',
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              borderRadius: '4px',
              fontSize: '10px',
              cursor: 'pointer',
              color: '#475569',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#e2e8f0';
              e.target.style.borderColor = '#94a3b8';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#f1f5f9';
              e.target.style.borderColor = '#cbd5e1';
            }}
          >
            ✕ Закрыть
          </button>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default memo(CircuitNode);