// src/App.js
import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import CatalogLayout from './components/Layout/CatalogLayout';
import CatalogHome from './pages/CatalogHome';
import CategoryPage from './pages/CategoryPage';
import ProductPage from './pages/ProductPage';
import SearchPage from './pages/SearchPage';
import NotFound from './pages/NotFound';

// Yönetim paneli müşteriye indirilmez, yalnızca panel açılınca yüklenir
const RequireAdmin = lazy(() => import('./components/Admin/RequireAdmin'));
const AdminLayout = lazy(() => import('./components/Layout/AdminLayout'));
const ExcelImport = lazy(() => import('./components/Admin/ExcelImport'));
const AdminDashboard = lazy(() => import('./pages/Admin/Dashboard'));
const AdminCategories = lazy(() => import('./pages/Admin/Categories'));
const Items = lazy(() => import('./pages/Admin/Items'));
const Features = lazy(() => import('./pages/Features'));

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Suspense fallback={null}>
          <Routes>
            {/* Müşteri kataloğu */}
            <Route element={<CatalogLayout />}>
              <Route path="/" element={<CatalogHome />} />
              <Route path="/kategori/:categoryId" element={<CategoryPage />} />
              <Route path="/urun/:productId" element={<ProductPage />} />
              <Route path="/ara" element={<SearchPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Admin paneli */}
            <Route path="/excel-import" element={<Navigate to="/admin/excel-import" replace />} />
            <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
              <Route index element={<AdminDashboard />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="products" element={<Items />} />
              <Route path="features" element={<Features />} />
              <Route path="excel-import" element={<ExcelImport />} />
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </ThemeProvider>
  );
}

export default App;
