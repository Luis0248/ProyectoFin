# Unified Backend (Express + Mongo + Oracle)

**Objetivo:** Backend sencillo y unificado.
- **MongoDB**: CRUD de `clients` con `sedes` embebidas.
- **Oracle**: CRUD de `categories`, `products`, `suppliers`.

## Requisitos
- Node.js 18+
- MongoDB en ejecución
- Oracle (on-prem/VM con TCP) **o** Autonomous Database con wallet
- `npm install`

## Variables de entorno
Copia `.env.example` a `.env` y ajusta los valores. Para ADB usa `TNS_ADMIN` + `ORA_CONNECT_ALIAS`.

## Ejecutar
```bash
npm install
npm run dev
```

## Endpoints
### Salud
- `GET /health`

### Mongo (clients)
- `GET /api/clients`
- `GET /api/clients/:id`
- `POST /api/clients`
- `PUT /api/clients/:id`
- `DELETE /api/clients/:id`

**Ejemplo cuerpo (POST/PUT):**
```json
{
  "nombre": "Empresa X",
  "documento": "900123456-7",
  "email": "contacto@empresax.co",
  "sedes": [
    {"nombre":"Bogotá HQ","direccion":"Cra 7 # 45-10","ciudad":"Bogotá","telefono":"+57 1 1234567",
     "geoloc":{"type":"Point","coordinates":[-74.063644,4.624335]}
    }
  ]
}
```

### Oracle (categories, products, suppliers)
Rutas genéricas por entidad:
- `GET /api/categories`
- `GET /api/categories/:id`
- `POST /api/categories`
- `PUT /api/categories/:id`
- `DELETE /api/categories/:id`

Lo mismo para `products` y `suppliers`.

**Notas Oracle:**
- Si conectas a ADB, usa wallet: `process.env.TNS_ADMIN` y `ORA_CONNECT_ALIAS`.
- Si conectas a una instancia normal, usa `ORA_HOST:ORA_PORT/ORA_SERVICE`.

## testLocal.http (VS Code REST Client)
Mira `testLocal.http` para ejemplos de prueba.
