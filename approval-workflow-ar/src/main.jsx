import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import './index.css'
import AppLayout from './pages/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import NewTransaction from './pages/NewTransaction'
import Inbox from './pages/Inbox'
import Users from './pages/Users'
import TransactionDetail from './pages/TransactionDetail'
import Reports from './pages/Reports'
import { useStore } from './lib/store'

function Protected({ children, roles }) {
  const user = useStore(s => s.auth.user)
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

const router = createBrowserRouter([
  { path: '/login', element: <Login/> },
  {
    path: '/',
    element: <Protected><AppLayout/></Protected>,
    children: [
      { index: true, element: <Dashboard/> },
      { path: 'transactions/new', element:
        <Protected roles={['EMPLOYEE','SUPERVISOR']}><NewTransaction/></Protected>
      },
      { path: 'transactions/:id', element: <TransactionDetail/> },
      { path: 'inbox', element:
        <Protected roles={['SUPERVISOR','MANAGER']}><Inbox/></Protected>
      },
      { path: 'users', element:
        <Protected roles={['SUPERVISOR','MANAGER']}><Users/></Protected>
      },
      { path: 'reports', element:
        <Protected roles={['MANAGER']}><Reports/></Protected>
      },
    ]
  }
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)
