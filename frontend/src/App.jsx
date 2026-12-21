import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SiteProvider } from './context/SiteContext';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SiteProvider>
          <CartProvider>
            <AppRoutes />
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: '#242424',
                  color: '#F7F6F2',
                  borderRadius: '10px',
                  fontSize: '13px',
                },
              }}
            />
          </CartProvider>
        </SiteProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
