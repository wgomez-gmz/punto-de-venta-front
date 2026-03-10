import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { AppBar, Toolbar, TextField, Button, IconButton, Menu, MenuItem, Box, InputAdornment } from '@mui/material';
import { ShoppingCart, Notifications, Search, AccountCircle } from '@mui/icons-material';
import logo from '../assets/logo.png';

const ClientLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(state => state.user);
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT_USER' });
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login-client');
    handleClose();
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      try {
        const parsedUser = JSON.parse(user);
        dispatch({ type: 'LOGIN_USER', payload: { user: parsedUser, token } });
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, [dispatch]);

  return (
    <>
      <AppBar position="fixed" sx={{ backgroundColor: '#424242', zIndex: 1100 }}>
        <Toolbar>
          <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
            <img src={logo} alt="Logo" style={{ height: '40px', marginRight: '16px', cursor: 'pointer' }} onClick={() => navigate('/client')} />
          </Box>
          <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
            <TextField
              variant="outlined"
              size="small"
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              sx={{ backgroundColor: 'white', borderRadius: 1, width: '300px' }}
            />
          </Box>
          <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            {user ? (
              <>
                <Button color="inherit" onClick={() => navigate('/client/orders')}>
                  Mis Compras
                </Button>
                <IconButton color="inherit">
                  <Notifications />
                </IconButton>
                <IconButton color="inherit" onClick={() => navigate('/client/cart')}>
                  <ShoppingCart />
                </IconButton>
                <Button
                  color="inherit"
                  onClick={handleMenu}
                  startIcon={<AccountCircle />}
                >
                  {user?.people?.name || user?.username || 'Mi cuenta'}
                </Button>
                <Menu
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleClose}
                >
                  <MenuItem onClick={() => { navigate('/client/my-account/profile'); handleClose(); }}>Mi Perfil</MenuItem>
                  <MenuItem onClick={() => { navigate('/client/my-account/addresses'); handleClose(); }}>Direcciones</MenuItem>
                  <MenuItem onClick={() => { navigate('/client/orders'); handleClose(); }}>Mis Compras</MenuItem>
                  <MenuItem onClick={handleLogout}>Salir</MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button color="inherit" onClick={() => navigate('/client/register')}>
                  Crear tu Cuenta
                </Button>
                <Button color="inherit" onClick={() => navigate('/login-client')}>
                  Ingresa
                </Button>
                <IconButton color="inherit" onClick={() => navigate('/client/cart')}>
                  <ShoppingCart />
                </IconButton>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      <div className="container-fluid bg-light min-vh-100 pb-5" style={{ paddingTop: '80px' }}>
        <Outlet />
      </div>
    </>
  );
};

export default ClientLayout;
