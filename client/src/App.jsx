import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Workspace from './pages/Workspace';
import JoinWorkspace from './pages/JoinWorkspace';
import NotFound from './pages/NotFound';

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route path="/dashboard" element={guard(<Dashboard />)} />
      <Route path="/workspace/:id" element={guard(<Workspace />)} />
      <Route path="/join/:token" element={guard(<JoinWorkspace />)} />
      <Route path="/403" element={<NotFound kind="403" />} />
      <Route path="/404" element={<NotFound kind="404" />} />
      <Route path="*" element={<NotFound kind="404" />} />
    </Routes>
  );
}
