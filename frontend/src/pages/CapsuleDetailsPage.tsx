import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  Button,
  TextField,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  Lock,
  LockOpen,
  Person,
  PersonAdd,
  Check,
  Close,
  Message,
  VpnKey,
  LocationOn,
  Timer,
  Delete,
  DeleteForever,
} from '@mui/icons-material'
import { formatDate } from '@/utils/date'
import { capsulesService } from '@/services/capsules'
import { CapsuleState, CapsuleMessage, Participant } from '@/types/capsule'
import { useAuth } from '@/contexts/AuthContext'
import { generateKey, exportKey, importKey, encrypt, decrypt } from '@/crypto'

function CapsuleDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const capsuleId = Number(id)
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const [inviteEmail, setInviteEmail] = useState('')
  const [actionError, setActionError] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [unlockSecret, setUnlockSecret] = useState('')
  const [messageText, setMessageText] = useState('')
  const [encryptionKey, setEncryptionKey] = useState('')
  const [decryptKey, setDecryptKey] = useState('')
  const [decryptedMessages, setDecryptedMessages] = useState<Record<number, string>>({})
  const [decryptError, setDecryptError] = useState('')
  const [depositDesc, setDepositDesc] = useState('')
  const [depositLat, setDepositLat] = useState('')
  const [depositLng, setDepositLng] = useState('')

  const STEPS = [
    t('capsule.steps.invitation'),
    t('capsule.steps.messages'),
    t('capsule.steps.deposits'),
    t('capsule.steps.sealed'),
    t('capsule.steps.opened'),
  ]

  const STATE_TO_STEP: Record<CapsuleState, number> = {
    [CapsuleState.INVITATION]: 0,
    [CapsuleState.MESSAGE_COLLECTION]: 1,
    [CapsuleState.DEPOSIT_COLLECTION]: 2,
    [CapsuleState.SEALED]: 3,
    [CapsuleState.OPENED]: 4,
    [CapsuleState.CANCELLED]: -1,
  }

  const { data: capsule, isLoading } = useQuery({
    queryKey: ['capsule', capsuleId],
    queryFn: () => capsulesService.getById(capsuleId),
  })

  const { data: participants } = useQuery({
    queryKey: ['participants', capsuleId],
    queryFn: () => capsulesService.getParticipants(capsuleId),
    enabled: !!capsule,
  })

  const { data: deposits } = useQuery({
    queryKey: ['deposits', capsuleId],
    queryFn: () => capsulesService.getDeposits(capsuleId),
    enabled: !!capsule && (capsule.state === CapsuleState.SEALED || capsule.state === CapsuleState.OPENED || capsule.state === CapsuleState.DEPOSIT_COLLECTION),
  })

  const { data: unlockStatus } = useQuery({
    queryKey: ['unlockStatus', capsuleId],
    queryFn: () => capsulesService.getUnlockStatus(capsuleId),
    enabled: !!capsule && capsule.state === CapsuleState.SEALED,
  })

  const { data: messages } = useQuery({
    queryKey: ['messages', capsuleId],
    queryFn: () => capsulesService.getMessages(capsuleId),
    enabled: !!capsule && capsule.state === CapsuleState.OPENED,
  })

  const { data: messageStatus } = useQuery({
    queryKey: ['messageStatus', capsuleId],
    queryFn: () => capsulesService.getMessageStatus(capsuleId),
    enabled: !!capsule && capsule.state === CapsuleState.MESSAGE_COLLECTION,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['capsule', capsuleId] })
    queryClient.invalidateQueries({ queryKey: ['participants', capsuleId] })
    queryClient.invalidateQueries({ queryKey: ['unlockStatus', capsuleId] })
    queryClient.invalidateQueries({ queryKey: ['messageStatus', capsuleId] })
  }

  const addParticipant = useMutation({
    mutationFn: () => capsulesService.addParticipant(capsuleId, inviteEmail),
    onSuccess: () => { setInviteEmail(''); setActionError(''); invalidate() },
    onError: (err: any) => setActionError(err.response?.data?.detail || t('common.error')),
  })

  const acceptInvite = useMutation({
    mutationFn: () => capsulesService.acceptInvite(capsuleId),
    onSuccess: invalidate,
  })

  const declineInvite = useMutation({
    mutationFn: () => capsulesService.declineInvite(capsuleId),
    onSuccess: invalidate,
  })

  const transition = useMutation({
    mutationFn: (state: CapsuleState) => capsulesService.transition(capsuleId, state),
    onSuccess: invalidate,
    onError: (err: any) => setActionError(err.response?.data?.detail || t('common.error')),
  })

  const submitUnlock = useMutation({
    mutationFn: () => capsulesService.submitUnlockSecret(capsuleId, unlockSecret),
    onSuccess: () => { setUnlockSecret(''); invalidate() },
    onError: (err: any) => setActionError(err.response?.data?.detail || t('common.error')),
  })

  const openCapsule = useMutation({
    mutationFn: () => capsulesService.openCapsule(capsuleId),
    onSuccess: invalidate,
    onError: (err: any) => setActionError(err.response?.data?.detail || t('common.error')),
  })

  const submitMessage = useMutation({
    mutationFn: async () => {
      let keyB64 = encryptionKey
      if (!keyB64) {
        const key = await generateKey()
        keyB64 = await exportKey(key)
        setEncryptionKey(keyB64)
      }
      const key = await importKey(keyB64)
      const { ciphertext, nonce } = await encrypt(key, messageText, `capsule:${capsuleId}`)
      return capsulesService.submitMessage(capsuleId, ciphertext, nonce, `capsule:${capsuleId}`)
    },
    onSuccess: () => { setMessageText(''); invalidate() },
    onError: (err: any) => setActionError(err.response?.data?.detail || t('common.error')),
  })

  const submitDeposit = useMutation({
    mutationFn: () => capsulesService.submitDeposit(capsuleId, {
      description: depositDesc || undefined,
      latitude: depositLat ? parseFloat(depositLat) : undefined,
      longitude: depositLng ? parseFloat(depositLng) : undefined,
    }),
    onSuccess: () => {
      setDepositDesc('')
      setDepositLat('')
      setDepositLng('')
      invalidate()
      queryClient.invalidateQueries({ queryKey: ['deposits', capsuleId] })
    },
    onError: (err: any) => setActionError(err.response?.data?.detail || t('common.error')),
  })

  const deleteCapsule = useMutation({
    mutationFn: () => capsulesService.delete(capsuleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['capsules'] })
      navigate('/dashboard')
    },
    onError: (err: any) => {
      setDeleteDialogOpen(false)
      setActionError(err.response?.data?.detail || t('common.error'))
    },
  })

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" mt={8}>
        <CircularProgress />
      </Box>
    )
  }

  if (!capsule) {
    return <Alert severity="error">{t('capsule.notFound')}</Alert>
  }

  const handleDecrypt = async () => {
    if (!decryptKey || !messages) return
    setDecryptError('')
    try {
      const key = await importKey(decryptKey)
      const results: Record<number, string> = {}
      for (const msg of messages) {
        try {
          results[msg.id] = await decrypt(key, msg.ciphertext, msg.nonce, msg.aad || undefined)
        } catch {
          results[msg.id] = t('capsule.opened.wrongKey')
        }
      }
      setDecryptedMessages(results)
    } catch {
      setDecryptError(t('capsule.opened.invalidKey'))
    }
  }

  const isAdmin = capsule.admin_user_id === user?.id
  const currentStep = STATE_TO_STEP[capsule.state]
  const myParticipant = participants?.find((p: Participant) => p.user_id === user?.id)
  const isPending = myParticipant?.invite_status === 'pending'

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: { xs: 2, sm: 4 } }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 3, gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1, minWidth: 0 }}>
            {capsule.state === CapsuleState.OPENED ? (
              <LockOpen sx={{ fontSize: 36, color: 'success.main', mr: 2, flexShrink: 0 }} />
            ) : (
              <Lock sx={{ fontSize: 36, color: 'primary.main', mr: 2, flexShrink: 0 }} />
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography variant={isMobile ? 'h5' : 'h4'} sx={{ fontWeight: 700 }}>
                {capsule.title}
              </Typography>
              {capsule.description && (
                <Typography variant="body2" color="text.secondary">
                  {capsule.description}
                </Typography>
              )}
            </Box>
          </Box>
          <Chip
            label={t(`dashboard.states.${capsule.state}`)}
            color={capsule.state === CapsuleState.OPENED ? 'success' : capsule.state === CapsuleState.CANCELLED ? 'error' : 'primary'}
          />
        </Box>

        {/* Progress Stepper */}
        {capsule.state !== CapsuleState.CANCELLED && (
          <Stepper
            activeStep={currentStep}
            alternativeLabel={!isMobile}
            orientation={isMobile ? 'vertical' : 'horizontal'}
            sx={{ mb: 4 }}
          >
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        )}

        {actionError && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setActionError('')}>
            {actionError}
          </Alert>
        )}

        {/* Pending invite banner */}
        {isPending && (
          <Alert
            severity="info"
            sx={{ mb: 3 }}
            action={
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Button color="inherit" size="small" onClick={() => acceptInvite.mutate()} startIcon={<Check />}>
                  {t('capsule.accept')}
                </Button>
                <Button color="inherit" size="small" onClick={() => declineInvite.mutate()} startIcon={<Close />}>
                  {t('capsule.decline')}
                </Button>
              </Box>
            }
          >
            {t('capsule.inviteBanner')}
          </Alert>
        )}

        {/* Info Card */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 3 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">{t('capsule.info.threshold')}</Typography>
                <Typography variant="h6">{capsule.threshold_k} {t('capsule.info.of')} {capsule.participants_count}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">{t('capsule.info.participants')}</Typography>
                <Typography variant="h6">{capsule.participants_count}</Typography>
              </Box>
              {capsule.open_at_enabled && capsule.open_at && (
                <Box>
                  <Typography variant="caption" color="text.secondary">{t('capsule.info.opens')}</Typography>
                  <Typography variant="h6" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                    {formatDate(capsule.open_at, 'PPP p')}
                  </Typography>
                </Box>
              )}
              <Box>
                <Typography variant="caption" color="text.secondary">{t('capsule.info.created')}</Typography>
                <Typography variant="h6" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                  {formatDate(capsule.created_at)}
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Participants */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Person sx={{ fontSize: 22 }} />
              {t('capsule.participants.title')}
            </Typography>
            <List disablePadding>
              {participants?.map((p: Participant) => (
                <ListItem
                  key={p.id}
                  sx={{ px: 0 }}
                  secondaryAction={
                    isAdmin && p.role !== 'admin' && capsule.state === CapsuleState.INVITATION ? (
                      <IconButton edge="end" onClick={() => capsulesService.removeParticipant(capsuleId, p.user_id).then(invalidate)} size="small">
                        <Delete fontSize="small" />
                      </IconButton>
                    ) : null
                  }
                >
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    {p.invite_status === 'accepted' ? <Check color="success" fontSize="small" /> :
                     p.invite_status === 'declined' ? <Close color="error" fontSize="small" /> :
                     <Timer color="warning" fontSize="small" />}
                  </ListItemIcon>
                  <ListItemText
                    primary={p.user_email}
                    secondary={`${p.role} - ${t(`capsule.participants.${p.invite_status}`)}`}
                    primaryTypographyProps={{ fontSize: '0.9rem' }}
                  />
                </ListItem>
              ))}
            </List>

            {isAdmin && capsule.state === CapsuleState.INVITATION && (
              <Box sx={{ display: 'flex', gap: 1, mt: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <TextField
                  size="small"
                  label={t('capsule.participants.emailLabel')}
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  sx={{ flexGrow: 1 }}
                />
                <Button
                  variant="contained"
                  startIcon={<PersonAdd />}
                  onClick={() => addParticipant.mutate()}
                  disabled={!inviteEmail || addParticipant.isPending}
                  sx={{ minWidth: { sm: 120 } }}
                >
                  {t('capsule.participants.invite')}
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Message Status & Submission */}
        {capsule.state === CapsuleState.MESSAGE_COLLECTION && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Message sx={{ fontSize: 22 }} />
                {t('capsule.messages.title')}
              </Typography>
              {messageStatus && (
                <>
                  <LinearProgress
                    variant="determinate"
                    value={(messageStatus.messages_submitted / messageStatus.total_participants) * 100}
                    sx={{ mb: 1 }}
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {t('capsule.messages.submitted', {
                      count: messageStatus.messages_submitted,
                      total: messageStatus.total_participants,
                    })}
                  </Typography>
                </>
              )}
              {myParticipant?.invite_status === 'accepted' && (
                <Box sx={{ mt: 1 }}>
                  {encryptionKey && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>{t('capsule.messages.saveKey')}</Typography>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all', mb: 1 }}>
                        {encryptionKey}
                      </Typography>
                      <Typography variant="caption">
                        {t('capsule.messages.keyWarning')}
                      </Typography>
                    </Alert>
                  )}
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label={t('capsule.messages.placeholder')}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    sx={{ mb: 1 }}
                  />
                  <Button
                    variant="contained"
                    onClick={() => submitMessage.mutate()}
                    disabled={!messageText || submitMessage.isPending}
                    startIcon={<Message />}
                  >
                    {t('capsule.messages.submit')}
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        )}

        {/* Deposits */}
        {(deposits && deposits.length > 0) || capsule.state === CapsuleState.DEPOSIT_COLLECTION ? (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn sx={{ fontSize: 22 }} />
                {t('capsule.deposits.title')}
              </Typography>
              {deposits && deposits.length > 0 && (
                <List disablePadding>
                  {deposits.map((d) => (
                    <ListItem key={d.id} sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}><VpnKey fontSize="small" /></ListItemIcon>
                      <ListItemText
                        primary={d.description || t('capsule.deposits.noDescription')}
                        secondary={d.latitude && d.longitude ? `${d.latitude.toFixed(4)}, ${d.longitude.toFixed(4)}` : t('capsule.deposits.noCoordinates')}
                        primaryTypographyProps={{ fontSize: '0.9rem' }}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
              {capsule.state === CapsuleState.DEPOSIT_COLLECTION && myParticipant?.invite_status === 'accepted' && (
                <Box sx={{ mt: 2 }}>
                  <Divider sx={{ mb: 2 }} />
                  <Typography variant="subtitle2" gutterBottom>{t('capsule.deposits.addTitle')}</Typography>
                  <TextField
                    fullWidth
                    size="small"
                    label={t('capsule.deposits.descriptionLabel')}
                    value={depositDesc}
                    onChange={(e) => setDepositDesc(e.target.value)}
                    sx={{ mb: 1 }}
                  />
                  <Box sx={{ display: 'flex', gap: 1, mb: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
                    <TextField
                      size="small"
                      label={t('capsule.deposits.latitude')}
                      type="number"
                      value={depositLat}
                      onChange={(e) => setDepositLat(e.target.value)}
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      size="small"
                      label={t('capsule.deposits.longitude')}
                      type="number"
                      value={depositLng}
                      onChange={(e) => setDepositLng(e.target.value)}
                      sx={{ flex: 1 }}
                    />
                  </Box>
                  <Button
                    variant="contained"
                    onClick={() => submitDeposit.mutate()}
                    disabled={submitDeposit.isPending}
                    startIcon={<LocationOn />}
                  >
                    {t('capsule.deposits.submit')}
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        ) : null}

        {/* Unlock */}
        {capsule.state === CapsuleState.SEALED && unlockStatus && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <VpnKey sx={{ fontSize: 22 }} />
                {t('capsule.unlock.title')}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(unlockStatus.valid_submissions / unlockStatus.threshold_k) * 100}
                sx={{ mb: 1 }}
                color={unlockStatus.is_ready ? 'success' : 'primary'}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('capsule.unlock.submitted', {
                  count: unlockStatus.valid_submissions,
                  total: unlockStatus.threshold_k,
                })}
              </Typography>

              <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
                <TextField
                  size="small"
                  label={t('capsule.unlock.secretLabel')}
                  type="password"
                  value={unlockSecret}
                  onChange={(e) => setUnlockSecret(e.target.value)}
                  sx={{ flexGrow: 1 }}
                />
                <Button
                  variant="contained"
                  onClick={() => submitUnlock.mutate()}
                  disabled={!unlockSecret || submitUnlock.isPending}
                  sx={{ minWidth: { sm: 120 } }}
                >
                  {t('capsule.unlock.submit')}
                </Button>
              </Box>

              {unlockStatus.is_ready && (
                <Button
                  variant="contained"
                  color="success"
                  fullWidth
                  sx={{ mt: 2 }}
                  startIcon={<LockOpen />}
                  onClick={() => openCapsule.mutate()}
                  disabled={openCapsule.isPending}
                >
                  {t('capsule.unlock.openCapsule')}
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Opened messages */}
        {capsule.state === CapsuleState.OPENED && messages && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Message sx={{ fontSize: 22 }} />
                {t('capsule.opened.title')} ({messages.length})
              </Typography>

              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <TextField
                  size="small"
                  label={t('capsule.opened.decryptKeyLabel')}
                  type="password"
                  value={decryptKey}
                  onChange={(e) => setDecryptKey(e.target.value)}
                  sx={{ flexGrow: 1 }}
                />
                <Button
                  variant="contained"
                  onClick={handleDecrypt}
                  disabled={!decryptKey}
                  sx={{ minWidth: { sm: 120 } }}
                >
                  {t('capsule.opened.decrypt')}
                </Button>
              </Box>
              {decryptError && (
                <Alert severity="error" sx={{ mb: 1 }}>{decryptError}</Alert>
              )}

              <List disablePadding>
                {messages.map((msg: CapsuleMessage) => (
                  <Box key={msg.id}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary={
                          decryptedMessages[msg.id] ? (
                            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                              {decryptedMessages[msg.id]}
                            </Typography>
                          ) : (
                            <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all', color: 'text.secondary' }}>
                              {msg.ciphertext.substring(0, 80)}...
                            </Typography>
                          )
                        }
                        secondary={`${t('capsule.opened.submittedAt')}: ${formatDate(msg.created_at, 'PPP p')}`}
                      />
                    </ListItem>
                    <Divider />
                  </Box>
                ))}
              </List>

              {Object.keys(decryptedMessages).length === 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  {t('capsule.opened.hint')}
                </Typography>
              )}
            </CardContent>
          </Card>
        )}

        {/* Admin actions */}
        {isAdmin && capsule.state !== CapsuleState.OPENED && capsule.state !== CapsuleState.CANCELLED && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>{t('capsule.admin.title')}</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {capsule.state === CapsuleState.INVITATION && (
                  <Button
                    variant="outlined"
                    onClick={() => transition.mutate(CapsuleState.MESSAGE_COLLECTION)}
                    disabled={transition.isPending}
                  >
                    {t('capsule.admin.startMessages')}
                  </Button>
                )}
                {capsule.state === CapsuleState.MESSAGE_COLLECTION && (
                  <Button
                    variant="outlined"
                    onClick={() => transition.mutate(CapsuleState.DEPOSIT_COLLECTION)}
                    disabled={transition.isPending}
                  >
                    {t('capsule.admin.startDeposits')}
                  </Button>
                )}
                {capsule.state === CapsuleState.DEPOSIT_COLLECTION && (
                  <Button
                    variant="outlined"
                    onClick={() => transition.mutate(CapsuleState.SEALED)}
                    disabled={transition.isPending}
                  >
                    {t('capsule.admin.sealCapsule')}
                  </Button>
                )}
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => transition.mutate(CapsuleState.CANCELLED)}
                  disabled={transition.isPending}
                >
                  {t('capsule.admin.cancelCapsule')}
                </Button>
                {(capsule.state === CapsuleState.INVITATION || capsule.participants_count <= 1) && (
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<DeleteForever />}
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    {t('capsule.admin.deleteCapsule')}
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Delete confirmation dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>{t('capsule.admin.deleteConfirmTitle')}</DialogTitle>
          <DialogContent>
            <DialogContentText>{t('capsule.admin.deleteConfirmText')}</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>
              {t('capsule.admin.cancel')}
            </Button>
            <Button
              color="error"
              variant="contained"
              onClick={() => deleteCapsule.mutate()}
              disabled={deleteCapsule.isPending}
            >
              {t('capsule.admin.delete')}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  )
}

export default CapsuleDetailsPage
