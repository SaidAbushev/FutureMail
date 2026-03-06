import { IconButton, Tooltip } from '@mui/material'
import { DarkMode, LightMode } from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import { useThemeMode } from '@/contexts/ThemeContext'

function ThemeToggle() {
  const { mode, toggleTheme } = useThemeMode()
  const { t } = useTranslation()

  return (
    <Tooltip title={mode === 'dark' ? t('common.lightMode') : t('common.darkMode')}>
      <IconButton
        onClick={toggleTheme}
        sx={{
          color: 'text.secondary',
          transition: 'color 0.2s ease',
          '&:hover': { color: 'primary.main' },
        }}
      >
        {mode === 'dark' ? <LightMode /> : <DarkMode />}
      </IconButton>
    </Tooltip>
  )
}

export default ThemeToggle
