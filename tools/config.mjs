// Contenido editable del perfil. Cambia aquí los textos y vuelve a generar las imágenes.
// Los textos solo pueden usar letras latinas, tildes, ñ y signos comunes: van convertidos a trazos.

// Cuenta que muestra el perfil y dónde quedan las imágenes y el README que se actualiza.
export const PERFIL = {
  tipo: 'persona', // 'persona' u 'org'
  cuenta: 'herrerawilliamh',
  salida: 'assets',
  readme: 'README.md',
  prompt: 'william@willedtech: ~',
};

export const BANNER = {
  logo: 'logo/willedtech-horizontal.svg', logoAlto: 40, alto: 440,
  titulo: ['William Herrera'], tam: 92,
  subtitulo: 'Docente de tecnología. Construyo herramientas para enseñar y aprender.', tamSub: 30,
  chips: ['Código abierto', 'Clases en vivo', 'IoT', 'IA en el aula'],
  y: { titulo: 222, sub: 284, chips: 324 },
};

// Tarjeta de terminal: cada entrada es un comando y sus líneas de salida.
export const TERMINAL = [
  ['whoami', ['William Herrera · docente de tecnología · Colombia']],
  ['cat ahora.md', [
    '→ WillEdTech Forge: recursos interactivos para el aula',
    '→ WillEdTech Campus: el aula virtual en Moodle',
    '→ WillEdTech Author: presentaciones interactivas con Reveal.js',
    '→ IoT en el aula: del sensor al tablero de datos',
  ]],
  ['ls intereses/', ['educación/  iot/  web/  datos/  ia-en-el-aula/']],
];

export const STACK = [
  ['Educación', ['Moodle', 'LTI 1.3', 'Reveal.js', 'Markdown']],
  ['Web', ['JavaScript', 'TypeScript', 'Node.js', 'React', 'Vue', 'PHP', 'Tailwind CSS']],
  ['Datos e IA', ['Python', 'Jupyter', 'R', 'OpenCV', 'IA aplicada al aula']],
  ['Hardware', ['ESP32', 'Arduino', 'Raspberry Pi', 'Sensores']],
  ['Infraestructura', ['Linux', 'Docker', 'Nginx', 'Coolify', 'GitHub Actions']],
];

// Proyectos destacados. `marca` usa el monograma oficial del producto; `icono`, un icono Core.
export const DESTACADOS = [
  { repo: 'herrerawilliamh/willedtech-forge', titulo: 'WillEdTech Forge', marca: 'forge',
    texto: 'Taller local de recursos para el docente. Empaqueta lo que creas y lo entrega a un curso de Author.' },
  { repo: 'herrerawilliamh/moodle-theme_willedtech', titulo: 'WillEdTech Campus para Moodle', marca: 'campus',
    texto: 'Tema hijo de Boost para Moodle 5.x que aplica la marca WillEdTech al aula virtual.' },
  { repo: 'herrerawilliamh/create-openclass-uniminuto-revealjs', titulo: 'create-openclass-uniminuto-revealjs', icono: 'chalkboard',
    texto: 'Generador npm de cursos con Reveal.js: portal, semanas, actividades y guía del docente desde Markdown.' },
  { repo: 'herrerawilliamh/ova-ecopulse9-iot', titulo: 'Del sensor al tablero', icono: 'plug',
    texto: 'Objeto virtual de aprendizaje de IoT para grado noveno, basado en EcoPulse 9.' },
];
