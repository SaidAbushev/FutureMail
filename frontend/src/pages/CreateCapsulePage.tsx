import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Alert,
  Paper,
  Switch,
  FormControlLabel,
  Slider,
} from '@mui/material'
import { Lock } from '@mui/icons-material'
import { DateTimePicker } from '@mui/x-date-pickers'
import { capsulesService } from '@/services/capsules'

function CreateCapsulePage() {
  const [error, setError] = useState('')
  const [openAtEnabled, setOpenAtEnabled] = useState(false)
  const [openAt, setOpenAt] = useState<Date | null>(null)
  const navigate = useNavigate()
  const { t } = useTranslation()

  const schema = yup.object({
    title: yup.string().min(1).max(200).required(t('create.errors.titleRequired')),
    description: yup.string().optional(),
    threshold_k: yup.number().min(2, t('create.errors.thresholdMin')).required(),
  })

  type FormData = yup.InferType<typeof schema>

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: { threshold_k: 2 },
  })

  const threshold = watch('threshold_k')

  const onSubmit = async (data: FormData) => {
    try {
      setError('')
      const capsule = await capsulesService.create({
        title: data.title,
        description: data.description,
        threshold_k: data.threshold_k,
        open_at: openAtEnabled && openAt ? openAt.toISOString() : undefined,
        open_at_enabled: openAtEnabled,
      })
      navigate(`/capsule/${capsule.id}`)
    } catch (err: any) {
      setError(err.response?.data?.detail || t('create.errors.createFailed'))
    }
  }

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: { xs: 2, sm: 4 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Lock sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            {t('create.title')}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ p: { xs: 3, sm: 4 } }}>
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              label={t('create.capsuleTitle')}
              margin="normal"
              {...register('title')}
              error={!!errors.title}
              helperText={errors.title?.message}
              autoFocus
            />

            <TextField
              fullWidth
              label={t('create.description')}
              margin="normal"
              multiline
              rows={3}
              {...register('description')}
            />

            <Box sx={{ mt: 3, mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                {t('create.threshold')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('create.thresholdHelp', { count: threshold })}
              </Typography>
              <Slider
                value={threshold}
                onChange={(_, val) => setValue('threshold_k', val as number)}
                min={2}
                max={20}
                step={1}
                marks={[
                  { value: 2, label: '2' },
                  { value: 5, label: '5' },
                  { value: 10, label: '10' },
                  { value: 20, label: '20' },
                ]}
                valueLabelDisplay="auto"
                sx={{
                  '& .MuiSlider-thumb': {
                    '&:hover, &.Mui-focusVisible': {
                      boxShadow: '0 0 0 8px rgba(139, 92, 246, 0.16)',
                    },
                  },
                }}
              />
              {errors.threshold_k && (
                <Typography variant="caption" color="error">
                  {errors.threshold_k.message}
                </Typography>
              )}
            </Box>

            <FormControlLabel
              control={
                <Switch
                  checked={openAtEnabled}
                  onChange={(e) => setOpenAtEnabled(e.target.checked)}
                />
              }
              label={t('create.setOpeningDate')}
              sx={{ mb: 2 }}
            />

            {openAtEnabled && (
              <DateTimePicker
                label={t('create.openingDate')}
                value={openAt}
                onChange={setOpenAt}
                disablePast
                slotProps={{ textField: { fullWidth: true, margin: 'normal' } }}
              />
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 3, py: 1.5 }}
              disabled={isSubmitting}
            >
              {isSubmitting ? t('create.creating') : t('create.submit')}
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  )
}

export default CreateCapsulePage
