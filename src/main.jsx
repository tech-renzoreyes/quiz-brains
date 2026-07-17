import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Global Error Catcher
window.onerror = function (message, source, lineno, colno, error) {
  fetch('/api/log-error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: message,
      source: source,
      line: lineno,
      column: colno,
      stack: error?.stack || ''
    })
  }).catch(() => {}); // silent fail if network error
};

window.addEventListener('unhandledrejection', function (event) {
  fetch('/api/log-error', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'Unhandled Promise Rejection',
      source: 'Promise',
      line: 0,
      column: 0,
      stack: String(event.reason)
    })
  }).catch(() => {});
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)