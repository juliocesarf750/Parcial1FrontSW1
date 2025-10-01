import * as React from 'react';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import PersonAdd from '@mui/icons-material/PersonAdd';
import Settings from '@mui/icons-material/Settings';
import Logout from '@mui/icons-material/Logout';
import HomeIcon from '@mui/icons-material/Home';
import FolderIcon from '@mui/icons-material/Folder';
import { useNavigate } from 'react-router-dom';

export default function AccountMenu() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const logout = () => {
    localStorage.removeItem('email');
    localStorage.removeItem('id');
    localStorage.removeItem('usuario');
    localStorage.removeItem('datouser');
    localStorage.removeItem('permiso');
    localStorage.removeItem('token');
    navigate('/login');
  };

  const inicio =()=> {
    navigate('/');
  }

  const misproyectos =()=> {
    navigate('/misproyectos');
  }

  const misproyectoscompartidos=()=>{
    navigate('/misproyectosCompartidos');
  }

  const proyectoscolaborativos=()=>{
    navigate('/proyectosCompartidos');
  }

  const nombre = localStorage.getItem('usuario');

  return (
    <React.Fragment>
      <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center' }}>
        <Tooltip title={nombre}>
          <IconButton
            onClick={handleClick}
            size="small"
            sx={{ ml: 2 }}
            aria-controls={open ? 'account-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
          >
                      <Avatar sx={{ width: 32, height: 32 }}>
                          {nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </Avatar>
          </IconButton>
        </Tooltip>
      </Box>
      <Menu
        anchorEl={anchorEl}
        id="account-menu"
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              overflow: 'visible',
              filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
              mt: 1.5,
              '& .MuiAvatar-root': {
                width: 32,
                height: 32,
                ml: -0.5,
                mr: 1,
              },
              '&::before': {
                content: '""',
                display: 'block',
                position: 'absolute',
                top: 0,
                right: 14,
                width: 10,
                height: 10,
                bgcolor: 'background.paper',
                transform: 'translateY(-50%) rotate(45deg)',
                zIndex: 0,
              },
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleClose}>
          <Avatar /> {nombre}
        </MenuItem>
       
        <Divider />
        <MenuItem onClick={()=>{handleClose(),inicio()}}>
          <ListItemIcon>
            <HomeIcon fontSize="small" />
          </ListItemIcon>
          Inicio
        </MenuItem>
        <MenuItem onClick={()=>{handleClose(),misproyectos()}}>
          <ListItemIcon>
            <FolderIcon fontSize="small" />
          </ListItemIcon>
          Mis proyectos
        </MenuItem>
        <MenuItem onClick={()=>{handleClose(),misproyectoscompartidos()}}>
          <ListItemIcon>
            <FolderIcon fontSize="small" />
          </ListItemIcon>
          Mis proyectos compartidos
        </MenuItem>
        <MenuItem onClick={()=>{handleClose(),proyectoscolaborativos()}}>
          <ListItemIcon>
            <FolderIcon fontSize="small" />
          </ListItemIcon>
          Proyectos en los que participo
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            logout();
          }}
        >
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </React.Fragment>
  );
}
