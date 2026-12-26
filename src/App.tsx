import { AuthProvider } from './context/AuthContext';
import { Toast } from './components/Toast';
import {
  CursorGlow,
  GrainOverlay,
  SvgFilters,
} from './components/motion/MotionPrimitives';
import { LoginPage } from './pages/LoginPage';

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col bg-dark-surface text-dark-on-surface font-body relative">
        <SvgFilters />
        <CursorGlow />
        <GrainOverlay />
        <LoginPage />
        <Toast />
      </div>
    </AuthProvider>
  );
}
