import { Link, Navigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  useTheme,
  useMediaQuery,
} from '@mui/material'
import {
  Lock,
  Group,
  VpnKey,
  Timer,
} from '@mui/icons-material'
import { useAuth } from '@/contexts/AuthContext'

function HomePage() {
  const { user } = useAuth()
  const { t } = useTranslation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  if (user) return <Navigate to="/dashboard" replace />

  const features = [
    {
      icon: <Lock sx={{ fontSize: 40 }} />,
      title: t('home.features.encryption.title'),
      description: t('home.features.encryption.description'),
    },
    {
      icon: <Group sx={{ fontSize: 40 }} />,
      title: t('home.features.collective.title'),
      description: t('home.features.collective.description'),
    },
    {
      icon: <VpnKey sx={{ fontSize: 40 }} />,
      title: t('home.features.threshold.title'),
      description: t('home.features.threshold.description'),
    },
    {
      icon: <Timer sx={{ fontSize: 40 }} />,
      title: t('home.features.timeLocked.title'),
      description: t('home.features.timeLocked.description'),
    },
  ]

  const steps = [
    { step: '1', title: t('home.steps.create.title'), desc: t('home.steps.create.description') },
    { step: '2', title: t('home.steps.encrypt.title'), desc: t('home.steps.encrypt.description') },
    { step: '3', title: t('home.steps.unlock.title'), desc: t('home.steps.unlock.description') },
  ]

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: { xs: 4, sm: 8 }, mb: { xs: 4, sm: 8 } }}>
        {/* Hero */}
        <Box textAlign="center" mb={{ xs: 6, sm: 8 }}>
          <Typography
            variant={isMobile ? 'h3' : 'h2'}
            component="h1"
            gutterBottom
            sx={{
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, #8b5cf6, #06b6d4)'
                : 'linear-gradient(135deg, #7c3aed, #0891b2)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 700,
            }}
          >
            {t('home.heroTitle')}
          </Typography>
          <Typography
            variant={isMobile ? 'body1' : 'h5'}
            color="text.secondary"
            paragraph
            sx={{ maxWidth: 600, mx: 'auto', lineHeight: 1.6 }}
          >
            {t('home.heroSubtitle')}
          </Typography>
          <Box mt={4} sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            {user ? (
              <Button component={Link} to="/create" variant="contained" size="large">
                {t('home.createCapsule')}
              </Button>
            ) : (
              <>
                <Button component={Link} to="/register" variant="contained" size="large">
                  {t('home.getStarted')}
                </Button>
                <Button component={Link} to="/login" variant="outlined" size="large">
                  {t('home.signIn')}
                </Button>
              </>
            )}
          </Box>
        </Box>

        {/* Features */}
        <Grid container spacing={3} mb={{ xs: 6, sm: 8 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  height: '100%',
                  textAlign: 'center',
                  cursor: 'pointer',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: theme.palette.mode === 'dark'
                      ? '0 0 30px rgba(139, 92, 246, 0.15)'
                      : '0 4px 20px rgba(124, 58, 237, 0.1)',
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box
                    sx={{
                      color: 'primary.main',
                      mb: 2,
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" component="h3" gutterBottom sx={{ fontSize: '1rem' }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* How it works */}
        <Box mb={{ xs: 6, sm: 8 }}>
          <Typography variant={isMobile ? 'h5' : 'h4'} textAlign="center" gutterBottom sx={{ mb: 4 }}>
            {t('home.howItWorks')}
          </Typography>
          <Grid container spacing={4}>
            {steps.map((item) => (
              <Grid item xs={12} md={4} key={item.step}>
                <Box textAlign="center">
                  <Typography
                    variant="h3"
                    sx={{
                      color: 'primary.main',
                      fontWeight: 700,
                      opacity: 0.8,
                      mb: 1,
                    }}
                  >
                    {item.step}
                  </Typography>
                  <Typography variant="h6" gutterBottom sx={{ fontSize: '1.1rem' }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    {item.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* CTA */}
        <Box textAlign="center">
          <Card
            sx={{
              p: { xs: 3, sm: 4 },
              background: theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(6,182,212,0.08))'
                : 'linear-gradient(135deg, rgba(124,58,237,0.06), rgba(8,145,178,0.04))',
              border: '1px solid',
              borderColor: theme.palette.mode === 'dark'
                ? 'rgba(139,92,246,0.2)'
                : 'rgba(124,58,237,0.15)',
            }}
          >
            <CardContent>
              <Typography variant={isMobile ? 'h5' : 'h4'} gutterBottom>
                {t('home.cta.title')}
              </Typography>
              <Typography variant="body1" paragraph color="text.secondary">
                {t('home.cta.description')}
              </Typography>
              <Button
                component={Link}
                to={user ? '/create' : '/register'}
                variant="contained"
                size="large"
              >
                {user ? t('home.createCapsule') : t('home.cta.signUp')}
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Container>
  )
}

export default HomePage
