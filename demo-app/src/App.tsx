import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Shifts from "./pages/Shifts";
import Path from "./pages/Path";
import Verify from "./pages/Verify";
import Passport from "./pages/Passport";
import { StoreProvider } from "./store";

// The app sits in a subfolder (app/), so the router must know that folder.
const basename = window.location.pathname.replace(/index\.html$/, "").replace(/\/$/, "");

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter basename={basename}>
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
      </BrowserRouter>
    </StoreProvider>
  );
}
