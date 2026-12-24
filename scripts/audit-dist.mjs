import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import yaml from 'yaml';

export const LIMITS = {
  sourceImageWarnBytes: 500 * 1024,
  sourceImageMaxBytes: Math.round(1.5 * 1024 * 1024),
  webpWarnBytes: 250 * 1024,
  webpMaxBytes: 500 * 1024,
  ogMaxBytes: 500 * 1024,
  ogWidth: 1200,
  ogHeight: 630,
  jsGzipMaxBytes: 50 * 1024,
  distFilesWarn: 10_000,
  distFilesMax: 18_000,
};

const FOLDER_SLUG_REGEX = /^\d{4}-\d{2}-\d{2}-([a-z0-9]+(?:-[a-z0-9]+)*)$/;
const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.gif',
  '.svg',
]);
const EXTERNAL_ANALYTICS_PREFIXES = [
  'https://static.cloudflareinsights.com',
  'https://cloud.umami.is',
];

function walkFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

export function parseArticleFrontmatter(markdownText, filePath = '<memory>') {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(markdownText);
  if (!match?.[1]) {
    throw new Error(`Frontmatter YAML faltante o mal delimitado en ${filePath}`);
  }
  const data = yaml.parse(match[1]);
  if (!data || typeof data !== 'object') {
    throw new Error(`Frontmatter YAML inválido en ${filePath}`);
  }
  return data;
}

export function extractSlugFromFolderName(folderName) {
  const match = FOLDER_SLUG_REGEX.exec(folderName);
  return match?.[1] ?? null;
}

export function checkSourceImageSize(filePath, byteLength) {
  if (byteLength > LIMITS.sourceImageMaxBytes) {
    return {
      level: 'error',
      file: filePath,
      rule: 'source-image-max-1.5mb',
      detected: `${byteLength} bytes (máximo ${LIMITS.sourceImageMaxBytes} bytes)`,
    };
  }
  if (byteLength > LIMITS.sourceImageWarnBytes) {
    return {
      level: 'warn',
      file: filePath,
      rule: 'source-image-warn-500kb',
      detected: `${byteLength} bytes (objetivo <= ${LIMITS.sourceImageWarnBytes} bytes)`,
    };
  }
  return null;
}

export function checkWebpOutputSize(filePath, byteLength) {
  if (byteLength > LIMITS.webpMaxBytes) {
    return {
      level: 'error',
      file: filePath,
      rule: 'webp-output-max-500kb',
      detected: `${byteLength} bytes (máximo ${LIMITS.webpMaxBytes} bytes)`,
    };
  }
  if (byteLength > LIMITS.webpWarnBytes) {
    return {
      level: 'warn',
      file: filePath,
      rule: 'webp-output-warn-250kb',
      detected: `${byteLength} bytes (objetivo <= ${LIMITS.webpWarnBytes} bytes)`,
    };
  }
  return null;
}

export function checkDistFileCount(totalFiles) {
  if (totalFiles >= LIMITS.distFilesMax) {
    return {
      level: 'error',
      file: 'dist/',
      rule: 'dist-files-max-18000',
      detected: `${totalFiles} archivos (límite bloqueante ${LIMITS.distFilesMax})`,
    };
  }
  if (totalFiles >= LIMITS.distFilesWarn) {
    return {
      level: 'warn',
      file: 'dist/',
      rule: 'dist-files-warn-10000',
      detected: `${totalFiles} archivos (umbral de aviso ${LIMITS.distFilesWarn})`,
    };
  }
  return null;
}

function extractArticleBodyHtml(html) {
  const startMatch = /<div\b[^>]*\bdata-article-body\b[^>]*>/i.exec(html);
  if (!startMatch) {
    return null;
  }

  let depth = 1;
  const tagRegex = /<(\/?)div\b[^>]*>/gi;
  tagRegex.lastIndex = startMatch.index + startMatch[0].length;

  let match;
  while ((match = tagRegex.exec(html)) !== null) {
    if (match[1] === '/') {
      depth -= 1;
      if (depth === 0) {
        return html.slice(startMatch.index + startMatch[0].length, match.index);
      }
    } else {
      depth += 1;
    }
  }

  return html.slice(startMatch.index + startMatch[0].length);
}

function hasMetaTag(html, attrName, attrValue, expectedContentRegex) {
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaTags) {
    const keyRegex = new RegExp(`\\b${attrName}\\s*=\\s*["']${attrValue}["']`, 'i');
    if (!keyRegex.test(tag)) {
      continue;
    }
    const contentMatch = /\bcontent\s*=\s*["']([^"']*)["']/i.exec(tag);
    if (!contentMatch) {
      continue;
    }
    if (!expectedContentRegex || expectedContentRegex.test(contentMatch[1])) {
      return contentMatch[1];
    }
  }
  return null;
}

export function checkHtmlAccessibility(html, filePath) {
  const errors = [];
  const inputTags = html.match(/<input\b[^>]*>/gi) ?? [];

  for (const tag of inputTags) {
    const isSearchInput = /\btype\s*=\s*["']search["']/i.test(tag);
    const hasAriaExpanded = /\baria-expanded\s*=/i.test(tag);
    const hasComboboxRole = /\brole\s*=\s*["']combobox["']/i.test(tag);

    if (isSearchInput && hasAriaExpanded && !hasComboboxRole) {
      errors.push({
        file: filePath,
        rule: 'a11y-search-combobox-role',
        detected:
          '<input type="search"> con aria-expanded sin role="combobox" (falla aria-allowed-attr en Lighthouse)',
      });
    }
  }

  return errors;
}

export function checkArticleHtml({ html, slug, filePath, siteUrl = 'https://tendenciasia.dev' }) {
  const errors = [];

  errors.push(...checkHtmlAccessibility(html, filePath));

  if (!/<html\b[^>]*\blang\s*=\s*["']es["']/i.test(html)) {
    errors.push({
      file: filePath,
      rule: 'html-lang-es',
      detected: 'Falta <html lang="es">',
    });
  }

  const expectedCanonical = `${siteUrl}/articulos/${slug}/`;
  const canonicalMatch =
    /<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*\bhref\s*=\s*["']([^"']+)["']|<link\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*\brel\s*=\s*["']canonical["']/i.exec(
      html,
    );
  const canonicalHref = canonicalMatch?.[1] ?? canonicalMatch?.[2] ?? null;
  if (canonicalHref !== expectedCanonical) {
    errors.push({
      file: filePath,
      rule: 'canonical-absolute-url',
      detected: canonicalHref ?? 'ausente',
    });
  }

  if (!hasMetaTag(html, 'property', 'og:title', /.+/)) {
    errors.push({ file: filePath, rule: 'meta-og-title', detected: 'ausente' });
  }

  if (!hasMetaTag(html, 'property', 'og:description', /.+/)) {
    errors.push({ file: filePath, rule: 'meta-og-description', detected: 'ausente' });
  }

  const expectedOgImage = `${siteUrl}/og/${slug}.png`;
  const ogImage = hasMetaTag(html, 'property', 'og:image');
  if (ogImage !== expectedOgImage) {
    errors.push({
      file: filePath,
      rule: 'meta-og-image-https',
      detected: ogImage ?? 'ausente',
    });
  }

  const twitterCard = hasMetaTag(html, 'name', 'twitter:card');
  if (twitterCard !== 'summary_large_image') {
    errors.push({
      file: filePath,
      rule: 'meta-twitter-card',
      detected: twitterCard ?? 'ausente',
    });
  }

  if (!/\bdata-sources-list\b/i.test(html)) {
    errors.push({
      file: filePath,
      rule: 'sources-list-present',
      detected: 'Falta sección data-sources-list',
    });
  }

  const bodyHtml = extractArticleBodyHtml(html);
  if (bodyHtml === null) {
    errors.push({
      file: filePath,
      rule: 'article-body-container',
      detected: 'Falta contenedor [data-article-body]',
    });
  } else {
    if (/<script\b/i.test(bodyHtml)) {
      errors.push({
        file: filePath,
        rule: 'article-body-no-script',
        detected: 'Se encontró etiqueta <script> dentro de [data-article-body]',
      });
    }
    if (/<iframe\b/i.test(bodyHtml)) {
      errors.push({
        file: filePath,
        rule: 'article-body-no-iframe',
        detected: 'Se encontró etiqueta <iframe> dentro de [data-article-body]',
      });
    }
    if (/<object\b/i.test(bodyHtml)) {
      errors.push({
        file: filePath,
        rule: 'article-body-no-object',
        detected: 'Se encontró etiqueta <object> dentro de [data-article-body]',
      });
    }
    if (/\bhref\s*=\s*["']\s*javascript:/i.test(bodyHtml)) {
      errors.push({
        file: filePath,
        rule: 'article-body-no-javascript-href',
        detected: 'Se encontró enlace javascript: dentro de [data-article-body]',
      });
    }
  }

  return errors;
}

export function computeLocalJsGzipBytes(html, distDir) {
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let totalGzipBytes = 0;
  const missingLocalScripts = [];
  const countedSrcs = new Set();

  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    const attrs = match[1] ?? '';
    const inlineBody = (match[2] ?? '').trim();

    if (/\btype\s*=\s*["']application\/ld\+json["']/i.test(attrs)) {
      continue;
    }

    const srcMatch = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (srcMatch?.[1]) {
      const src = srcMatch[1];
      if (
        EXTERNAL_ANALYTICS_PREFIXES.some((prefix) => src.startsWith(prefix)) ||
        /^https?:\/\//i.test(src)
      ) {
        continue;
      }

      if (countedSrcs.has(src)) {
        continue;
      }
      countedSrcs.add(src);

      const cleanRelative = src.replace(/^\/+/, '').split(/[?#]/)[0];
      const diskPath = path.join(distDir, cleanRelative);
      if (!fs.existsSync(diskPath)) {
        missingLocalScripts.push(src);
        continue;
      }
      const fileContent = fs.readFileSync(diskPath);
      totalGzipBytes += zlib.gzipSync(fileContent).byteLength;
    } else if (inlineBody.length > 0) {
      totalGzipBytes += zlib.gzipSync(Buffer.from(inlineBody, 'utf8')).byteLength;
    }
  }

  return { totalGzipBytes, missingLocalScripts };
}

export function checkDraftIsolation({ draftSlugs, distDir }) {
  const errors = [];
  if (draftSlugs.length === 0) {
    return errors;
  }

  const distFiles = walkFiles(distDir);
  const sitemapFiles = distFiles.filter((f) =>
    /^sitemap-.*\.xml$/i.test(path.basename(f)),
  );
  const categoryHtmlFiles = distFiles.filter((f) => {
    const rel = path.relative(distDir, f).replace(/\\/g, '/');
    return (
      (rel.startsWith('categorias/') || rel.startsWith('archivo/')) &&
      rel.endsWith('.html')
    );
  });

  const textFilesToCheck = [
    path.join(distDir, 'index.html'),
    path.join(distDir, 'rss.xml'),
    path.join(distDir, 'llms.txt'),
    path.join(distDir, 'buscar-index.json'),
    ...sitemapFiles,
    ...categoryHtmlFiles,
  ].filter((f) => fs.existsSync(f));

  const cachedContents = new Map(
    textFilesToCheck.map((f) => [f, fs.readFileSync(f, 'utf8')]),
  );

  for (const slug of draftSlugs) {
    const articleDir = path.join(distDir, 'articulos', slug);
    if (fs.existsSync(articleDir)) {
      errors.push({
        file: path.relative(distDir, articleDir),
        rule: 'draft-isolation-article',
        detected: `Borrador "${slug}" presente en dist/articulos/`,
      });
    }

    const ogFile = path.join(distDir, 'og', `${slug}.png`);
    if (fs.existsSync(ogFile)) {
      errors.push({
        file: path.relative(distDir, ogFile),
        rule: 'draft-isolation-og',
        detected: `Borrador "${slug}" presente en dist/og/`,
      });
    }

    const slugNeedles = [
      `/articulos/${slug}/`,
      `/og/${slug}.png`,
    ];

    for (const [filePath, content] of cachedContents.entries()) {
      for (const needle of slugNeedles) {
        if (content.includes(needle)) {
          errors.push({
            file: path.relative(distDir, filePath),
            rule: 'draft-isolation-reference',
            detected: `Referencia "${needle}" de borrador filtrada en salida`,
          });
        }
      }
    }
  }

  return errors;
}

async function verifyOgPngFile(ogDiskPath, displayFile) {
  const errors = [];
  if (!fs.existsSync(ogDiskPath)) {
    errors.push({
      file: displayFile,
      rule: 'og-png-exists',
      detected: 'Archivo PNG no encontrado en dist/og/',
    });
    return errors;
  }

  const stat = fs.statSync(ogDiskPath);
  if (stat.size >= LIMITS.ogMaxBytes) {
    errors.push({
      file: displayFile,
      rule: 'og-png-max-500kb',
      detected: `${stat.size} bytes (máximo < ${LIMITS.ogMaxBytes} bytes)`,
    });
  }

  try {
    const metadata = await sharp(ogDiskPath).metadata();
    if (
      metadata.format !== 'png' ||
      metadata.width !== LIMITS.ogWidth ||
      metadata.height !== LIMITS.ogHeight
    ) {
      errors.push({
        file: displayFile,
        rule: 'og-png-dimensions-1200x630',
        detected: `${metadata.format ?? 'desconocido'} ${metadata.width ?? '?'}x${metadata.height ?? '?'}`,
      });
    }
  } catch (error) {
    errors.push({
      file: displayFile,
      rule: 'og-png-valid',
      detected: error instanceof Error ? error.message : String(error),
    });
  }

  return errors;
}

export async function auditDist({
  rootDir = process.cwd(),
  contentDir = path.join(rootDir, 'src/content/articulos'),
  distDir = path.join(rootDir, 'dist'),
} = {}) {
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(distDir)) {
    return {
      errors: [
        {
          file: distDir,
          rule: 'dist-exists',
          detected: 'El directorio dist/ no existe. Ejecuta npm run build primero.',
        },
      ],
      warnings,
    };
  }

  // 1. Source images in Git (src/content/articulos/)
  const contentFiles = walkFiles(contentDir);
  for (const filePath of contentFiles) {
    const ext = path.extname(filePath).toLowerCase();
    if (!IMAGE_EXTENSIONS.has(ext)) {
      continue;
    }
    const stat = fs.statSync(filePath);
    const rel = path.relative(rootDir, filePath);
    const result = checkSourceImageSize(rel, stat.size);
    if (result?.level === 'error') {
      errors.push(result);
    } else if (result?.level === 'warn') {
      warnings.push(result);
    }
  }

  // Classify published vs draft articles from frontmatter
  const publishedSlugs = [];
  const draftSlugs = [];
  const markdownFiles = contentFiles.filter((f) => path.basename(f) === 'index.md');

  for (const mdPath of markdownFiles) {
    const folderName = path.basename(path.dirname(mdPath));
    const slug = extractSlugFromFolderName(folderName);
    const rel = path.relative(rootDir, mdPath);
    if (!slug) {
      errors.push({
        file: rel,
        rule: 'folder-slug-format',
        detected: folderName,
      });
      continue;
    }

    const raw = fs.readFileSync(mdPath, 'utf8');
    const fm = parseArticleFrontmatter(raw, rel);
    const isDraft = fm.draft !== false;
    if (isDraft) {
      draftSlugs.push(slug);
    } else {
      publishedSlugs.push(slug);
    }
  }

  // 2. Emitted WebP images in dist/_astro/
  const astroDir = path.join(distDir, '_astro');
  for (const filePath of walkFiles(astroDir)) {
    if (path.extname(filePath).toLowerCase() !== '.webp') {
      continue;
    }
    const stat = fs.statSync(filePath);
    const rel = path.relative(rootDir, filePath);
    const result = checkWebpOutputSize(rel, stat.size);
    if (result?.level === 'error') {
      errors.push(result);
    } else if (result?.level === 'warn') {
      warnings.push(result);
    }
  }

  // 3. Draft isolation
  errors.push(...checkDraftIsolation({ draftSlugs, distDir }));

  // 4 & 5. Published article HTML, SEO, OG PNG, body safety, and JS gzip budget
  for (const slug of publishedSlugs) {
    const htmlPath = path.join(distDir, 'articulos', slug, 'index.html');
    const relHtml = path.relative(rootDir, htmlPath);
    if (!fs.existsSync(htmlPath)) {
      errors.push({
        file: relHtml,
        rule: 'published-article-html-exists',
        detected: 'Página HTML no encontrada en dist/',
      });
      continue;
    }

    const html = fs.readFileSync(htmlPath, 'utf8');
    errors.push(...checkArticleHtml({ html, slug, filePath: relHtml }));

    const ogDiskPath = path.join(distDir, 'og', `${slug}.png`);
    const relOg = path.relative(rootDir, ogDiskPath);
    errors.push(...(await verifyOgPngFile(ogDiskPath, relOg)));

    const { totalGzipBytes, missingLocalScripts } = computeLocalJsGzipBytes(
      html,
      distDir,
    );
    for (const missing of missingLocalScripts) {
      errors.push({
        file: relHtml,
        rule: 'local-script-exists',
        detected: `Script local referenciado no existe en dist/: ${missing}`,
      });
    }
    if (totalGzipBytes >= LIMITS.jsGzipMaxBytes) {
      errors.push({
        file: relHtml,
        rule: 'js-gzip-budget-50kb',
        detected: `${totalGzipBytes} bytes gzip (máximo < ${LIMITS.jsGzipMaxBytes} bytes)`,
      });
    }
  }

  // Verify default OG PNG
  const defaultOgPath = path.join(distDir, 'og', 'default.png');
  errors.push(
    ...(await verifyOgPngFile(defaultOgPath, path.relative(rootDir, defaultOgPath))),
  );

  // Verify HTML accessibility across all generated HTML pages
  const allHtmlFiles = walkFiles(distDir).filter((f) => f.endsWith('.html'));
  for (const htmlFile of allHtmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    errors.push(
      ...checkHtmlAccessibility(html, path.relative(rootDir, htmlFile)),
    );
  }

  // 6. Required technical base files & dist file count quota
  const requiredFiles = [
    '404.html',
    'favicon.ico',
    'favicon.svg',
    'favicon-48x48.png',
    'favicon-96x96.png',
    'apple-touch-icon.png',
    'robots.txt',
    'llms.txt',
    'rss.xml',
    'sitemap-index.xml',
    'acerca/index.html',
    'privacidad/index.html',
  ];

  for (const relRequired of requiredFiles) {
    const fullPath = path.join(distDir, relRequired);
    if (!fs.existsSync(fullPath)) {
      errors.push({
        file: `dist/${relRequired}`,
        rule: 'required-base-file',
        detected: 'Archivo base obligatorio ausente',
      });
    }
  }

  const totalDistFiles = walkFiles(distDir).length;
  const countResult = checkDistFileCount(totalDistFiles);
  if (countResult?.level === 'error') {
    errors.push(countResult);
  } else if (countResult?.level === 'warn') {
    warnings.push(countResult);
  }

  return {
    errors,
    warnings,
    summary: {
      publishedCount: publishedSlugs.length,
      draftCount: draftSlugs.length,
      totalDistFiles,
    },
  };
}

async function main() {
  const result = await auditDist();

  for (const warning of result.warnings) {
    console.warn(
      `[WARN] ${warning.file} | regla: ${warning.rule} | detectado: ${warning.detected}`,
    );
  }

  if (result.errors.length > 0) {
    for (const err of result.errors) {
      console.error(
        `[ERROR] ${err.file} | regla: ${err.rule} | detectado: ${err.detected}`,
      );
    }
    console.error(
      `\nAuditoría fallida: ${result.errors.length} error(es), ${result.warnings.length} advertencia(s).`,
    );
    process.exit(1);
  }

  console.log(
    `Auditoría aprobada: ${result.summary.publishedCount} artículo(s) publicado(s), ${result.summary.draftCount} borrador(es) aislado(s), ${result.summary.totalDistFiles} archivo(s) en dist/, ${result.warnings.length} advertencia(s).`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main().catch((error) => {
    console.error('[ERROR] Error inesperado durante audit-dist:', error);
    process.exit(1);
  });
}
