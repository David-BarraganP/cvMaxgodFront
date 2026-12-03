# E-Commerce Frontend

Frontend desarrollado en React + Vite + Tailwind CSS para el sistema de e-commerce.

## 🚀 Tecnologías

- **React 18** - Biblioteca de interfaz de usuario
- **Vite** - Build tool y dev server
- **Tailwind CSS** - Framework de CSS utility-first
- **React Router DOM** - Navegación y rutas
- **Axios** - Cliente HTTP para consumir el API
- **React Hot Toast** - Notificaciones
- **Lucide React** - Iconos

## 📋 Prerequisitos

- Node.js 16+ instalado
- npm o yarn
- Backend corriendo en `http://localhost:8080`

## 🔧 Instalación

1. **Clonar el repositorio o extraer los archivos**

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**

Crea un archivo `.env` en la raíz del proyecto basándote en `.env.example`:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

4. **Iniciar el servidor de desarrollo**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── Navbar.jsx      # Barra de navegación
│   ├── ProductCard.jsx # Tarjeta de producto
│   ├── Loader.jsx      # Indicador de carga
│   └── ProtectedRoute.jsx # Componente para rutas protegidas
├── context/            # Context API para estado global
│   ├── AuthContext.jsx # Contexto de autenticación
│   └── CartContext.jsx # Contexto del carrito
├── pages/              # Páginas/Vistas
│   ├── Products.jsx    # Lista de productos (Home)
│   ├── ProductDetail.jsx # Detalle de producto
│   ├── Cart.jsx        # Carrito de compras
│   ├── Purchases.jsx   # Historial de compras
│   ├── Login.jsx       # Inicio de sesión
│   └── Register.jsx    # Registro de usuario
├── services/           # Servicios para consumir el API
│   ├── api.js          # Configuración de Axios
│   ├── authService.js  # Servicio de autenticación
│   ├── productService.js # Servicio de productos
│   ├── categoryService.js # Servicio de categorías
│   ├── cartService.js  # Servicio del carrito
│   └── purchaseService.js # Servicio de compras
├── App.jsx             # Componente principal con rutas
├── main.jsx            # Punto de entrada
└── index.css           # Estilos globales + Tailwind
```

## 🔌 Integración con el Backend

### Endpoints Utilizados

**Autenticación:**
- `POST /users` - Registro de usuario
- `POST /users/login` - Inicio de sesión

**Productos:**
- `GET /products` - Obtener todos los productos
- `GET /products?category=:id` - Filtrar por categoría
- `GET /products/:id` - Obtener un producto

**Categorías:**
- `GET /categories` - Obtener todas las categorías

**Carrito (requiere autenticación):**
- `GET /cart` - Obtener carrito del usuario
- `POST /cart` - Agregar producto al carrito
- `PUT /cart/:id` - Actualizar cantidad
- `DELETE /cart/:id` - Eliminar del carrito

**Compras (requiere autenticación):**
- `GET /purchase` - Obtener historial de compras
- `POST /purchase` - Realizar compra (convierte carrito en compra)

### Sistema de Autenticación

El sistema utiliza JWT (JSON Web Tokens):

1. Al hacer login exitoso, el token se almacena en `localStorage`
2. Todas las peticiones autenticadas incluyen el header: `Authorization: Bearer <token>`
3. Si el token expira (401), el usuario es redirigido a login automáticamente

## 🎨 Características

### Funcionalidades Principales

- ✅ **Autenticación completa** - Login, registro y logout
- ✅ **Catálogo de productos** - Con búsqueda y filtros por categoría
- ✅ **Detalle de producto** - Vista completa con galería de imágenes
- ✅ **Carrito de compras** - Agregar, modificar cantidad y eliminar items
- ✅ **Proceso de compra** - Checkout simplificado
- ✅ **Historial de compras** - Ver todas las compras realizadas
- ✅ **Rutas protegidas** - Acceso restringido para usuarios autenticados
- ✅ **Notificaciones** - Feedback visual con toast messages
- ✅ **Diseño responsive** - Adaptado para móvil, tablet y desktop

### Componentes Destacados

**Context API:**
- `AuthContext`: Maneja el estado de autenticación global
- `CartContext`: Maneja el estado del carrito y sincroniza con el backend

**Protección de Rutas:**
- Rutas como `/cart` y `/purchases` requieren autenticación
- Redirección automática a `/login` si no está autenticado

## 🎯 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview

# Linting
npm run lint
```

## 🔐 Flujo de Autenticación

1. Usuario se registra en `/register`
2. Usuario inicia sesión en `/login`
3. El token JWT se guarda en localStorage
4. El token se envía en cada petición autenticada
5. Al cerrar sesión, el token se elimina

## 🛒 Flujo de Compra

1. Usuario navega por productos
2. Agrega productos al carrito (requiere login)
3. Modifica cantidades en `/cart`
4. Hace checkout
5. El carrito se convierte en compra
6. El carrito se vacía automáticamente
7. Usuario puede ver sus compras en `/purchases`

## 🎨 Personalización

### Colores (Tailwind)

Los colores principales se definen en `tailwind.config.js`:

```javascript
colors: {
  primary: {
    50: '#f0f9ff',
    // ... hasta 900
  }
}
```

### Componentes Reutilizables

En `index.css` se definen clases CSS personalizadas:
- `.btn-primary` - Botón primario
- `.btn-secondary` - Botón secundario
- `.btn-danger` - Botón de peligro
- `.input-field` - Campo de entrada
- `.card` - Tarjeta con sombra

## 📱 Responsive Design

La aplicación es completamente responsive:
- **Mobile**: 1 columna de productos
- **Tablet**: 2 columnas de productos
- **Desktop**: 3-4 columnas de productos

## 🐛 Troubleshooting

**Error de conexión al backend:**
- Verifica que el backend esté corriendo en el puerto 8080
- Revisa la variable `VITE_API_URL` en el archivo `.env`

**Error 401 en peticiones:**
- El token ha expirado, vuelve a iniciar sesión
- Verifica que el token se esté guardando en localStorage

**Productos no se muestran:**
- Verifica que el backend tenga productos en la base de datos
- Revisa la consola del navegador para ver errores

## 🚀 Deploy a Producción

1. **Build del proyecto:**
```bash
npm run build
```

2. **Configurar variable de entorno:**
Cambia `VITE_API_URL` a la URL de tu backend en producción

3. **Deploy:**
Los archivos generados en la carpeta `dist/` pueden ser deployados en:
- Vercel
- Netlify
- GitHub Pages
- Cualquier hosting estático

## 📄 Licencia

Este proyecto es de código abierto.

## 👨‍💻 Autor

Desarrollado como integración con el backend del sistema de e-commerce.
