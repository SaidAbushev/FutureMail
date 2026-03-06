import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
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
  LinearProgress,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useTheme,
} from '@mui/material'
import { Add, Visibility, Lock, LockOpen, Group, DeleteForever } from '@mui/icons-material'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { formatDate } from '@/utils/date'
import { capsulesService } from '@/services/capsules'
import { CapsuleState } from '@/types/capsule'

const STATE_COLORS: Record<CapsuleState, 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info'> = {
  [CapsuleState.INVITATION]: 'info',
  [CapsuleState.MESSAGE_COLLECTION]: 'warning',
  [CapsuleState.DEPOSIT_COLLECTION]: 'warning',
  [CapsuleState.SEALED]: 'primary',
  [CapsuleState.OPENED]: 'success',
  [CapsuleState.CANCELLED]: 'error',
}

const STATE_PROGRESS: Record<CapsuleState, number> = {
  [CapsuleState.INVITATION]: 20,
  [CapsuleState.MESSAGE_COLLECTION]: 40,
  [CapsuleState.DEPOSIT_COLLECTION]: 60,
  [CapsuleState.SEALED]: 80,
  [CapsuleState.OPENED]: 100,
  [CapsuleState.CANCELLED]: 0,
}

function DashboardPage() {
  const { t } = useTranslation()
  const theme = useTheme()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null)

  const { data: capsules, isLoading, error } = useQuery({
    queryKey: ['capsules'],
    queryFn: () => capsulesService.getAll(),
  })

  const deleteCapsule = useMutation({
    mutationFn: (id: number) => capsulesService.delete(id),
    onSuccess: () => {
      setDeleteTarget(null)
      queryClient.invalidateQueries({ queryKey: ['capsules'] })
    },
    onError: () => setDeleteTarget(null),
  })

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
        <Alert severity="error">{t('dashboard.loadError')}</Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          {t('dashboard.title')}
        </Typography>
        <Button
          component={Link}
          to="/create"
          variant="contained"
          startIcon={<Add />}
          sx={{ mb: 3 }}
        >
          {t('dashboard.createNew')}
        </Button>
      </Box>

      {capsules && capsules.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: { xs: 6, sm: 8 } }}>
            <Lock sx={{ fontSize: 56, color: 'primary.main', mb: 2, opacity: 0.7 }} />
            <Typography variant="h6" gutterBottom>
              {t('dashboard.empty.title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              {t('dashboard.empty.description')}
            </Typography>
            <Button component={Link} to="/create" variant="contained" startIcon={<Add />}>
              {t('dashboard.empty.cta')}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {capsules?.map((capsule) => (
            <Grid item xs={12} sm={6} lg={4} key={capsule.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: theme.palette.mode === 'dark'
                      ? '0 0 30px rgba(139, 92, 246, 0.15)'
                      : '0 4px 20px rgba(124, 58, 237, 0.1)',
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                    {capsule.state === CapsuleState.OPENED ? (
                      <LockOpen sx={{ mr: 1, color: 'success.main', fontSize: 22 }} />
                    ) : (
                      <Lock sx={{ mr: 1, color: 'primary.main', fontSize: 22 }} />
                    )}
                    <Typography variant="h6" component="h2" noWrap sx={{ flexGrow: 1, fontSize: '1rem' }}>
                      {capsule.title}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip
                      label={t(`dashboard.states.${capsule.state}`)}
                      color={STATE_COLORS[capsule.state]}
                      size="small"
                    />
                    <Chip
                      icon={<Group />}
                      label={`${capsule.participants_count} / k=${capsule.threshold_k}`}
                      variant="outlined"
                      size="small"
                    />
                  </Box>

                  {capsule.state !== CapsuleState.CANCELLED && (
                    <LinearProgress
                      variant="determinate"
                      value={STATE_PROGRESS[capsule.state]}
                      sx={{ mb: 2 }}
                    />
                  )}

                  {capsule.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }} noWrap>
                      {capsule.description}
                    </Typography>
                  )}

                  {capsule.open_at_enabled && capsule.open_at && (
                    <Typography variant="body2" color="text.secondary">
                      {t('dashboard.opens')}: {formatDate(capsule.open_at)}
                    </Typography>
                  )}

                  {capsule.opened_at && (
                    <Typography variant="body2" color="success.main">
                      {t('dashboard.opened')}: {formatDate(capsule.opened_at)}
                    </Typography>
                  )}

                  <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                    {t('dashboard.created')}: {formatDate(capsule.created_at)}
                  </Typography>
                </CardContent>
                <CardActions sx={{ px: 3, pb: 2, justifyContent: 'space-between' }}>
                  <Button
                    component={Link}
                    to={`/capsule/${capsule.id}`}
                    size="small"
                    startIcon={<Visibility />}
                  >
                    {t('dashboard.view')}
                  </Button>
                  {capsule.admin_user_id === user?.id &&
                    (capsule.state === CapsuleState.INVITATION || capsule.participants_count <= 1) && (
                    <Tooltip title={t('capsule.admin.deleteCapsule')}>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeleteTarget(capsule.id)
                        }}
                      >
                        <DeleteForever fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
      <Dialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
      >
        <DialogTitle>{t('capsule.admin.deleteConfirmTitle')}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t('capsule.admin.deleteConfirmText')}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>{t('capsule.admin.cancel')}</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => deleteTarget && deleteCapsule.mutate(deleteTarget)}
            disabled={deleteCapsule.isPending}
          >
            {t('capsule.admin.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}

export default DashboardPage
