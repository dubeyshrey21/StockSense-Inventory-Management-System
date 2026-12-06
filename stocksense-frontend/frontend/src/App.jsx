import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import { DataProvider } from './data';
import Shell from './Shell';
import Auth from './pages/Auth';
import Store from './pages/Store';

function Gate() {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash"><span className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <DataProvider><Shell /></DataProvider>;
  return <Store />;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Auth />} />
      <Route path="/*" element={<Gate />} />
    </Routes>
  );
}
