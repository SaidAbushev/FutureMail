import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material'
import { Add, Visibility, Edit, Delete } from '@mui/icons-material'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { capsulesService } from '@/services/capsules'
import { CapsuleStatus } from '@/types/capsule'

function DashboardPage() {
  const { data: capsules, isLoading, error } = useQuery({
    queryKey: ['capsules'],
    queryFn: () => capsulesService.getAll(),
  })

  const getStatusColor = (status: CapsuleStatus) => {
    switch (status) {
      case CapsuleStatus.DRAFT:
        return 'default'
      case CapsuleStatus.SCHEDULED:
        return 'primary'
      case CapsuleStatus.DELIVERED:
        return 'success'
      case CapsuleStatus.CANCELLED:
        return 'error'
      default:
        return 'default'
    }
  }

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error">Failed to load capsules</Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          My Time Capsules
        </Typography>
        <Button
          component={Link}
          to="/create"
          variant="contained"
          startIcon={<Add />}
          sx={{ mb: 3 }}
        >
          Create New Capsule
        </Button>
      </Box>

      {capsules && capsules.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" gutterBottom>
              No capsules yet
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              Create your first time capsule to send a message to the future
            </Typography>
            <Button
              component={Link}
              to="/create"
              variant="contained"
              startIcon={<Add />}
            >
              Create Your First Capsule
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {capsules?.map((capsule) => (
            <Grid item xs={12} md={6} lg={4} key={capsule.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" component="h2" gutterBottom noWrap>
                    {capsule.title}
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Chip
                      label={capsule.status}
                      color={getStatusColor(capsule.status)}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    {capsule.is_public && (
                      <Chip label="Public" variant="outlined" size="small" />
                    )}
                  </Box>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    To: {capsule.recipient_email}
                  </Typography>
                  <Typography variant="body2" color="textSecondary" paragraph>
                    Scheduled: {format(new Date(capsule.scheduled_at), 'PPP')}
                  </Typography>
                  {capsule.delivered_at && (
                    <Typography variant="body2" color="success.main">
                      Delivered: {format(new Date(capsule.delivered_at), 'PPP')}
                    </Typography>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    component={Link}
                    to={`/capsule/${capsule.id}`}
                    size="small"
                    startIcon={<Visibility />}
                  >
                    View
                  </Button>
                  {capsule.status === CapsuleStatus.DRAFT && (
                    <>
                      <Button size="small" startIcon={<Edit />}>
                        Edit
                      </Button>
                      <Button size="small" color="error" startIcon={<Delete />}>
                        Delete
                      </Button>
                    </>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  )
}

export default DashboardPage