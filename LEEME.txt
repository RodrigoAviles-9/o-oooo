# FORM / 01 · Club privado

## Abrir la tienda

En la web, entra con tu cuenta de ChatGPT autorizada y luego usa uno de tus accesos de FORM / 01. El usuario `cliente` abre la colección y `admin` abre el panel de administración. Las claves de la tienda en línea se conservan por separado.

La configuración inicial permite recorrer el proceso de pedido sin enviar dinero. La tienda registra una reserva, genera una referencia y conserva el pedido para que puedas revisar su estado. No transfieras dinero durante este recorrido.

## Ejecutar la copia local

1. Extrae la carpeta FORM01 completa. Instala Node.js 24 desde https://nodejs.org/ si aún no lo tienes.
2. En Windows, abre INICIAR.cmd. En macOS o Linux, abre una terminal en esta carpeta y ejecuta `node local.mjs`. No hace falta instalar paquetes adicionales para este inicio.
3. En el primer arranque guarda las claves nuevas de `admin` y `cliente` que muestra la consola. Solo aparecen una vez. Deja abierta esa ventana.
4. Abre http://127.0.0.1:3041/ en el navegador. Para ver los dos perfiles a la vez, abre otra pestaña e inicia sesión con el otro usuario.
5. Para apagar el servidor, pulsa Ctrl+C. El archivo local.sqlite conserva los cambios de ese equipo. Con el servidor detenido puedes copiarlo y guardarlo en privado como respaldo.

La copia local y la web usan bases independientes. El ZIP contiene el código y las migraciones para crear una base nueva. Excluye los registros de clientes, las sesiones y las claves de la web. El servidor local solo escucha en tu equipo.

## Recorrido de cliente

- En la portada, usa las flechas para cambiar de pieza. Arrastra la prenda o desplázate por el paisaje. En Ver producto puedes girarla, ampliar la imagen y consultar las medidas por talla.
- En Mi bolsa puedes cambiar el color, la talla y las unidades, retirar un artículo o pasarlo a Favoritos. El resumen muestra el subtotal, el envío y el total. El recojo se elige en Entrega.
- En Mi cuenta puedes guardar tus datos y dirección, renovar la clave y consultar respuestas privadas. En Pedidos busca por código o producto, filtra por estado y abre una compra para ver los artículos y el avance de la entrega.
- El pie de página contiene ayuda, contacto, guía de tallas, condiciones y accesos al catálogo. Instagram, TikTok, Facebook y YouTube abren selecciones internas con perfiles ficticios. Los nombres de usuario son ilustrativos. Sustitúyelos por tus perfiles oficiales cuando estén disponibles.

## Panel de administración

- En Clientes busca por nombre, correo o celular y abre Ver ficha. Allí verás el contacto, la dirección, la bolsa, los favoritos, los pedidos y las consultas de esa cuenta. Al entrar en una sección se consultan los datos del servidor. Si ya la tienes abierta, usa Actualizar para ver los cambios de otra sesión.
- Cada usuario conserva su selección en la base de datos. Un cambio desde otra sesión puede exigir volver a revisar la bolsa. Cada comprador solo puede consultar sus datos. Los listados generales presentan los 500 pedidos y las 500 consultas más recientes.
- Para invitar a otra persona crea un acceso por correo en Clientes. Entrega la clave por un canal privado. En la web también debes autorizar la cuenta de esa persona en el acceso al sitio privado. Las invitaciones por correo no son automáticas. En Clientes puedes suspender el acceso o renovar la clave. Las sesiones duran ocho horas.
- En Pedidos abre la compra y revisa la referencia. Cambia su estado para seguir la preparación y la entrega. Cuando se crea un pedido, se reservan las unidades. Al cancelar una reserva pendiente, las unidades vuelven al inventario.
- En Consultas, responde al cliente. La respuesta aparece en su cuenta. En Inventario puedes editar precio, existencias y medidas por variante. El ancho va de axila a axila y el largo, del hombro al bajo.

## Antes de vender

1. Cambia tu clave en Mi clave y crea una cuenta individual para cada comprador. Suspende el acceso compartido `cliente` cuando termines la revisión.
2. Revisa los productos, imágenes, precios y existencias. Las 74 variantes iniciales y sus medidas son orientativas. Completa en Configuración la identificación comercial, el correo, WhatsApp con código de país, horario, condiciones de entrega, cambios y privacidad.
3. Completa el nombre del titular y los datos de Yape o transferencia bancaria en soles. Deja vacío el método que no ofrecerás. Fija la tarifa de envío y el punto de recojo, si corresponde. Mantén las ventas desactivadas hasta revisar todos los datos.
4. Al activar ventas se archivan las reservas anteriores y se restituyen las unidades correspondientes. Revisa las cantidades. El comprador registra un número de operación. Comprueba el abono en tu propia cuenta antes de marcarlo como pagado. La tienda no verifica saldos ni procesa tarjetas.

### WhatsApp

Los enlaces de contacto se habilitan con el número comercial. Abren un mensaje que el usuario puede revisar y enviar. Los avisos automáticos necesitan la autorización del comprador, las ventas activas y una plantilla aprobada de WhatsApp Business Platform con dos variables, el código y el estado del pedido.

En el servidor alojado configura WA_TOKEN, WA_PHONE_ID y WA_TEMPLATE. WA_LANGUAGE y WA_VERSION son opcionales. Mantén los secretos fuera de la carpeta pública y vuelve a desplegar tras cambiar el entorno. El panel indica si Meta aceptó la solicitud de envío. La aplicación no recibe confirmaciones de lectura ni reintenta en segundo plano.

## Visores y archivos editables

- El cargador Flux tiene dos clavijas y dos puertos USB-C. El visor usa 72 imágenes transparentes a intervalos de 5°. El primer cuadro está en `public/media/flux.webp` y los otros 71 en `public/media/flux/`.
- El ZIP incluye la escena editable `modelo/Flux.blend` y el script `modelo/flux_render.py`. Abre la escena en Blender 4.3 y reproduce los cuadros 1 a 72. La animación usa el motor Cycles. El script reconstruye la escena desde cero en un proceso independiente. Con ALL=1, DIM=880 y SAMPLES=52 genera la secuencia PNG en la carpeta cuadros. Convierte los cuadros a WebP con transparencia para sustituirlos en la web.
- Las otras cinco piezas conservan 12 posiciones por giro de 30° entre vistas. Algunas posiciones son recreadas o reflejadas. El color y las proporciones son aproximados. Para vender una unidad concreta, valida las especificaciones con el producto físico.

## Mantenimiento

- `public/store.js` y `public/store.css` definen la interfaz. `server/catalog.mjs` contiene el catálogo inicial. `server/shop.mjs` gestiona las sesiones, los roles, las variantes, las bolsas, los pedidos y los mensajes. `server/sqlite.mjs` aplica las migraciones locales.
- Ejecuta `node verify.mjs` para verificar el servidor con datos ficticios en memoria. Para compilar el proyecto alojado se usan `npm ci` y `npm run build`.
- La web alojada usa Vinext y una base D1 vinculada como DB. `app/api/shop/route.ts` requiere la identidad validada del sitio privado. Los cambios de esquema se mantienen en `db/schema.ts` y `drizzle/`. La tabla shelves guarda la selección y el número de revisión de cada cuenta.
- Para un alojamiento nuevo configura su propio identificador de proyecto, aplica las migraciones y define los secretos FORM_ADMIN_HASH y FORM_CLIENTE_HASH. Cada uno corresponde al SHA-256 hexadecimal de una clave aleatoria independiente de al menos 128 bits. Se usan para inicializar cada acceso una sola vez. El ZIP omite el identificador de tu proyecto alojado.
