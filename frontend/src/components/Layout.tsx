import { useState } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Button,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  BottomNavigation,
  BottomNavigationAction,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  Menu as MenuIcon,
  Dashboard,
  Add,
  Person,
  Login,
  Logout,
  Lock,
} from '@mui/icons-material'
import { useAuth } from '@/contexts/AuthContext'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeToggle from './ThemeToggle'

const drawerWidth = 240

function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen)
  const handleMenu = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget)
  const handleClose = () => setAnchorEl(null)
  const handleLogout = () => { handleClose(); logout() }

  const menuItems = [
    { text: t('nav.myCapsules'), icon: <Dashboard />, path: '/dashboard' },
    { text: t('nav.createCapsule'), icon: <Add />, path: '/create' },
    { text: t('nav.profile'), icon: <Person />, path: '/profile' },
  ]

  const bottomNavItems = [
    { label: t('nav.myCapsules'), icon: <Dashboard />, path: '/dashboard' },
    { label: t('nav.createCapsule'), icon: <Add />, path: '/create' },
    { label: t('nav.profile'), icon: <Person />, path: '/profile' },
  ]

  const currentBottomNav = bottomNavItems.findIndex(item => item.path === location.pathname)

  const drawer = (
    <Box>
      <Toolbar sx={{ gap: 1 }}>
        <Lock sx={{ color: 'primary.main', fontSize: 24 }} />
        <Box>
          <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            {t('app.name')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1, display: 'block' }}>
            {t('app.tagline')}
          </Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List>
        {menuItems
          .map((item) => (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={location.pathname === item.path}
                onClick={() => setMobileOpen(false)}
                sx={{
                  mx: 1,
                  borderRadius: 2,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(139, 92, 246, 0.12)',
                    '&:hover': { bgcolor: 'rgba(139, 92, 246, 0.18)' },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: location.pathname === item.path ? 'primary.main' : 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            color="inherit"
            aria-label={t('common.openDrawer')}
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 1, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 700, display: { xs: 'block', sm: 'none' } }}>
            {t('app.name')}
          </Typography>

          <Box sx={{ flexGrow: 1, display: { xs: 'none', sm: 'block' } }} />

          <LanguageSwitcher />
          <ThemeToggle />

          {user ? (
            <>
              <IconButton
                size="large"
                aria-label={t('common.accountMenu')}
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleMenu}
                sx={{ ml: 0.5 }}
              >
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: 'primary.main',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                  }}
                >
                  {user.email.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu
                id="menu-appbar"
                anchorEl={anchorEl}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                open={Boolean(anchorEl)}
                onClose={handleClose}
              >
                <MenuItem onClick={() => { handleClose(); navigate('/profile') }}>
                  <Person sx={{ mr: 1, fontSize: 20 }} /> {t('nav.profile')}
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout}>
                  <Logout sx={{ mr: 1, fontSize: 20 }} /> {t('nav.logout')}
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
              <Button
                color="inherit"
                component={Link}
                to="/login"
                startIcon={<Login />}
                sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
              >
                {t('nav.login')}
              </Button>
              <Button
                component={Link}
                to="/register"
                variant="contained"
                size="small"
              >
                {t('nav.register')}
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Desktop sidebar */}
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 }, display: { xs: 'none', sm: 'block' } }}
      >
        <Drawer
          variant="permanent"
          sx={{
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          pb: { xs: 8, sm: 3 },
          pt: { xs: 1, sm: 3 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <Toolbar />
        <Outlet />
      </Box>

      {/* Mobile bottom navigation */}
      {isMobile && (
        <BottomNavigation
          value={currentBottomNav}
          onChange={(_, newValue) => navigate(bottomNavItems[newValue].path)}
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: theme.zIndex.appBar,
            borderTop: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            backdropFilter: 'blur(20px)',
          }}
          showLabels
        >
          {bottomNavItems.map((item) => (
            <BottomNavigationAction
              key={item.path}
              label={item.label}
              icon={item.icon}
              sx={{
                '&.Mui-selected': { color: 'primary.main' },
                minWidth: 'auto',
              }}
            />
          ))}
        </BottomNavigation>
      )}
    </Box>
  )
}

export default Layout
