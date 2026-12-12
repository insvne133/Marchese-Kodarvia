// Catálogo comercial de ejemplo del briefing. Las tres unidades salen del negocio;
// precios, descripciones largas y excursiones son de ejemplo.
export const CONFIG_INICIAL = {
  temporada: { apertura: '2026-11-01', cierre: '2027-03-28' }, // cierre: domingo de Semana Santa 2027 (editable)
  zona: 'America/Argentina/Buenos_Aires',
  moneda: 'ARS',
  personasExcursion: 2,
}

export const TIPOS = {
  unidad: { etiqueta: 'Unidad', plural: 'Unidades' },
  servicio: { etiqueta: 'Servicio', plural: 'Servicios del predio' },
  excursion: { etiqueta: 'Excursión', plural: 'Excursiones cercanas' },
}

export const CATALOGO_INICIAL = [
  {
    id: 'UNI-DOMO', tipo: 'unidad', nombre: 'Domo geodésico', precio: 185000, precioTipo: 'noche',
    capacidad: 2, cupos: 1, soloVerano: false, version: 1, archivado: false, foto: 'domo',
    resumen: 'Para dos, entre coihues, con ventanal al lago.',
    descripcion: 'Un domo cálido entre los coihues, con ventanal hacia el lago y salamandra a leña. Cama king, baño privado con ducha y deck propio para mirar las estrellas. Desayuno gourmet incluido.',
    detalles: ['Para 2 personas', 'Desayuno incluido', 'Salamandra a leña', 'Deck propio', 'Temporada completa'],
  },
  {
    id: 'UNI-BURBUJA', tipo: 'unidad', nombre: 'Burbuja transparente', precio: 210000, precioTipo: 'noche',
    capacidad: 2, cupos: 1, soloVerano: false, version: 1, archivado: false, foto: 'burbuja',
    resumen: 'Techo transparente para dormir bajo las estrellas.',
    descripcion: 'Una burbuja con techo transparente para dormir mirando el cielo patagónico. Cortinas para la mañana, calefacción silenciosa y baño privado en módulo de madera. A pasos del jacuzzi exterior compartido, que está incluido de 18:00 a 23:00.',
    detalles: ['Para 2 personas', 'Desayuno incluido', 'Cielo a la vista', 'Cerca del jacuzzi compartido', 'Temporada completa'],
  },
  {
    id: 'UNI-PIRAMIDE', tipo: 'unidad', nombre: 'Pirámide de vidrio', precio: 240000, precioTipo: 'noche',
    capacidad: 2, cupos: 1, soloVerano: false, version: 1, archivado: false, foto: 'piramide',
    resumen: 'La de más vista: lago de frente y cordillera al fondo.',
    descripcion: 'La unidad con más vista del predio: frente vidriado al lago y la cordillera al fondo. Living con sillones, cafetera, baño con bañera y una galería para el mate de la tarde. Desayuno gourmet incluido.',
    detalles: ['Para 2 personas', 'Desayuno incluido', 'La de más vista', 'Bañera', 'Temporada completa'],
  },
  {
    id: 'SER-DESAYUNO', tipo: 'servicio', nombre: 'Desayuno gourmet', precio: 0, precioTipo: 'incluido',
    soloVerano: false, version: 1, archivado: false, foto: 'desayuno',
    resumen: 'Panes caseros, dulces regionales y café de especialidad.',
    descripcion: 'Desayuno servido en la unidad o en el salón: panes caseros, dulces de frutos rojos de la zona, huevos de granja y café de especialidad.',
    detalles: ['Incluido', 'Todas las mañanas'],
  },
  {
    id: 'SER-JACUZZI', tipo: 'servicio', nombre: 'Jacuzzi exterior compartido', precio: 0, precioTipo: 'incluido',
    soloVerano: false, version: 1, archivado: false, foto: 'jacuzzi', horario: '18:00 a 23:00',
    resumen: 'Agua caliente frente al lago, de 18:00 a 23:00.',
    descripcion: 'Jacuzzi exterior de uso compartido entre las unidades, con vista al lago. Está incluido en la estadía y funciona de 18:00 a 23:00.',
    detalles: ['Incluido', 'Compartido', 'De 18:00 a 23:00'],
  },
  {
    id: 'SER-FOGON', tipo: 'servicio', nombre: 'Fogón al aire libre', precio: 0, precioTipo: 'incluido',
    soloVerano: false, version: 1, archivado: false, foto: 'fogon',
    resumen: 'Leña lista y ronda de troncos para la noche.',
    descripcion: 'Un fogón con ronda de troncos a orillas del bosque. Dejamos la leña lista cada tarde; vos traés las ganas de charla.',
    detalles: ['Incluido', 'Leña provista'],
  },
  {
    id: 'SER-PARRILLA', tipo: 'servicio', nombre: 'Parrilla compartida', precio: 0, precioTipo: 'incluido',
    soloVerano: false, version: 1, archivado: false, foto: 'parrilla',
    resumen: 'Turnos de 2 horas para un asado tranquilo.',
    descripcion: 'Parrilla techada de uso compartido, con mesa y utensilios. Se usa por turnos de 2 horas que se arreglan en la recepción.',
    detalles: ['Incluida', 'Turno de 2 horas'],
  },
  {
    id: 'SER-SUM', tipo: 'servicio', nombre: 'Salón de usos múltiples', precio: 0, precioTipo: 'incluido',
    soloVerano: false, version: 1, archivado: false, foto: 'salon',
    resumen: 'Libros, juegos de mesa y estufa para los días de lluvia.',
    descripcion: 'Un salón con biblioteca, juegos de mesa y estufa a leña para los días de lluvia o para compartir una picada.',
    detalles: ['Incluido', 'Biblioteca y juegos'],
  },
  {
    id: 'EXC-CORRENTOSO', tipo: 'excursion', nombre: 'Puente del lago Correntoso', precio: 0, precioTipo: 'persona',
    soloVerano: false, version: 1, archivado: false, foto: 'correntoso', duracion: 'Autoguiada',
    resumen: 'Paseo corto y sin cargo hasta uno de los ríos más cortos del mundo.',
    descripcion: 'Una caminata autoguiada hasta el puente del lago Correntoso, donde el río une dos lagos en pocos metros. Ideal para la primera tarde. Sin cargo.',
    detalles: ['Sin cargo', 'Autoguiada', 'Temporada completa'],
  },
  {
    id: 'EXC-SIETELAGOS', tipo: 'excursion', nombre: 'Camino de los Siete Lagos', precio: 65000, precioTipo: 'persona',
    soloVerano: false, version: 1, archivado: false, foto: 'sietelagos', duracion: 'Día completo',
    resumen: 'Excursión de día por lagos, miradores y bosque.',
    descripcion: 'Excursión de día completo por la ruta de los lagos, con paradas en miradores, playas de piedra y un almuerzo libre en el camino.',
    detalles: ['Día completo', 'Precio por persona', 'Temporada completa'],
  },
  {
    id: 'EXC-CASCADA', tipo: 'excursion', nombre: 'Trekking a la cascada', precio: 28000, precioTipo: 'persona',
    soloVerano: false, version: 1, archivado: false, foto: 'cascada', duracion: 'Medio día',
    resumen: 'Sendero de bosque hasta un salto de agua.',
    descripcion: 'Trekking de medio día por sendero de bosque nativo hasta una cascada. Dificultad baja a media, con guía y bastones.',
    detalles: ['Medio día', 'Precio por persona', 'Temporada completa'],
  },
  {
    id: 'EXC-ARRAYANES', tipo: 'excursion', nombre: 'Bosque de Arrayanes', precio: 52000, precioTipo: 'persona',
    soloVerano: true, version: 1, archivado: false, foto: 'arrayanes', duracion: 'Medio día',
    resumen: 'Troncos color canela en un bosque único.',
    descripcion: 'Medio día para recorrer el bosque de arrayanes, con sus troncos color canela, por pasarelas de madera. Solo en verano.',
    detalles: ['Medio día', 'Precio por persona', 'Solo en verano'],
  },
  {
    id: 'EXC-CERROBAYO', tipo: 'excursion', nombre: 'Cerro Bayo en aerosilla', precio: 45000, precioTipo: 'persona',
    soloVerano: true, version: 1, archivado: false, foto: 'cerrobayo', duracion: 'Medio día',
    resumen: 'Subida en aerosilla con vista a los lagos.',
    descripcion: 'Medio día en el cerro: subida en aerosilla, miradores sobre los lagos y bajada caminando o en silla. Solo en verano.',
    detalles: ['Medio día', 'Precio por persona', 'Solo en verano'],
  },
]
