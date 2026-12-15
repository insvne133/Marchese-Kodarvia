// Fotos ilustrativas con licencia libre (Wikimedia Commons). No son fotos del negocio real.
// Créditos completos en README.md y en la pantalla de Créditos.
const base = import.meta.env.BASE_URL
export const FOTOS = {
  'hero-lago': { alt: 'Atardecer sobre el lago Nahuel Huapi con la cordillera de fondo', autor: 'Emilio Küffer', licencia: 'CC BY-SA 2.0', fuente: 'https://commons.wikimedia.org/wiki/File:Atardecer_sobre_el_Nahuel_Huapi_(25105053239).jpg' },
  domo: { alt: 'Domo geodésico iluminado de noche junto a un deck de madera', autor: 'Overuserlog', licencia: 'CC0 1.0', fuente: 'https://commons.wikimedia.org/wiki/File:Glamping_dome_with_hot_tube.jpg' },
  burbuja: { alt: 'Burbuja transparente sobre una plataforma de madera en el campo', autor: 'Alidrunela12', licencia: 'CC BY 4.0', fuente: 'https://commons.wikimedia.org/wiki/File:Aurora-Igloo-Hella-Iceland.jpg' },
  piramide: { alt: 'Vista del lago Nahuel Huapi y la cordillera desde la costa', autor: 'Geremias Bustos', licencia: 'CC BY-SA 4.0', fuente: 'https://commons.wikimedia.org/wiki/File:Lago_Nahuel_Huapi,_Villa_La_Angostura.jpg' },
  jacuzzi: { alt: 'Pileta de agua caliente al aire libre rodeada de piedra', autor: 'Thomas Quine', licencia: 'CC BY-SA 2.0', fuente: 'https://commons.wikimedia.org/wiki/File:Beautiful_hot_tub_at_Leirubakka_(3551078299).jpg' },
  fogon: { alt: 'Fogón encendido de noche', autor: 'Leon Bovenkerk', licencia: 'CC BY-SA 2.0', fuente: 'https://commons.wikimedia.org/wiki/File:A_simple_campfire.jpg' },
  correntoso: { alt: 'Pasarela de madera sobre el agua turquesa del río Correntoso', autor: 'Guiller Carrió', licencia: 'CC BY-SA 4.0', fuente: 'https://commons.wikimedia.org/wiki/File:Puente_sobre_el_r%C3%ADo_Correntoso,_Villa_la_Angostura,_Neuqu%C3%A9n.jpg' },
  sietelagos: { alt: 'Lago Espejo, de agua azul profunda, rodeado de bosque', autor: 'Cholacopo', licencia: 'CC BY-SA 4.0', fuente: 'https://commons.wikimedia.org/wiki/File:Lago_Espejo._Ruta_de_los_siete_lagos._Neuqu%C3%A9n.jpg' },
  cascada: { alt: 'Cascada entre rocas y vegetación', autor: 'Claudio Elias', licencia: 'Dominio público', fuente: 'https://commons.wikimedia.org/wiki/File:VillaLaAngostura026.JPG' },
  arrayanes: { alt: 'Bosque de arrayanes con troncos color canela', autor: 'Nicolás (Flickr)', licencia: 'CC BY-SA 2.0', fuente: 'https://commons.wikimedia.org/wiki/File:Bosque_de_arrayanes_(29463403005).jpg' },
  cerrobayo: { alt: 'Cerro Bayo en verano con retamas en flor', autor: 'LuigiStudio', licencia: 'CC BY-SA 4.0', fuente: 'https://commons.wikimedia.org/wiki/File:Verano_en_Cerro_Bayo.jpg' },
  sendero: { alt: 'Sendero angosto en el bosque andino patagónico', autor: 'Claudio Elias', licencia: 'Dominio público', fuente: 'https://commons.wikimedia.org/wiki/File:VillaLaAngostura018.JPG' },
}
export const urlFoto = (clave) => (FOTOS[clave] ? `${base}fotos/${clave}.webp` : null)
