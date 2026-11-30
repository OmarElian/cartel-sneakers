# Cartel Sneakers

Tienda de tenis en sitio estático (HTML, CSS y JavaScript), lista para publicar gratis en Vercel.

- Inicio con menú fijo y el mono grafitero que tira pintura a la pantalla
- Catálogo con marcas, Hombre / Mujer, buscador y orden por precio
- Página de cada tenis con tallas
- Carrito guardado en el navegador
- Pago por Nequi o desde cualquier banco con la llave, y pedido por WhatsApp

## Cambiar datos de la tienda

| Qué | Dónde |
|---|---|
| WhatsApp, llave de pago, Instagram | `js/config.js` |
| Tenis (nombre, marca, precio, foto, género) | `js/products.js` |
| Fotos | carpeta `images/` |

En `js/products.js`, `gender` puede ser `"Hombre"`, `"Mujer"` o `"Unisex"` (sale en las dos secciones).

Cada cambio que subas a GitHub se publica solo en Vercel.

## Publicar en Vercel

1. Entra a https://vercel.com e inicia sesión con GitHub.
2. **Add New → Project** e importa el repositorio `cartel-sneakers`.
3. Framework Preset: **Other**. Deja vacíos Build Command y Output Directory.
4. **Deploy**.

## Probar en tu computador

Con Node instalado:

```bash
npx serve .
```

y abre la dirección que muestre (por ejemplo `http://localhost:3000`).

La ilustración del mono es de [Freepik](https://www.freepik.es).
