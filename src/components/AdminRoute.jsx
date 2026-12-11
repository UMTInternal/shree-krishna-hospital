import { lazy, Suspense } from 'react'

const AdminPage = lazy(() => import('../pages/Admin.jsx'))

function AdminRoute() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-slate-50 text-sm font-medium text-slate-600">
          Loading admin workspace...
        </main>
      }
    >
      <AdminPage />
    </Suspense>
  )
}

export default AdminRoute
