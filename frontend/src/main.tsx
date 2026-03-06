import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3'
import { useTranslation } from 'react-i18next'

import App from './App'
import { AppThemeProvider } from './contexts/ThemeContext'
import { getDateLocale } from './utils/date'
import './i18n'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

function LocalizedApp() {
  const { i18n } = useTranslation()
  const dateLocale = getDateLocale()

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={dateLocale} key={i18n.language}>
      <App />
    </LocalizationProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppThemeProvider>
          <LocalizedApp />
        </AppThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
)