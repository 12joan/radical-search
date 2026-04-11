import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'

const isSSG = !document.body.innerHTML.includes('<!--app-html-->')

if (isSSG) {
  hydrateRoot(
    document.getElementById('root') as HTMLElement,
    <StrictMode>
      <App />
    </StrictMode>
  )
} else {
  createRoot(document.getElementById('root') as HTMLElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
