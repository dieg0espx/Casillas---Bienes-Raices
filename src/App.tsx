import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AvisoPrivacidad } from './pages/AvisoPrivacidad'
import { Contacto } from './pages/Contacto'
import { Home } from './pages/Home'
import { MontesDeAme } from './pages/MontesDeAme'
import { TemozonNorte } from './pages/TemozonNorte'
import { Nosotros } from './pages/Nosotros'
import { PropiedadDetalle } from './pages/PropiedadDetalle'
import { Propiedades } from './pages/Propiedades'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="propiedades" element={<Propiedades />} />
          <Route path="propiedades/:slug" element={<PropiedadDetalle />} />
          <Route path="montes-de-ame" element={<MontesDeAme />} />
          <Route path="temozon-norte" element={<TemozonNorte />} />
          <Route path="nosotros" element={<Nosotros />} />
          <Route path="contacto" element={<Contacto />} />
          <Route path="aviso-de-privacidad" element={<AvisoPrivacidad />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
