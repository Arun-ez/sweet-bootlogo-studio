import { Toaster } from 'sonner';
import { createRoot } from 'react-dom/client';

import { Home } from '../screens/home.jsx';

const root = createRoot(document.getElementById('root'));

root.render(
    <>
        <Toaster
            theme='dark'
            position='top-center'
            toastOptions={{ style: { borderRadius: '50px' } }}
        />
        <Home />
    </>
);
