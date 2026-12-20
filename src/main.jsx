import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// Vite resolves MODE at build time and drops the unused dependency tree.
const entry = import.meta.env.MODE === 'demo' ? import('./DemoApp.jsx') : import('./App.jsx')

entry.then(({ default: App }) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
