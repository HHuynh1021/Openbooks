import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ProviderCSS } from './components/ui/provider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProviderCSS>
      <App />
    </ProviderCSS>
  </StrictMode>,
)
