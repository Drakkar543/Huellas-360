import { useState, useEffect } from 'react'
import { useAppStore } from './store/useAppStore'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { AreasView } from './pages/AreasView'
import { IndividualView } from './pages/IndividualView'
import { AdminView } from './pages/AdminView'
import { EvaluacionView } from './pages/EvaluacionView'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Toaster } from 'react-hot-toast'

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const theme = useAppStore(state => state.theme);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <>
      <Toaster position="bottom-right" toastOptions={{ style: { fontSize: '14px', borderRadius: '100px', fontWeight: 'bold', padding: '14px 24px', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)', background: theme === 'dark' ? '#1E293B' : '#FFF', color: theme === 'dark' ? '#F8FAFC' : '#1E293B' }, success: { iconTheme: { primary: '#0F9D58', secondary: 'white' } }, error: { iconTheme: { primary: '#E03030', secondary: 'white' } } }} />
      <ProtectedRoute>
        <Layout activePage={activePage} setActivePage={setActivePage}>
          {activePage === 'dashboard' && <Dashboard />}
          {activePage === 'areas' && <AreasView />}
          {activePage === 'individual' && <IndividualView />}
          {activePage === 'admin' && <AdminView />}
          {activePage === 'evaluacion' && <EvaluacionView />}
        </Layout>
      </ProtectedRoute>
    </>
  )
}

export default App
