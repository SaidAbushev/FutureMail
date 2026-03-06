import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {
  Container,
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Alert,
  Chip,
  Divider,
  InputAdornment,
  IconButton,
} from '@mui/material'
import {
  Person,
  Email,
  Visibility,
  VisibilityOff,
  CheckCircle,
  Cancel,
} from '@mui/icons-material'
import { formatDate } from '@/utils/date'
import { useAuth } from '@/contexts/AuthContext'
import { authService } from '@/services/auth'

function ProfilePage() {
  const { user } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const { t } = useTranslation()

  const passwordSchema = yup.object({
    current_password: yup.string().required(t('profile.errors.currentRequired')),
    new_password: yup.string().min(8, t('profile.errors.newMin')).required(t('profile.errors.newRequired')),
    confirm_password: yup
      .string()
      .oneOf([yup.ref('new_password')], t('profile.errors.confirmMatch'))
      .required(t('profile.errors.confirmRequired')),
  })

  type PasswordFormData = yup.InferType<typeof passwordSchema>

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordFormData>({
    resolver: yupResolver(passwordSchema),
  })

  const onSubmit = async (data: PasswordFormData) => {
    try {
      setError('')
      setSuccess('')
      await authService.changePassword(data.current_password, data.new_password)
      setSuccess(t('profile.success'))
      reset()
    } catch (err: any) {
      setError(err.response?.data?.detail || t('profile.errors.changeFailed'))
    }
  }

  if (!user) return null

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: { xs: 2, sm: 4 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Person sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            {t('profile.title')}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 }, mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            {t('profile.accountInfo')}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            <Email sx={{ color: 'text.secondary', fontSize: 20 }} />
            <Typography>{user.email}</Typography>
            <Chip
              icon={user.email_verified ? <CheckCircle /> : <Cancel />}
              label={user.email_verified ? t('profile.verified') : t('profile.notVerified')}
              color={user.email_verified ? 'success' : 'warning'}
              size="small"
              variant="outlined"
            />
          </Box>

          <Typography variant="body2" color="text.secondary">
            {t('profile.memberSince', { date: formatDate(user.created_at) })}
          </Typography>
        </Paper>

        <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 } }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            {t('profile.changePassword')}
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                {error}
              </Alert>
            )}
            {success && (
              <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
                {success}
              </Alert>
            )}

            <TextField
              fullWidth
              margin="normal"
              label={t('profile.currentPassword')}
              type={showPassword ? 'text' : 'password'}
              {...register('current_password')}
              error={!!errors.current_password}
              helperText={errors.current_password?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              margin="normal"
              label={t('profile.newPassword')}
              type={showPassword ? 'text' : 'password'}
              {...register('new_password')}
              error={!!errors.new_password}
              helperText={errors.new_password?.message}
            />

            <TextField
              fullWidth
              margin="normal"
              label={t('profile.confirmNewPassword')}
              type={showPassword ? 'text' : 'password'}
              {...register('confirm_password')}
              error={!!errors.confirm_password}
              helperText={errors.confirm_password?.message}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 2, py: 1.5 }}
              disabled={isSubmitting}
            >
              {isSubmitting ? t('profile.changing') : t('profile.submit')}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  )
}

export default ProfilePage
