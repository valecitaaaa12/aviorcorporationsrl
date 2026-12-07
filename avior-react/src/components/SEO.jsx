/* ============================================================
   SEO — Meta tags por página (sin react-helmet, usando useEffect)
   Uso: <SEO title="..." description="..." />
   ============================================================ */
import { useEffect } from 'react';

const SITE = 'AVIOR Corporation S.R.L.';
const BASE_URL = 'https://www.aviorcorporation.com.bo';
const DEFAULT_DESC = 'AVIOR Corporation S.R.L. — Centro de Instrucción de Aeronáutica Civil certificado por la DGAC Bolivia (RAB 141/142). Carreras de Tripulante de Cabina, Piloto Civil y Despachador de Vuelo en La Paz, Cochabamba, Tarija y Sucre.';
const DEFAULT_IMG = `${BASE_URL}/imagenes/logo.png`;

export default function SEO({ title, description, image, url, type = 'website', keywords }) {
  const fullTitle = title ? `${title} | ${SITE}` : `${SITE} — Escuela de Formación Aeronáutica Bolivia`;
  const desc = description || DEFAULT_DESC;
  const img  = image || DEFAULT_IMG;
  const pageUrl = url ? `${BASE_URL}${url}` : BASE_URL;

  useEffect(() => {
    document.title = fullTitle;
    setMeta('description', desc);
    setMeta('keywords', keywords || 'aviación, piloto civil, tripulante de cabina, TCP, EOV, DGAC, Bolivia, AVIOR, escuela aviación');
    setOG('title', fullTitle);
    setOG('description', desc);
    setOG('image', img);
    setOG('url', pageUrl);
    setOG('type', type);
    setOG('site_name', SITE);
    setOG('locale', 'es_BO');
    setTwitter('card', 'summary_large_image');
    setTwitter('title', fullTitle);
    setTwitter('description', desc);
    setTwitter('image', img);
    return () => {
      document.title = `${SITE} — Escuela de Formación Aeronáutica Bolivia`;
    };
  }, [fullTitle, desc, img, pageUrl, type, keywords]);

  return null;
}

function setMeta(name, content) {
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) { el = document.createElement('meta'); el.name = name; document.head.appendChild(el); }
  el.content = content;
}
function setOG(property, content) {
  let el = document.querySelector(`meta[property="og:${property}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute('property', `og:${property}`); document.head.appendChild(el); }
  el.content = content;
}
function setTwitter(name, content) {
  let el = document.querySelector(`meta[name="twitter:${name}"]`);
  if (!el) { el = document.createElement('meta'); el.name = `twitter:${name}`; document.head.appendChild(el); }
  el.content = content;
}
