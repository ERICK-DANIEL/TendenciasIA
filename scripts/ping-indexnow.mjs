import fs from 'node:fs';
import path from 'node:path';

export const INDEXNOW_HOST = 'tendenciasia.dev';
export const INDEXNOW_ORIGIN = `https://${INDEXNOW_HOST}`;
export const INDEXNOW_KEY = '2d40be06e94fd59194d244fcb24fe9d4';
export const INDEXNOW_KEY_LOCATION = `${INDEXNOW_ORIGIN}/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

function readUrlsFromDistSitemaps(distDir) {
  if (!fs.existsSync(distDir)) {
    throw new Error(
      'No existe dist/. Ejecuta "npm run build" o pasa las URLs explícitamente como argumentos.',
    );
  }

  const sitemapFiles = fs
    .readdirSync(distDir)
    .filter((name) => /^sitemap-\d+\.xml$/i.test(name))
    .sort();

  if (sitemapFiles.length === 0) {
    throw new Error('No se encontraron archivos sitemap-N.xml en dist/.');
  }

  const urls = new Set();
  for (const file of sitemapFiles) {
    const xml = fs.readFileSync(path.join(distDir, file), 'utf8');
    const matches = xml.matchAll(/<loc>([^<]+)<\/loc>/gi);
    for (const match of matches) {
      const url = match[1]?.trim();
      if (url) {
        urls.add(url);
      }
    }
  }

  return [...urls];
}

function normalizeUrl(raw) {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${INDEXNOW_ORIGIN}${trimmed}`;
  }
  return `${INDEXNOW_ORIGIN}/${trimmed}`;
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const rawUrls = args.filter((arg) => arg !== '--dry-run');

  const keyFilePath = path.join(process.cwd(), 'public', `${INDEXNOW_KEY}.txt`);
  if (!fs.existsSync(keyFilePath)) {
    throw new Error(`Falta el archivo de clave pública: ${keyFilePath}`);
  }
  const keyFileContent = fs.readFileSync(keyFilePath, 'utf8').trim();
  if (keyFileContent !== INDEXNOW_KEY) {
    throw new Error(`El contenido de ${keyFilePath} no coincide con INDEXNOW_KEY.`);
  }

  const urlList =
    rawUrls.length > 0
      ? [...new Set(rawUrls.map(normalizeUrl))]
      : readUrlsFromDistSitemaps(path.join(process.cwd(), 'dist'));

  if (urlList.length === 0) {
    throw new Error('No hay URLs para enviar a IndexNow.');
  }

  for (const url of urlList) {
    if (!url.startsWith(`${INDEXNOW_ORIGIN}/`)) {
      throw new Error(`URL fuera del host ${INDEXNOW_HOST}: ${url}`);
    }
  }

  const payload = {
    host: INDEXNOW_HOST,
    key: INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY_LOCATION,
    urlList,
  };

  if (dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(
    `Enviando ${urlList.length} URL(s) a IndexNow (${INDEXNOW_ENDPOINT})...`,
  );

  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  const bodyText = (await response.text()).trim();
  if (response.status === 200 || response.status === 202) {
    console.log(
      `IndexNow aceptó la notificación (HTTP ${response.status}).${bodyText ? ` Respuesta: ${bodyText}` : ''}`,
    );
    return;
  }

  console.error(
    `Error de IndexNow (HTTP ${response.status}): ${bodyText || response.statusText}`,
  );
  process.exit(1);
}

main().catch((error) => {
  console.error('[ERROR] IndexNow:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
