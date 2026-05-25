import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1e40af',
            color: '#fff',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: {
            style: { background: '#16a34a' },
            iconTheme: { primary: '#fff', secondary: '#16a34a' },
          },
          error: {
            style: { background: '#dc2626' },
            iconTheme: { primary: '#fff', secondary: '#dc2626' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
