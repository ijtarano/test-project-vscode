# Comparador de Prendas Online

Proyecto fullstack para comparar prendas similares entre diferentes tiendas online.
Incluye descripcion de la prenda, precio y disponibilidad.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Datos: JSON mock

## Estructura

- `frontend/`: interfaz web con filtros y vistas de comparacion
- `backend/`: API REST con filtros y agrupacion por similitud

## Modelo de prenda

Cada prenda incluye:

- `name`
- `description`
- `price`
- `availability`
- `store`
- `url`
- `image`
- `category`

## Endpoints del backend

- `GET /api/health`
- `GET /api/garments`
- `GET /api/comparisons`

### Filtros disponibles

En `GET /api/garments` y `GET /api/comparisons`:

- `q`: texto para buscar en nombre/descripcion
- `category`: categoria exacta
- `store`: tienda exacta
- `minPrice`: precio minimo
- `maxPrice`: precio maximo
- `available`: `true` o `false`

Ejemplo:

```bash
GET /api/garments?q=blazer&category=Blazers&available=true
```

## Scripts

En la raiz:

- `npm run dev`: levanta backend y frontend en paralelo
- `npm run dev:backend`: backend en modo desarrollo
- `npm run dev:frontend`: frontend en modo desarrollo
- `npm run build`: build del frontend
- `npm run start`: backend en modo produccion

## Como ejecutar

1. Instalar dependencias de raiz (ya incluye `concurrently`):

```bash
npm install
```

2. Levantar el proyecto completo:

```bash
npm run dev
```

3. Abrir el frontend en la URL indicada por Vite (normalmente `http://localhost:5173` o `http://localhost:5174` si el puerto esta ocupado).

4. Backend disponible en `http://localhost:4000`.

## Notas

- El frontend consume la API via `/api` y usa proxy de Vite hacia `http://localhost:4000` en desarrollo.
- Los datos actuales son mock y estan en `backend/data/garments.json`.
