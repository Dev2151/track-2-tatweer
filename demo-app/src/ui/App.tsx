import { HashRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Shifts from "./pages/Shifts";
import Path from "./pages/Path";
import Verify from "./pages/Verify";
import Passport from "./pages/Passport";
import { useState } from "react";
import { AppProvider } from "./useApp";
import BootScreen from "./components/BootScreen";
import { hasThemeChoice, useThemeEffect } from "./theme";
import { LanguageProvider } from "./language";

// The React front end. It talks to the API in `src/api` and knows nothing else
// about the back end. Replace this folder and `src/main.tsx` to use another
// front end; the API stays the same.
//
// The routes live after the hash, so a static host needs no path rewrite and a
// shared or reloaded link always opens.
export default function App() {
  const [booted, setBooted] = useState(hasThemeChoice);
  useThemeEffect();
  if (!booted) {
    return <BootScreen onPick={() => setBooted(true)} />;
  }
  return (
    <AppProvider>
      <LanguageProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/shifts" element={<Shifts />} />
              <Route path="/path" element={<Path />} />
              <Route path="/verify" element={<Verify />} />
              <Route path="/passport" element={<Passport />} />
              <Route path="*" element={<Home />} />
            </Route>
          </Routes>
        </HashRouter>
      </LanguageProvider>
    </AppProvider>
  );
}
