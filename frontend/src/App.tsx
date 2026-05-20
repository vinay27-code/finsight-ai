import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import DashboardPage from './pages/DashboardPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardPage />
      <Toaster position="bottom-right" toastOptions={{
        style: { background: 'rgba(13,13,30,0.95)', color: '#e6edf3', border: '1px solid rgba(255,255,255,0.1)', fontSize: 13 },
      }} />
    </QueryClientProvider>
  );
}
