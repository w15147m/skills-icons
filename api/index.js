const fs = require('fs');
const path = require('path');

const shortNames = {
  js: 'javascript', ts: 'typescript', py: 'python', tailwind: 'tailwindcss',
  vue: 'vuejs', nuxt: 'nuxtjs', go: 'golang', cf: 'cloudflare', wasm: 'webassembly',
  postgres: 'postgresql', k8s: 'kubernetes', next: 'nextjs', mongo: 'mongodb',
  md: 'markdown', ps: 'photoshop', ai: 'illustrator', pr: 'premiere',
  ae: 'aftereffects', scss: 'sass', sc: 'scala', net: 'dotnet',
  gatsbyjs: 'gatsby', gql: 'graphql', vlang: 'v', amazonwebservices: 'aws',
  bots: 'discordbots', express: 'expressjs', googlecloud: 'gcp', mui: 'materialui',
  windi: 'windicss', unreal: 'unrealengine', nest: 'nestjs', ktorio: 'ktor',
  pwsh: 'powershell', au: 'audition', rollup: 'rollupjs', rxjs: 'reactivex',
  rxjava: 'reactivex', ghactions: 'githubactions', sklearn: 'scikitlearn',
};

const ICONS_PER_LINE_DEFAULT = 15;
const ONE_ICON = 48;
const SCALE = ONE_ICON / (300 - 44);

// Load manifest to map requests to actual case-sensitive files
let manifest = [];
try {
  manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'icons', 'manifest.json'), 'utf8'));
} catch (err) {
  console.error("Could not load manifest.json", err);
}

const keyToFile = {};
for (const file of manifest) {
  const key = file.replace(/\.svg$/i, '').toLowerCase();
  keyToFile[key] = file;
}
const allKeys = Object.keys(keyToFile);
const iconNameList = [...new Set(allKeys.map(k => k.split('-')[0]))];
const themedIcons = [...new Set(allKeys.filter(k => k.endsWith('-light') || k.endsWith('-dark')).map(k => k.split('-')[0]))];

function resolveName(rawName, theme) {
  const name = rawName.trim().toLowerCase();
  let base = null;

  if (iconNameList.includes(name)) base = name;
  else if (name in shortNames && iconNameList.includes(shortNames[name])) base = shortNames[name];

  if (!base) return null;

  const key = themedIcons.includes(base) ? `${base}-${theme}` : base;
  return keyToFile[key] || null;
}

function generateSvg(iconSvgList, perLine) {
  const length = Math.min(perLine * 300, iconSvgList.length * 300) - 44;
  const height = Math.ceil(iconSvgList.length / perLine) * 300 - 44;
  const scaledHeight = height * SCALE;
  const scaledWidth = length * SCALE;

  return `
  <svg width="${scaledWidth}" height="${scaledHeight}" viewBox="0 0 ${length} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1">
    ${iconSvgList
      .map(
        (i, index) => `
        <g transform="translate(${(index % perLine) * 300}, ${Math.floor(index / perLine) * 300})">
          ${i}
        </g>
        `
      )
      .join(' ')}
  </svg>
  `;
}

module.exports = async (req, res) => {
  const iconParam = req.query.i || req.query.icons;
  
  if (!iconParam) {
    return res.status(400).send('Missing ?i= parameter');
  }

  const theme = req.query.t || req.query.theme || 'dark';
  let perLine = parseInt(req.query.perline || ICONS_PER_LINE_DEFAULT, 10);
  if (isNaN(perLine) || perLine < 1 || perLine > 50) perLine = ICONS_PER_LINE_DEFAULT;

  const requestedNames = iconParam === 'all' ? iconNameList : iconParam.split(',');
  
  const resolvedFiles = [];
  for (const rawName of requestedNames) {
    const file = resolveName(rawName, theme);
    if (file) resolvedFiles.push(file);
  }

  if (resolvedFiles.length === 0) {
    return res.status(404).send('No valid icons found');
  }

  const svgTexts = [];
  for (const file of resolvedFiles) {
    try {
      const content = fs.readFileSync(path.join(process.cwd(), 'icons', file), 'utf8');
      svgTexts.push(content);
    } catch (err) {
      console.error(`Failed to read ${file}`, err);
    }
  }

  const combinedSvg = generateSvg(svgTexts, perLine);

  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate');
  res.status(200).send(combinedSvg);
};
