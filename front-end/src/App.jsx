import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import TrackPackage from './pages/TrackPackage';
import HireLogistics from './pages/HireLogistics';
import VendorShop from './pages/VendorShop';
import ReportIssue from './pages/ReportIssue';
import './index.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Auth pages without layout */}
            <Route path="/login" element={<Login />} />

            {/* Main app with layout */}
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="track" element={<TrackPackage />} />
              <Route path="hire" element={<HireLogistics />} />
              <Route path="shop" element={<VendorShop />} />
              <Route path="report" element={<ReportIssue />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
