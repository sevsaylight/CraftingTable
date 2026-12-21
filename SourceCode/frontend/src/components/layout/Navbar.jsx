import { useState } from 'react';
import {
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import LogoutIcon from '@mui/icons-material/Logout';
import StorefrontIcon from '@mui/icons-material/Storefront';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Navbar() {
  const { isAuthenticated, isAdmin, profile, firebaseUser, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);

  const displayName = profile?.fullName || firebaseUser?.displayName || firebaseUser?.email || 'Account';

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : '/catalog');
    setDrawerOpen(false);
  };

  const handleLogout = async () => {
    setAnchorEl(null);
    setDrawerOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <>
      <AppBar position="sticky" elevation={0}>
        <Container maxWidth="lg" disableGutters>
          <Toolbar sx={{ gap: 1.5, px: { xs: 1.5, sm: 2 } }}>
            <IconButton
              color="inherit"
              edge="start"
              aria-label="Open navigation"
              onClick={() => setDrawerOpen(true)}
              sx={{ display: { md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>

            <Stack
              component={RouterLink}
              to="/"
              direction="row"
              spacing={1}
              sx={{
                color: 'inherit',
                textDecoration: 'none',
                mr: { md: 2 },
                flexGrow: { xs: 1, md: 0 },
                alignItems: 'center',
              }}
            >
              <Inventory2Icon sx={{ color: 'primary.light' }} />
              <Typography variant="h6" component="span" sx={{ fontWeight: 800, letterSpacing: '-0.02em' }}>
                CraftingTable
              </Typography>
            </Stack>

            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={{ flexGrow: 1, maxWidth: 420, display: { xs: 'none', md: 'block' } }}
            >
              <TextField
                size="small"
                fullWidth
                placeholder="Search books, discs, sets, or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                slotProps={{
                  htmlInput: { 'aria-label': 'Search catalog' },
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton type="submit" size="small" aria-label="Submit search">
                          <SearchIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: 1,
                }}
              />
            </Box>

            <Stack direction="row" spacing={0.5} sx={{ ml: 'auto', alignItems: 'center' }}>
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
                <Button color="inherit" component={RouterLink} to="/catalog">
                  Catalog
                </Button>
                {isAuthenticated && (
                  <Button color="inherit" component={RouterLink} to="/orders">
                    Orders
                  </Button>
                )}
                {isAdmin && (
                  <Button
                    color="inherit"
                    component={RouterLink}
                    to="/admin"
                    startIcon={<AdminPanelSettingsIcon />}
                  >
                    Admin
                  </Button>
                )}
              </Box>

              <IconButton
                color="inherit"
                component={RouterLink}
                to="/cart"
                aria-label={`Shopping cart with ${totalItems} items`}
              >
                <Badge badgeContent={totalItems} color="primary">
                  <ShoppingCartIcon />
                </Badge>
              </IconButton>

              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1, ml: 1 }}>
                {isAuthenticated ? (
                  <>
                    <Button
                      color="inherit"
                      startIcon={<AccountCircleIcon />}
                      onClick={(e) => setAnchorEl(e.currentTarget)}
                    >
                      {displayName.length > 16 ? `${displayName.slice(0, 16)}...` : displayName}
                    </Button>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={() => setAnchorEl(null)}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                      <MenuItem component={RouterLink} to="/orders" onClick={() => setAnchorEl(null)}>
                        <ListItemIcon>
                          <ReceiptLongIcon fontSize="small" />
                        </ListItemIcon>
                        My Orders
                      </MenuItem>
                      {isAdmin && (
                        <MenuItem component={RouterLink} to="/admin" onClick={() => setAnchorEl(null)}>
                          <ListItemIcon>
                            <AdminPanelSettingsIcon fontSize="small" />
                          </ListItemIcon>
                          Admin Panel
                        </MenuItem>
                      )}
                      <Divider />
                      <MenuItem onClick={handleLogout}>
                        <ListItemIcon>
                          <LogoutIcon fontSize="small" />
                        </ListItemIcon>
                        Sign out
                      </MenuItem>
                    </Menu>
                  </>
                ) : (
                  <>
                    <Button color="inherit" component={RouterLink} to="/login">
                      Sign in
                    </Button>
                    <Button variant="contained" color="primary" component={RouterLink} to="/register">
                      Register
                    </Button>
                  </>
                )}
              </Box>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 280, p: 2 }} role="presentation">
          <Stack
            direction="row"
            sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              CraftingTable
            </Typography>
            <IconButton aria-label="Close navigation" onClick={() => setDrawerOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>

          <Box component="form" onSubmit={handleSearchSubmit} sx={{ mb: 2 }}>
            <TextField
              size="small"
              fullWidth
              label="Search catalog"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton type="submit" size="small" aria-label="Submit search">
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          <Divider sx={{ mb: 1 }} />

          <List disablePadding>
            <ListItem disablePadding>
              <ListItemButton component={RouterLink} to="/" onClick={() => setDrawerOpen(false)}>
                <ListItemIcon>
                  <Inventory2Icon />
                </ListItemIcon>
                <ListItemText primary="Home" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton component={RouterLink} to="/catalog" onClick={() => setDrawerOpen(false)}>
                <ListItemIcon>
                  <StorefrontIcon />
                </ListItemIcon>
                <ListItemText primary="Catalog" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton component={RouterLink} to="/cart" onClick={() => setDrawerOpen(false)}>
                <ListItemIcon>
                  <ShoppingCartIcon />
                </ListItemIcon>
                <ListItemText primary={`Cart (${totalItems})`} />
              </ListItemButton>
            </ListItem>

            {isAuthenticated && (
              <ListItem disablePadding>
                <ListItemButton component={RouterLink} to="/orders" onClick={() => setDrawerOpen(false)}>
                  <ListItemIcon>
                    <ReceiptLongIcon />
                  </ListItemIcon>
                  <ListItemText primary="My Orders" />
                </ListItemButton>
              </ListItem>
            )}

            {isAdmin && (
              <ListItem disablePadding>
                <ListItemButton component={RouterLink} to="/admin" onClick={() => setDrawerOpen(false)}>
                  <ListItemIcon>
                    <AdminPanelSettingsIcon />
                  </ListItemIcon>
                  <ListItemText primary="Admin Panel" />
                </ListItemButton>
              </ListItem>
            )}
          </List>

          <Divider sx={{ my: 2 }} />

          {isAuthenticated ? (
            <Stack spacing={1}>
              <Typography variant="body2" color="text.secondary" sx={{ px: 1 }}>
                Signed in as <strong>{displayName}</strong>
              </Typography>
              <Button variant="outlined" startIcon={<LogoutIcon />} onClick={handleLogout}>
                Sign out
              </Button>
            </Stack>
          ) : (
            <Stack spacing={1}>
              <Button
                variant="contained"
                component={RouterLink}
                to="/register"
                onClick={() => setDrawerOpen(false)}
              >
                Register
              </Button>
              <Button
                variant="outlined"
                component={RouterLink}
                to="/login"
                onClick={() => setDrawerOpen(false)}
              >
                Sign in
              </Button>
            </Stack>
          )}
        </Box>
      </Drawer>
    </>
  );
}
