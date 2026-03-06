import { Outlet, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
} from '@mui/material'
import { Lock, Login } from '@mui/icons-material'
import { useAuth } from '@/contexts/AuthContext'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeToggle from './ThemeToggle'

function PublicLayout() {
  const { t } = useTranslation()
  const { user } = useAuth()

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 1 }}>
            <Box
              component={Link}
              to="/"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                textDecoration: 'none',
                color: 'text.primary',
                mr: 'auto',
              }}
            >
              <Lock sx={{ color: 'primary.main', fontSize: 24 }} />
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                  {t('app.name')}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1, display: 'block' }}>
                  {t('app.tagline')}
                </Typography>
              </Box>
            </Box>

            <LanguageSwitcher />
            <ThemeToggle />

            {user ? (
              <Button
                component={Link}
                to="/dashboard"
                variant="contained"
                size="small"
              >
                {t('nav.myCapsules')}
              </Button>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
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
        </Container>
      </AppBar>

      <Box sx={{ flex: 1 }}>
        <Outlet />
      </Box>
    </Box>
  )
}

export default PublicLayout
