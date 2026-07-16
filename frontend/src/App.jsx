import { AppLayout } from './layouts/AppLayout.jsx';
import { AppRouter } from './routes/AppRouter.jsx';

export default function App() {
  return (
    <AppLayout>
      <AppRouter />
    </AppLayout>
  );
}
