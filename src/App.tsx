import React, { useEffect, useState } from 'react';
import { DemoStoreProvider } from './state/DemoStoreContext';
import { LutongPinoyAppShell } from './components/LutongPinoyAppShell';
import { EmulatorShell } from './components/EmulatorShell';

function getPathname(): string {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export const App: React.FC = () => {
  const [pathname, setPathname] = useState<string>(getPathname);

  useEffect(() => {
    const onPop = () => setPathname(getPathname());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (pathname === '/app' || pathname.startsWith('/app/')) {
    return (
      <DemoStoreProvider>
        <LutongPinoyAppShell />
      </DemoStoreProvider>
    );
  }

  return <EmulatorShell />;
};

export default App;
