import { Link } from 'react-router-dom'
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
} from '@mui/material'
import {
  Send,
  Schedule,
  Public,
  Lock,
  Email,
  AccessTime,
} from '@mui/icons-material'
import { useAuth } from '@/contexts/AuthContext'

function HomePage() {
  const { user } = useAuth()

  const features = [
    {
      icon: <Schedule sx={{ fontSize: 48 }} />,
      title: 'Schedule Messages',
      description: 'Send messages to the future - days, months, or years from now',
    },
    {
      icon: <Email sx={{ fontSize: 48 }} />,
      title: 'Email Delivery',
      description: 'Messages are delivered directly to email addresses at the scheduled time',
    },
    {
      icon: <Lock sx={{ fontSize: 48 }} />,
      title: 'Private & Secure',
      description: 'Your messages are encrypted and only accessible to recipients',
    },
    {
      icon: <Public sx={{ fontSize: 48 }} />,
      title: 'Public Capsules',
      description: 'Share public messages with the community',
    },
  ]

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, mb: 8 }}>
        {/* Hero Section */}
        <Box textAlign="center" mb={8}>
          <Typography variant="h2" component="h1" gutterBottom>
            Welcome to FutureMail
          </Typography>
          <Typography variant="h5" color="textSecondary" paragraph>
            Create time capsules and send messages to the future
          </Typography>
          <Box mt={4}>
            {user ? (
              <Button
                component={Link}
                to="/create"
                variant="contained"
                size="large"
                startIcon={<Send />}
              >
                Create Time Capsule
              </Button>
            ) : (
              <Box>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  size="large"
                  sx={{ mr: 2 }}
                >
                  Get Started
                </Button>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  size="large"
                >
                  Sign In
                </Button>
              </Box>
            )}
          </Box>
        </Box>

        {/* Features Section */}
        <Box mb={8}>
          <Typography variant="h4" component="h2" textAlign="center" gutterBottom>
            Features
          </Typography>
          <Grid container spacing={4} mt={2}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card sx={{ height: '100%', textAlign: 'center' }}>
                  <CardContent>
                    <Box color="primary.main" mb={2}>
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" component="h3" gutterBottom>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* How It Works Section */}
        <Box mb={8}>
          <Typography variant="h4" component="h2" textAlign="center" gutterBottom>
            How It Works
          </Typography>
          <Grid container spacing={4} mt={2}>
            <Grid item xs={12} md={4}>
              <Box textAlign="center">
                <Typography variant="h3" color="primary.main">
                  1
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Write Your Message
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Compose a heartfelt message for yourself or someone special
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box textAlign="center">
                <Typography variant="h3" color="primary.main">
                  2
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Set Delivery Date
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Choose when your message should be delivered in the future
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box textAlign="center">
                <Typography variant="h3" color="primary.main">
                  3
                </Typography>
                <Typography variant="h6" gutterBottom>
                  Receive in Future
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  The message will be delivered automatically at the scheduled time
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* CTA Section */}
        <Box textAlign="center" mt={8}>
          <Card sx={{ p: 4, backgroundColor: 'primary.main', color: 'white' }}>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                Start Sending Messages to the Future
              </Typography>
              <Typography variant="body1" paragraph>
                Create your first time capsule today and surprise yourself or loved ones tomorrow
              </Typography>
              <Button
                component={Link}
                to={user ? '/create' : '/register'}
                variant="contained"
                size="large"
                sx={{
                  backgroundColor: 'white',
                  color: 'primary.main',
                  '&:hover': {
                    backgroundColor: 'grey.100',
                  },
                }}
                startIcon={<AccessTime />}
              >
                {user ? 'Create Capsule' : 'Sign Up Now'}
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Container>
  )
}

export default HomePage