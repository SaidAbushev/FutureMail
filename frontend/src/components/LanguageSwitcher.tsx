import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Menu, MenuItem, ListItemText } from '@mui/material'
import { Language } from '@mui/icons-material'
import { languages } from '@/i18n'

function LanguageSwitcher() {
  const { i18n } = useTranslation()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0]

  const handleSelect = (code: string) => {
    i18n.changeLanguage(code)
    setAnchorEl(null)
  }

  return (
    <>
      <Button
        size="small"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        startIcon={<Language />}
        sx={{
          color: 'text.secondary',
          textTransform: 'none',
          minWidth: 'auto',
          fontWeight: 600,
          '&:hover': { color: 'text.primary' },
        }}
      >
        {currentLang.short}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {languages.map((lang) => (
          <MenuItem
            key={lang.code}
            onClick={() => handleSelect(lang.code)}
            selected={lang.code === i18n.language}
          >
            <ListItemText>{lang.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export default LanguageSwitcher
