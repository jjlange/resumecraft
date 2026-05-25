import React from 'react'
import ReactDOM from 'react-dom/client'
import { OnboardingApp } from './OnboardingApp'
import '../renderer/index.css'
import '../renderer/lib/i18n'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OnboardingApp />
  </React.StrictMode>,
)