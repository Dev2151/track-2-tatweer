import { HashRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Shifts from "./pages/Shifts";
import Path from "./pages/Path";
import Verify from "./pages/Verify";
import Passport from "./pages/Passport";
import { AppProvider } from "./useApp";
import { LanguageProvider } from "./language";

// The React front end. To use another front end, keep `src/core` and replace
// this folder with the new screens and a new entry file.
//
// The app is static and GitHub Pages has no server to rewrite paths, so the
// routes live after the hash. A shared or reloaded link always opens.
export default function App() {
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
