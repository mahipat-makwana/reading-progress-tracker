import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';

function AppShell() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="fullscreen-loader">
        <div className="spinner" />
        <p>Checking your session...</p>
      </div>
    );
  }

  return isAuthenticated ? <Dashboard /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3200,
          style: {
            borderRadius: '10px',
            background: '#1f2421',
            color: '#f8faf9',
            fontSize: '0.88rem',
            fontWeight: 500,
          },
          success: {
            iconTheme: { primary: '#44b87d', secondary: '#1f2421' },
          },
          error: {
            iconTheme: { primary: '#ef6a63', secondary: '#1f2421' },
          },
        }}
      />
      <AppShell />
    </AuthProvider>
  );
}
