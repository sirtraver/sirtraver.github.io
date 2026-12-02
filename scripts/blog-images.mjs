// Blog images: ChatGPT deliveries → 3:2 JPEG in public/blog/<post>/ with creator, copyright and IPTC DigitalSourceType trainedAlgorithmicMedia.
// Run from recovered-sites: node scripts/blog-images.mjs (paths below are for the first post).
import sharp from 'sharp';
const SRC = '../_chatgpt/ENTREGABLES/BLOG/';
const OUT = 'public/blog/el-diseno-que-no-se-ve/';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const items = [
  ['Espacio de diseño con formas rojas.png', 'diseno-que-no-se-ve-portada.jpg', 'El diseño que no se ve · portada', 'Cartel terminado sobre una mesa de estudio rodeado del trabajo que no se ve: pruebas corregidas, libreta, USB y tableta.'],
  ['Espacio creativo de diseño bañado por el sol.png', 'gestion-contactos-crm-diseno.jpg', 'Gestión de contactos en un CRM', 'Ficha de cliente en un portátil con las fases del proyecto y pruebas tipográficas descartadas.'],
  ['Planificación creativa con calendario y café.png', 'calendario-proyecto-diseno.jpg', 'Calendario de un proyecto de diseño', 'Calendario en papel con los hitos del proyecto unidos a lápiz, junto a la agenda digital.'],
  ['Espacio creativo con pruebas de montaña.png', 'formatos-imagen-metadatos-iptc.jpg', 'Formatos de imagen y metadatos IPTC', 'Cuatro versiones de una misma imagen comparadas en pantalla y en papel, con el panel de metadatos abierto.'],
];
for (const [src, out, title, desc] of items) {
  const xmp = `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/">
<dc:creator><rdf:Seq><rdf:li>Javier Traver Villanueva</rdf:li></rdf:Seq></dc:creator>
<dc:title><rdf:Alt><rdf:li xml:lang="x-default">${esc(title)}</rdf:li></rdf:Alt></dc:title>
<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${esc(desc)} Imagen creada con IA generativa.</rdf:li></rdf:Alt></dc:description>
<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">© 2026 Javier Traver Villanueva</rdf:li></rdf:Alt></dc:rights>
<photoshop:Credit>sirtraver</photoshop:Credit>
<photoshop:DateCreated>2026-12-02</photoshop:DateCreated>
<xmpRights:Marked>True</xmpRights:Marked>
<xmpRights:WebStatement>https://sirtraver.com/es/aviso-legal/</xmpRights:WebStatement>
<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType>
</rdf:Description></rdf:RDF></x:xmpmeta>
<?xpacket end="w"?>`;
  await sharp(SRC + src).toColourspace('srgb').withExif({ IFD0: { Artist: 'Javier Traver Villanueva', Copyright: '© 2026 Javier Traver Villanueva', ImageDescription: title } }).withXmp(xmp).jpeg({ quality: 86, mozjpeg: true }).toFile(OUT + out);
  const m = await sharp(OUT + out).metadata();
  const { dominant } = await sharp(OUT + out).stats();
  console.log(out, m.width, m.height, Math.round(m.size / 1024) + 'KB', 'xmp:' + (m.xmp?.length ?? 0), '#' + [dominant.r, dominant.g, dominant.b].map((c) => c.toString(16).padStart(2, '0')).join(''));
}
