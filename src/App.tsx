import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import ItemPage from './pages/ItemPage';
import Login from './pages/Login';
import MySales from './pages/MySales';
import MyPurchases from './pages/MyPurchases';
import Messages from './pages/Messages';
import ConversationPage from './pages/ConversationPage';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import Notifications from './components/Notifications';
import BottomNav from './components/BottomNav';

import { useLanguage } from './context/LanguageContext';
import { cn } from './lib/utils';

import { AdMobService } from './services/adMobService';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, profile, loading, isAdmin } = useAuth();
  const { isRTL } = useLanguage();
  
  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-primary">{isRTL ? 'چاوەڕێبە...' : 'Loading...'}</div>;
  if (!user) return <Navigate to="/login" />;
  if (profile?.isBanned) return <div className="min-h-screen flex items-center justify-center flex-col gap-4 p-10 text-center">
    <h1 className="text-2xl font-bold text-danger">{isRTL ? 'تۆ بلۆک کرایت' : 'You have been banned'}</h1>
    <p className="text-text-light">{isRTL ? 'تکایە پەیوەندی بە تیمی پشتیوانییەوە بکە بۆ زانیاری زیاتر.' : 'Please contact support for more information.'}</p>
  </div>;

  if (adminOnly && !isAdmin) {
    console.warn("Unauthorized admin access attempt", { email: user.email, profile });
    return <Navigate to="/" />;
  }
  
  return <>{children}</>;
};

function AppRoutes() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [isBottomNavVisible, setIsBottomNavVisible] = React.useState(true);

  React.useEffect(() => {
    // Show banner on mount
    AdMobService.initialize().then(() => {
      AdMobService.showBanner();
    });
    
    return () => {
      AdMobService.removeBanner();
    };
  }, []);

  return (
    <div className="min-h-screen bg-bg-polish flex flex-col md:flex-row relative overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <TopHeader onMenuClick={() => setIsSidebarOpen(true)} />
        <Notifications isBottomNavVisible={isBottomNavVisible} />
        
        <div className="flex-1 flex overflow-hidden relative">
          <main className="flex-1 overflow-y-auto w-full">
            <div className={cn(
              "p-4 md:p-[30px] max-w-7xl mx-auto lg:pb-8 transition-all duration-300",
              isBottomNavVisible ? "pb-28" : "pb-8"
            )}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/item/:id" element={<ItemPage />} />
                <Route path="/login" element={<Login />} />
                
                <Route path="/my-sales" element={
                  <ProtectedRoute>
                    <MySales />
                  </ProtectedRoute>
                } />
                
                <Route path="/my-purchases" element={
                  <ProtectedRoute>
                    <MyPurchases />
                  </ProtectedRoute>
                } />
                
                <Route path="/messages" element={
                  <ProtectedRoute>
                    <Messages />
                  </ProtectedRoute>
                } />

                <Route path="/messages/:id" element={
                  <ProtectedRoute>
                    <ConversationPage />
                  </ProtectedRoute>
                } />
                
                <Route path="/admin" element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />

                <Route path="/profile" element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                } />

                {/* Catch-all redirect to Home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </main>
        </div>
        
        <BottomNav isVisible={isBottomNavVisible} onToggle={setIsBottomNavVisible} />
      </div>
    </div>
  );
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  declare state: { hasError: boolean; message: string };
  declare props: { children: React.ReactNode };

  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error) {
    console.error('App render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f5f6fa] flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h1 className="text-xl font-black text-gray-900">KurdBid</h1>
            <p className="text-sm text-gray-600">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#FFD700] text-black font-bold text-sm"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </AuthProvider>
    </AppErrorBoundary>
  );
}
