import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './app/app.css'
import Boot from './boot/Boot.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Boot />
  </StrictMode>,
)
