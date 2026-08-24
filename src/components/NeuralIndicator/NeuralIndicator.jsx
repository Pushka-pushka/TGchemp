
// src/components/NeuralIndicator/NeuralIndicator.jsx
import { Box, Tooltip, Typography } from '@mui/material';

/**
 * Компонент индикатора подключения нейроинтерфейса
 */
export function NeuralIndicator({ isConnected }) {
  if (!isConnected) {
    return null;
  }

  return (
    <Tooltip title="Нейроинтерфейс активен">
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mr: 2,
          p: '4px 12px',
          borderRadius: '16px',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          border: '1px solid rgba(76, 175, 80, 0.3)',
        }}
      >
        <Box
          sx={{
            position: 'relative',
            width: 10,
            height: 10,
          }}
        >
          {/* Основной индикатор */}
          <Box
            sx={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: '#4caf50',
              animation: 'neural-blink 1.5s ease-in-out infinite',
              '@keyframes neural-blink': {
                '0%': { 
                  opacity: 1,
                  transform: 'scale(1)',
                },
                '50%': { 
                  opacity: 0.3,
                  transform: 'scale(0.8)',
                },
                '100%': { 
                  opacity: 1,
                  transform: 'scale(1)',
                },
              },
            }}
          />
          {/* Пульсирующее кольцо */}
          <Box
            sx={{
              position: 'absolute',
              top: -3,
              left: -3,
              width: 16,
              height: 16,
              borderRadius: '50%',
              border: '2px solid #4caf50',
              animation: 'neural-pulse 1.5s ease-out infinite',
              '@keyframes neural-pulse': {
                '0%': {
                  opacity: 1,
                  transform: 'scale(0.5)',
                },
                '100%': {
                  opacity: 0,
                  transform: 'scale(1.5)',
                },
              },
            }}
          />
        </Box>
        <Typography variant="caption" sx={{ color: '#4caf50', fontWeight: 600 }}>
          Нейроинтерфейс подключен
        </Typography>
      </Box>
    </Tooltip>
  );
}

export default NeuralIndicator;
