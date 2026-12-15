import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/sora'
import '@fontsource-variable/inter'
import './index.css'
import App from './App.jsx'
import NotFound from './pages/NotFound.jsx'

const path = window.location.pathname.replace(/\/+$/, '') || '/'
const isHome = path === '/' || path === '/index.html'

createRoot(document.getElementById('root')).render(
  <StrictMode>{isHome ? <App /> : <NotFound />}</StrictMode>,
)
