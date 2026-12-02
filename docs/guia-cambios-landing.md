# Guía de Mejoras de Conversión, Video VSL y Layout para Landing Pages

> Documento de referencia interna basado en los cambios aplicados en la landing de **Amigurumis (Punto & Encanto)**.  
> Úsalo como checklist e instrucciones directas para replicar la misma estructura, UX, animaciones y copywriting en otras landing pages.

---

## 1. Hero limpio, directo y con video protagonista

### Qué cambiar
1. **Eliminar la barra superior de marca** dentro del hero (si ya existe una barra sticky de oferta arriba) para ganar altura *above the fold* y subir el título y el video.
2. **Título principal (`h1`) en una sola línea en escritorio:**
   - Ampliar el contenedor del encabezado (`max-width: 100%`).
   - Usar `font-size: clamp(36px, 4.85vw, 76px)` y en `@media (min-width: 760px)` aplicar `white-space: nowrap` al texto del `h1`.
3. **Mover las etiquetas/pills de beneficios debajo del `h1` y justo antes del video** (ej. *Taller 100% online*, *Acceso de por vida*, *Sin experiencia previa*).
4. **Video principal más grande en formato rectangular equilibrado (`4 / 3`):**
   - Dar mayor peso a la columna central del hero:  
     `grid-template-columns: minmax(210px, 0.58fr) minmax(0, 1.84fr) minmax(210px, 0.58fr);`
   - En pantallas medianas (`<= 1140px`), centrar el video con `max-width: 760px; margin-inline: auto;` para que no crezca en exceso.
5. **Reproducción automática inmediata al cargar:**
   - El `<video>` inicia con `autoPlay`, `muted={heroVideoMuted}`, `loop={false}`, `controls`, `playsInline` y `preload="auto"`.
   - Incluir un `useEffect` que llame a `video.play().catch(() => {})` al montar.
   - Mostrar un botón flotante llamativo **“Activar sonido”** (arriba a la izquierda) mientras el video esté silenciado. Al hacer clic, activar `video.muted = false` y ocultar ese botón.

---

## 2. Pantalla completa tipo cine para videos verticales (solo en Fullscreen)

Cuando el video principal es vertical (formato historia/reel), el fullscreen nativo del navegador suele recortarlo o dejar bordes negros vacíos.

### Cómo implementarlo
1. **En vista normal (en la página):** el video se ve normal ocupando toda su tarjeta `4 / 3`, **sin franjas negras ni textos laterales**.
2. **Desactivar y ocultar el botón de fullscreen nativo del `<video>`:**
   - En HTML/JSX: agregar `controlsList="nofullscreen"` (lo deja inactivo en otros navegadores).
   - En CSS (Chrome, Edge, Safari):
     ```css
     .hero-video-cinema__frame video::-webkit-media-controls-fullscreen-button {
       display: none;
     }
     ```
3. **Botón propio de “Pantalla completa” / “Salir”:**
   - Colocar un botón flotante arriba a la derecha del reproductor que ejecute `containerRef.current.requestFullscreen()` sobre el **contenedor padre** (no sobre `<video>`), y `document.exitFullscreen()` para salir.
   - Escuchar el evento `fullscreenchange` en `document` para sincronizar el estado (incluyendo cuando el usuario presiona `Esc`).
4. **Layout tipo cine SOLO cuando está activo `:fullscreen` / `.is-fullscreen`:**
   - Convertir el contenedor en una grilla de 3 columnas a pantalla completa (`100vw × 100vh`):
     ```css
     grid-template-columns: minmax(240px, 1fr) min(62vh, 560px) minmax(240px, 1fr);
     background: #07050a;
     ```
   - **Centro:** video vertical con `object-fit: contain; background: #000;` para que se vea completo sin zoom excesivo.
   - **Franja negra izquierda:** prueba social y beneficios (calificación, número de alumnos, viñetas clave y sello de resultado).
   - **Franja negra derecha:** oferta del día, bonos incluidos, garantía, cupos restantes y un **botón CTA directo** que al hacer clic sale de pantalla completa y lleva a la oferta.
   - En pantallas angostas (`<= 900px`), ocultar las franjas laterales en fullscreen y dejar solo el video centrado.

---

## 3. Bloqueo VSL hasta que termine el video + revelado suave

### Cómo implementarlo
1. Crear estado `contentUnlocked` inicializado en `!hasHeroVideo` (si existe video, arranca en `false`).
2. Mientras `contentUnlocked === false`:
   - Mostrar únicamente la barra sticky superior y la sección Hero completa.
   - Debajo del hero, mostrar una tarjeta de aviso clara (**“El resto de la página cargará cuando acabe el video”**) con indicador animado de reproducción y botón **“Activar sonido”** si sigue silenciado.
   - No renderizar `<main>`, `<footer>`, barra CTA flotante ni toasts hasta que se desbloquee.
3. Al dispararse `onEnded` en el `<video>` del hero:
   - Salir de pantalla completa si estaba activa.
   - Cambiar `contentUnlocked` a `true`.
   - Llamar `ScrollTrigger.refresh()` (si se usa GSAP) dentro de `requestAnimationFrame`.
4. **Animación de cargado suave:**
   - Envolver el contenido desbloqueado en un contenedor con animación CSS:
     ```css
     .vsl-unlocked-content {
       animation: vslReveal 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
     }
     @keyframes vslReveal {
       from { opacity: 0; transform: translateY(28px); }
       to { opacity: 1; transform: translateY(0); }
     }
     ```

---

## 4. Títulos más grandes y animaciones variadas al pasar el mouse

### Tamaños
- Subir `h2` globales a `clamp(38px, 5.1vw, 76px)` para mayor jerarquía e impacto visual.

### Animaciones distintas por grupo de títulos (al hacer hover)
- **Hero `h1`:** elevación suave (`translateY(-4px)`) + expansión y brillo en la palabra destacada `<em>`.
- **Grupo A (*¿Es para ti?*, *Bonos*, *Temario*):** elevación suave + línea degradada inferior (`::after`) que se despliega de izquierda a derecha (`scaleX(0)` → `scaleX(1)`).
- **Grupo B (*Testimonios*, *Método*, *Prueba social*):** desplazamiento horizontal suave (`translateX(10px)`) + apertura ligera de `letter-spacing`.
- **Grupo C (*Proyectos*, *Historia*, *Garantía*):** zoom leve con inclinación sutil (`scale(1.03) rotate(-0.6deg)`).
- **Grupo D (secciones oscuras: *Oferta*, *Cierre final*):** elevación + resplandor dorado (`text-shadow`).
- **Grupo E (*FAQ*, aviso VSL):** pop elástico (`translateY(-4px) scale(1.02)`).

### Animaciones simples y notables en cards y bloques
- Aplicar `transition` con `cubic-bezier(0.22, 1, 0.36, 1)` a todas las cards (pilares, bonos, pasos, comparativas, testimonios, módulos, FAQs, garantía, oferta).
- Al hacer hover: elevación clara (`-5px` a `-8px`), sombra más profunda, borde en color acento, zoom suave en imágenes (`scale(1.06)`) y pequeño giro/escala en íconos (`scale(1.15) rotate(±6deg)`).
- Mantener `@media (prefers-reduced-motion: reduce)` anulando animaciones para accesibilidad.

---

## 5. Eliminación de espacios vacíos y reestructuración responsive

### Reglas generales de ritmo
- Reducir `padding-block` de todas las secciones a `clamp(32px, 4vw, 52px)` (y `clamp(38px, 4.8vw, 62px)` en secciones oscuras protagonistas) para evitar franjas vacías grandes entre bloques.
- Compactar márgenes internos entre encabezados y grillas (`18px`–`28px`).

### Ajustes por sección para eliminar huecos laterales o verticales
1. **Encabezados a ancho completo (`.section-head--split`):**
   - Usar grilla de 2 columnas (`minmax(0, 1.3fr) minmax(280px, 0.7fr)`) en lugar de bloques angostos alineados a la izquierda.
   - Acompañar encabezados como *Método* con una tarjeta de foto vertical a la derecha, y *Prueba social* con una tarjeta resumen de calificación y alumnos.
2. **Proporciones reales para fotos y videos verticales:**
   - Fotos verticales en `aspect-ratio: 3 / 4` o `4 / 5` con `object-position: center 22%–30%`.
   - Videos testimoniales secundarios en **formato vertical (`aspect-ratio: 3 / 4`)**, ubicados en una fila horizontal junto al texto/CTA de la izquierda (sin huecos).
3. **Sección *¿Es para ti?* equilibrada y responsive:**
   - Columna izquierda: lista de puntos + **3 fotos verticales** en fila (`repeat(3, 1fr)`; en móvil `<= 600px`: 2 arriba + 1 panorámica abajo).
   - Columna derecha: tarjeta *Qué NO es* + bloque CTA intermedio + **video horizontal (`16 / 9`)** en loop mostrando el proceso en primer plano (equilibra exactamente la altura de ambas columnas).
4. **Sección de Bonos — todas las cards del mismo tamaño:**
   - Grilla pareja `repeat(4, minmax(0, 1fr))` en escritorio (`repeat(2, 1fr)` en tablet, `1fr` en móvil), con `grid-column: auto` y `height: 100%` en todas las tarjetas (sin tarjetas dobles que rompan la simetría).
5. **Temario y Preguntas Frecuentes sin columnas desbalanceadas:**
   - Reemplazar columnas laterales *sticky* por una **fila superior de 2 columnas** (título/intro a la izquierda + galería visual o tarjeta CTA a la derecha).
   - Debajo, colocar los acordeones en una **grilla simétrica de 2 columnas**:
     - En **Temario:** 5 módulos + 1 tarjeta de resultado/CTA = **2 × 3** exacto, y **todos los módulos abiertos por defecto** desde el inicio.
     - En **FAQ:** 9 preguntas + 1 tarjeta de soporte directo = **2 × 5** exacto.
6. **Garantía a ancho completo:**
   - Agregar una tarjeta de acción directa a la derecha (sello *100% protegido* + botón CTA) para aprovechar todo el ancho.
7. **Footer legal en una sola línea:**
   - Mostrar `© 2026 [Marca]` y los avisos legales resumidos en una sola fila horizontal flexible (`display: flex; flex-wrap: wrap; justify-content: space-between;`).

---

## 6. Copywriting orientado al dolor y la transformación (técnica PAS)

Aplicar un tono directo, empático y enfocado en resultados reales a lo largo de toda la página (sin promesas irreales ni garantías de dinero fácil):

- **Hero (subtítulo):** atacar el dolor principal (*¿Sin trabajo o cansada de que el dinero no alcance?*) y presentar la solución accesible (*aprende paso a paso desde casa, sin local y sin experiencia previa*).
- **Bloque *¿Es para ti?*:** listar dolores concretos (falta de trabajo, depender de un solo sueldo, frustración con tutoriales sueltos, miedo a endeudarse en un local).
- **Testimonios (video y escritos):** estructurar cada testimonio en **Antes (dolor real)** → **Proceso (método guiado)** → **Después (primeras ventas/encargos o recuperación de inversión)**.
- **Titulares de sección:** reemplazar títulos genéricos por titulares con contraste dolor → solución:
  - *“Deja de frustrarte con tutoriales sueltos. Aprende un método que sí se vende.”*
  - *“De no tener ingresos propios… a crear piezas que la gente paga feliz.”*
  - *“¿Seguirás esperando un trabajo o crearás tus propios ingresos hoy?”*
  - *“Sin miedo a perder tu dinero: pruébalo X días sin riesgo.”*
  - *“No dejes pasar otro mes igual. Tus primeros ingresos empiezan hoy.”*

---

## 7. Checklist rápido de verificación antes de publicar
- [ ] `npx tsc --noEmit` pasa sin errores.
- [ ] Revisar en escritorio (`1440px` y `1280px`) y móvil (`390px`) que no haya scroll horizontal ni espacios vacíos.
- [ ] Probar el video del hero: inicia reproduciéndose, el botón *Activar sonido* funciona, *Pantalla completa* abre el modo cine con franjas laterales y al terminar desbloquea suavemente el resto de la landing.
- [ ] Confirmar que todas las cards de bonos tienen el mismo tamaño y los módulos del temario arrancan expandidos.
