# Medimapa

Prototipo en español para buscar centros médicos y laboratorios de Madrid en un mapa interactivo o una lista. Incluye 28 fichas ficticias y fotos ilustrativas. No debe usarse para tomar decisiones médicas ni para localizar centros reales.

## Arranque

Con Node.js 22.12 o posterior, ejecuta en la raíz del proyecto

```sh
npm ci
npm run dev
```

Para generar la aplicación estática y probarla, ejecuta

```sh
npm run build
npx playwright install chromium
npm test
```

Si tienes Chromium en /usr/bin/chromium, puedes omitir su descarga. También puedes definir CHROMIUM con la ruta del ejecutable. Las pruebas utilizan la compilación de dist y levantan un servidor temporal en la interfaz local. Para servir la compilación manualmente, usa npm run preview.

## Funciones

- Mapa de Madrid y lista con los mismos filtros y resultados. En móvil se puede alternar entre las dos vistas.
- Búsqueda sin tildes por especialidad, nombre, prueba, calle o distrito.
- Gastroenterología, fisioterapia, traumatología y dermatología. Los laboratorios aparecen en una categoría propia.
- Seguro con tres estados independientes. Adeslas, sin Adeslas y cobertura por confirmar.
- La estrella identifica una prueba durante la misma consulta. Las huellas indican qué prueba admite pacientes sin cita. Abre la ficha para leer el detalle.
- Favoritos locales en el navegador. La reserva solo muestra una simulación.

## Datos y siguiente fase

Las fichas de src/data.js son ejemplos locales. Este repositorio no incluye un scraper ni almacena datos de pacientes. Antes de activar la reserva se necesitan fuentes de cada sede, fecha de verificación, especialidades ofertadas, dirección, coordenadas y enlace oficial de reserva. Conviene registrar por separado la prueba concreta, las condiciones de la consulta y la cobertura por póliza. Mantener el estado pendiente si falta evidencia sobre Adeslas.

## Cartografía y recursos

El mapa usa Leaflet y un extracto local de [OpenFreeMap](https://openfreemap.org/) con datos © [OpenStreetMap y colaboradores](https://www.openstreetmap.org/copyright) bajo ODbL 1.0 y el esquema [OpenMapTiles](https://openmaptiles.org/). Las teselas originales de public/map corresponden al nivel 13 de la zona central de Madrid. La representación en Canvas y la selección de etiquetas son propias del prototipo. Las etiquetas se han colocado manualmente y son aproximadas. El mapa está acotado al extracto local.

Interfaz con Manrope y Lucide. Las fotografías ilustrativas proceden de [Unsplash](https://unsplash.com/license). Las URLs originales figuran en public/images/sources.txt.
