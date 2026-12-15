import '@fontsource-variable/fraunces'
import '@fontsource-variable/nunito-sans'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { ProveedorEstado } from './estado.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProveedorEstado>
      <App />
    </ProveedorEstado>
  </StrictMode>,
)
