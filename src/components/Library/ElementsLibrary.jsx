import { useCallback, useState, useEffect, useMemo } from 'react';
import { Box, Paper, Typography, Accordion, AccordionSummary, AccordionDetails, Skeleton, Alert } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { fetchTypes, fetchGroups } from '../../api/componentsApi';

const TYPE_COLORS = {
  1:  { bg: '#e3f2fd', border: '#1976d2' }, 2:  { bg: '#f3e5f5', border: '#7b1fa2' },
  3:  { bg: '#fff3e0', border: '#e65100' }, 4:  { bg: '#e8f5e9', border: '#2e7d32' },
  5:  { bg: '#e0f7fa', border: '#00838f' }, 6:  { bg: '#fff9c4', border: '#f9a825' },
  7:  { bg: '#ffebee', border: '#c62828' }, 8:  { bg: '#f1f8e9', border: '#558b2f' },
  9:  { bg: '#eceff1', border: '#455a64' }, 10: { bg: '#ede7f6', border: '#5e35b1' },
  11: { bg: '#fff8e1', border: '#ff8f00' }, 12: { bg: '#fafafa', border: '#757575' },
};

const ElementsLibrary = () => {
  const [types, setTypes] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [typesData, groupsData] = await Promise.all([fetchTypes(), fetchGroups()]);
        setTypes(typesData);
        setGroups(groupsData);
      } catch (err) {
        console.error("Ошибка загрузки компонентов:", err);
        setError('Не удалось загрузить компоненты. Проверьте подключение к API.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const groupedElements = useMemo(() => {
    const map = new Map();
    types.forEach(t => map.set(t.id, { ...t, items: [] }));
    groups.forEach(g => {
      const bucket = map.get(g.type_id);
      if (bucket) bucket.items.push(g);
    });
    return Array.from(map.values()).filter(t => t.items.length > 0);
  }, [types, groups]);

  const onDragStart = useCallback((event, group) => {
    event.dataTransfer.setData(
      'application/reactflow',
      JSON.stringify({
        type: 'circuitComponent',
        data: {
          groupId: group.id,
          typeId: group.type_id,
          label: group.name,
          designation: group.designation,
          image: group.image_path,
          minWidth: group.min_X || 100,
          minHeight: group.min_Y || 100,
        },
      }),
    );
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  if (error) {
    return (
      <Paper elevation={1} sx={{ width: 240, p: 2, borderRadius: 0 }}>
        <Alert severity="error" sx={{ fontSize: 12 }}>{error}</Alert>
      </Paper>
    );
  }

  return (
    <Paper elevation={1} sx={{ width: 240, minWidth: 240, height: '100%', overflowY: 'auto', borderRadius: 0 }}>
      <Typography variant="subtitle2" color="text.secondary" sx={{ p: 2, pb: 1 }}>
        Сектор 3 — Компоненты
      </Typography>

      {loading ? (
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {[1, 2, 3, 4].map(i => <Skeleton key={i} variant="rectangular" height={40} />)}
        </Box>
      ) : groupedElements.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
          Нет доступных компонентов
        </Typography>
      ) : (
        groupedElements.map((type) => {
          const colors = TYPE_COLORS[type.id] || { bg: '#fafafa', border: '#9e9e9e' };
          return (
            <Accordion key={type.id} defaultExpanded={type.id === 1} disableGutters elevation={0} sx={{ '&:before': { display: 'none' }, borderBottom: '1px solid', borderColor: 'divider' }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 40, backgroundColor: colors.bg, borderLeft: `4px solid ${colors.border}` }}>
                <Typography variant="button" sx={{ fontSize: 12, fontWeight: 600 }}>{type.name}</Typography>
                <Typography variant="caption" sx={{ ml: 'auto', mr: 1, opacity: 0.7 }}>{type.items.length}</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {type.items.map((group) => (
                  <Box
                    key={group.id}
                    draggable
                    onDragStart={(e) => onDragStart(e, group)}
                    title={`Перетащите «${group.name}» на схему`}
                    className="element-item"
                    sx={{
                      p: 1, borderRadius: 1, cursor: 'grab', display: 'flex', alignItems: 'center', gap: 1,
                      backgroundColor: colors.bg, border: `1px solid ${colors.border}`,
                      transition: 'transform 0.1s, box-shadow 0.1s', userSelect: 'none',
                      '&:hover': { transform: 'translateY(-1px)', boxShadow: 1 }, '&:active': { cursor: 'grabbing' },
                    }}
                  >
                    {group.image_path && (
                      <Box component="img" src={group.image_path} alt={group.name} sx={{ width: 24, height: 24, objectFit: 'contain' }} onError={(e) => { e.target.style.display = 'none'; }} />
                    )}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" noWrap sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>{group.name}</Typography>
                      {group.designation && <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>{group.designation}</Typography>}
                    </Box>
                  </Box>
                ))}
              </AccordionDetails>
            </Accordion>
          );
        })
      )}
    </Paper>
  );
};

export default ElementsLibrary;