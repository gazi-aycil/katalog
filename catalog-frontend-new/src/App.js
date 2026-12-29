// src/App.js
import { Suspense, lazy } from 'react';
import { createBrowserRouter, createRoutesFromElements, Navigate, Route, RouterProvider } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import CatalogGate from './components/Layout/CatalogGate';
import SiteLayout from './components/Layout/SiteLayout';
import AboutPage from './pages/AboutPage';
import CatalogHome from './pages/CatalogHome';
import CategoryPage from './pages/CategoryPage';
import ContactPage from './pages/ContactPage';
import CustomPage from './pages/CustomPage';
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import SearchPage from './pages/SearchPage';
import NotFound from './pages/NotFound';
import SpacePage from './pages/SpacePage';
import SpacesPage from './pages/SpacesPage';

// Yönetim paneli müşteriye indirilmez, yalnızca panel açılınca yüklenir
const RequireAdmin = lazy(() => import('./components/Admin/RequireAdmin'));
const AdminLayout = lazy(() => import('./components/Layout/AdminLayout'));
const Dashboard = lazy(() => import('./pages/Admin/Dashboard'));
const Products = lazy(() => import('./pages/Admin/Products'));
const ProductEdit = lazy(() => import('./pages/Admin/ProductEdit'));
const Categories = lazy(() => import('./pages/Admin/Categories'));
const Discounts = lazy(() => import('./pages/Admin/Discounts'));
const Features = lazy(() => import('./pages/Admin/Features'));
const Suppliers = lazy(() => import('./pages/Admin/Suppliers'));
const Website = lazy(() => import('./pages/Admin/Website'));
const ExcelImport = lazy(() => import('./pages/Admin/ExcelImport'));

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route element={<SiteLayout />}>
        {/* Firma sayfaları: ürün verisini beklemeden açılır */}
        <Route path="/" element={<HomePage />} />
        <Route path="/uygulama-alanlari" element={<SpacesPage />} />
        <Route path="/uygulama-alanlari/:slug" element={<SpacePage />} />
        <Route path="/hakkimizda" element={<AboutPage />} />
        <Route path="/iletisim" element={<ContactPage />} />
        <Route path="/sayfa/:slug" element={<CustomPage />} />

        {/* Ürün kataloğu */}
        <Route element={<CatalogGate />}>
          <Route path="/katalog" element={<CatalogHome />} />
          <Route path="/kategori/:categoryId" element={<CategoryPage />} />
          <Route path="/urun/:productId" element={<ProductPage />} />
          <Route path="/ara" element={<SearchPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Yönetim paneli */}
      <Route path="/excel-import" element={<Navigate to="/admin/excel-import" replace />} />
      <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductEdit />} />
        <Route path="products/:productId" element={<ProductEdit />} />
        <Route path="categories" element={<Categories />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="discounts" element={<Discounts />} />
        <Route path="features" element={<Features />} />
        <Route path="website" element={<Website />} />
        <Route path="excel-import" element={<ExcelImport />} />
      </Route>
    </>
  )
);

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Suspense fallback={null}>
        <RouterProvider router={router} />
      </Suspense>
    </ThemeProvider>
  );
}
