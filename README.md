# Doodle Smash

Sitio del proyecto estudiantil Doodle Smash. Incluye los modos de juego, el selector de escenarios, el gameplay de fondo y los créditos del equipo.

## Ejecución local

1. Instalar Node.js.
2. Abrir una terminal en la raíz del repositorio y ejecutar `npm run dev`.
3. Abrir [http://127.0.0.1:5173/](http://127.0.0.1:5173/).
4. Recargar el navegador para ver los cambios. Detener el servidor con `Ctrl+C`.

Node.js solo se usa para la vista previa local. El proyecto no tiene dependencias de npm y no requiere `npm install`.

## Estructura

```text
index.html       Página principal
assets/
  css/           Estilos y declaraciones de fuentes
  js/            Navegación, destinos, fondo y perfiles
  fonts/         Fuentes web y sus licencias
  images/        Capturas, miniaturas, planetas e icono
  videos/        Grabación del gameplay y material del proyecto
data/
  equipo.json    Perfiles y enlaces del equipo
scripts/
  serve.mjs      Servidor para la vista previa local
package.json     Comando npm run dev
```

## Edición de los perfiles

1. Abrir `data/equipo.json`.
2. Registrar al profesor en `director` y añadir a los integrantes en la lista `estudiantes`.
3. Completar `nombre`, `rol` y `aporte` para cada perfil. Los campos `foto`, `linkedin`, `portafolio` y `github` son opcionales.
4. Para añadir una foto local, guardarla en `assets/images/` y escribir su ruta en `foto`. Ejemplo de ruta `assets/images/nombre.webp`.

## Publicación

1. Mantener `index.html`, `assets/` y `data/` en la raíz del repositorio.
2. Seleccionar esa raíz como directorio de publicación en el alojamiento estático.
3. Dejar vacío el comando de compilación. El alojamiento sirve directamente los archivos HTML, CSS y JavaScript.

## Créditos de los recursos

- Capturas y videos del equipo de Doodle Smash.
- Imágenes astronómicas de NASA. [Tierra](https://commons.wikimedia.org/wiki/File:The_Blue_Marble_4463x4163.jpg), [Luna](https://science.nasa.gov/solar-system/resources/resource-packages/earths-moon-resources/) y [Marte](https://science.nasa.gov/resource/global-color-views-of-mars/).
- Tipografías Geo y Poppins. Sus licencias se incluyen en `assets/fonts/`.
