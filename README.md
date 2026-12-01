# Casillas Bienes Raíces

Sitio web en español para **Casillas Bienes Raíces** (Mérida, Yucatán). Estética tipo Airbnb en negro y dorado, con las 6 propiedades del perfil de Abril Elizabeth Casillas Espinosa en [Pincali](https://www.pincali.com/inmobiliarios/abrilcasillasbienesraicesmid).

## Cómo verlo

```bash
npm install
npm run dev
```

Abre la URL que muestre Vite (por lo general `http://localhost:5173`).

Producción local:

```bash
npm run build
npm run preview
```

## Páginas

| Ruta | Contenido |
|------|-----------|
| `/` | Hero, destacadas, nosotros y CTA |
| `/propiedades` | Inventario con filtros (venta / renta / casa / departamento) |
| `/propiedades/:slug` | Galería, ficha y formulario |
| `/nosotros` | Perfil de Abril y respaldo PROFECO |
| `/contacto` | Formulario + dirección |

## Datos

- Inventario: `src/data/listings.ts`
- Perfil: `src/data/agent.ts`
- Fuente scrapada: `data/listings.json`

El correo del formulario es `contacto@casillasbienesraices.com`. Los teléfonos / WhatsApp de Abril y Guillermo están en `src/data/agent.ts` (`team`) y se muestran en contacto, footer y la landing de Montes de Amé.
