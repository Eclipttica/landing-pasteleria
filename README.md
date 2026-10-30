# Dulce Inspiración

Landing de venta del taller online de repostería de Dulce Inspiración. Está
construida con Next.js 16, React 19, TypeScript y GSAP. La página presenta el
método, el programa, los bonos, la historia de marca y la inscripción, con un
Testimonio en video cerca del inicio y un CTA flotante de WhatsApp.

## Estructura de la página

1. Hero con la promesa principal y acceso al programa.
2. Testimonio en video como prueba social temprana.
3. Manifiesto y cuatro razones para hornear con método.
4. Programa por módulos, recetas de referencia y preparaciones de muestra.
5. Ocho bonos incluidos.
6. Historia de la marca.
7. Acceso, certificado y objeciones para principiantes.
8. Inscripción, garantía, preguntas frecuentes y cierre.

No hay barra de navegación ni formularios. Todos los CTA de inscripción salen a
WhatsApp mientras no se configure un checkout.

## Configuración

Edita `lib/site.ts`:

- `whatsappNumber`: número real con código de país, sin signos ni espacios.
- `whatsappMessage`: mensaje inicial de la conversación.
- `hotmartUrl`: enlace de pago. Si está vacío, la página muestra el modo
  «Inscripción asistida por WhatsApp» y oculta las referencias legales a Hotmart.

El contenido editable de módulos, bonos, acceso, preguntas y testimonios está en
`lib/course.ts`.

## Medios

- `public/images/hero-reposteria.webp`: imagen principal del hero, recorte limpio.
- `public/images/marca-reposteria.webp`: imagen de la historia de marca.
- `public/images/receta-*.webp`: preparaciones de referencia.
- `public/images/testimonio-poster-cocina.webp`: póster del video.
- `public/images/og-dulce-inspiracion.jpg`: imagen para redes.
- `public/videos/testimonio-web.mp4`: testimonio comprimido, cargado solo al
  abrir el modal.
- `public/videos/imagenes/` y `public/videos/testimonio.mp4`: originales.

Los recortes se generaron con `sharp` y el video con `ffmpeg` (H.264/AAC,
720x1280, `+faststart`). Si reemplazas el video, conserva el mismo nombre o
actualiza `lib/course.ts` y vuelve a compilar.

## Desarrollo

Requiere Node.js 20.9 o superior.

```bash
npm ci
npm run dev
```

Abre http://localhost:3000. En PowerShell, si la política de ejecución bloquea
`npm.ps1`, usa `npm.cmd`.

## Comprobaciones

```bash
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Las pruebas arrancan el servidor de producción en el puerto 3100 y cubren
escritorio y móvil: estructura, orden de secciones, imágenes, modal de
testimonio, foco, CTA flotante, acordeones, enlaces de inscripción,
accesibilidad automática con axe, ausencia de desbordamiento horizontal y
respeto a `prefers-reduced-motion`.

Estas pruebas no sustituyen una auditoría manual de accesibilidad ni una revisión
de contenido legal.

## Pendientes antes de publicar

- Reemplazar el número de WhatsApp de ejemplo `573000000000`.
- Definir `hotmartUrl` si se habilitará el checkout; de lo contrario, mantener la
  inscripción por WhatsApp.
- Configurar `metadataBase` en `app/layout.tsx` con el dominio final.
- Confirmar el certificado y la historia de marca con la responsable.
- Reemplazar los recortes por fotos propias sin texto quemado cuando estén
  disponibles.
- Confirmar el nombre de la persona del testimonio.
