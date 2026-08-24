
// src/components/Layout/Layout.jsx
import { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { useAuth } from '../../hooks';
import PowerIcon from '@mui/icons-material/Power';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import { NeuralIndicator } from '../NeuralIndicator/NeuralIndicator';

export function Layout({ children, title }) {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [openDialog, setOpenDialog] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleOpenDialog = () => {
    console.log('🔌 Запрос на подключение нейроинтерфейса');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    console.log('❌ Подключение отклонено');
    setOpenDialog(false);
  };

  const handleConfirmConnection = () => {
    console.log('✅ Подключение нейроинтерфейса подтверждено');
    setIsConnected(true);
    setOpenDialog(false);
  };

  const handleDisconnect = () => {
    console.log('🔌 Отключение нейроинтерфейса');
    setIsConnected(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Тренажёр схем — {title}
          </Typography>
          
          {/* Индикатор подключения */}
          <NeuralIndicator isConnected={isConnected} />
          
          {/* Кнопка подключения/отключения */}
          {isConnected ? (
            <Tooltip title="Отключить нейроинтерфейс">
              <Button
                color="inherit"
                onClick={handleDisconnect}
                startIcon={<PowerSettingsNewIcon />}
                sx={{ mr: 2 }}
              >
                Отключить
              </Button>
            </Tooltip>
          ) : (
            <Tooltip title="Подключить нейроинтерфейс">
              <Button
                color="inherit"
                onClick={handleOpenDialog}
                startIcon={<PowerIcon />}
                sx={{ mr: 2 }}
              >
                Подключить нейроинтерфейс
              </Button>
            </Tooltip>
          )}

          {user && (
            <Typography variant="body2" sx={{ mr: 2 }}>
              {user.name} ({user.id})
            </Typography>
          )}
          
          <Button color="inherit" onClick={handleLogout}>
            Выйти
          </Button>
        </Toolbar>
      </AppBar>

      {/* Модальное окно подтверждения */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PowerIcon sx={{ color: '#1976d2' }} />
            <Typography variant="h6">
              Подключение нейроинтерфейса
            </Typography>
          </Box>
          <IconButton
            onClick={handleCloseDialog}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent>
          <DialogContentText>
            Вы уверены, что хотите подключить нейроинтерфейс?
          </DialogContentText>
          
          <Box sx={{ mt: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
            <Typography variant="body2" color="textSecondary">
              После подключения:
            </Typography>
            <ul style={{ marginTop: 8, paddingLeft: 20 }}>
              <li>Будет установлено соединение с устройством</li>
              <li>Начнется считывание нейросигналов</li>
              <li>Данные будут использоваться для анализа</li>
            </ul>
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleCloseDialog}>Отмена</Button>
          <Button
            onClick={handleConfirmConnection}
            variant="contained"
            color="primary"
            startIcon={<PowerIcon />}
          >
            Подтвердить
          </Button>
        </DialogActions>
      </Dialog>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {children}
      </Container>
    </Box>
  );
}

export default Layout;








// import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';
// import { useNavigate } from 'react-router-dom';
// import { useAppDispatch } from '../../store/hooks';
// import { logout } from '../../store/slices/authSlice';
// import { useAuth } from '../../hooks';

// export function Layout({ children, title }) {
//   const { user } = useAuth();
//   const dispatch = useAppDispatch();
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     dispatch(logout());
//     navigate('/login');
//   };

//   return (
//     <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100' }}>
//       <AppBar position="static">
//         <Toolbar>
//           <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
//             Тренажёр схем — {title}
//           </Typography>
//           {user && (
//             <Typography variant="body2" sx={{ mr: 2 }}>
//               {user.name} ({user.id})
//             </Typography>
//           )}
//           <Button color="inherit" onClick={handleLogout}>
//             Выйти
//           </Button>
//         </Toolbar>
//       </AppBar>
//       <Container maxWidth="lg" sx={{ py: 4 }}>
//         {children}
//       </Container>
//     </Box>
//   );
// }
