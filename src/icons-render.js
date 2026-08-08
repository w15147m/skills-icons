// Aliases so people can type short/common names instead of the exact file name.
const shortNames = {
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  tailwind: 'tailwindcss',
  vue: 'vuejs',
  nuxt: 'nuxtjs',
  go: 'golang',
  cf: 'cloudflare',
  wasm: 'webassembly',
  postgres: 'postgresql',
  k8s: 'kubernetes',
  next: 'nextjs',
  mongo: 'mongodb',
  md: 'markdown',
  ps: 'photoshop',
  ai: 'illustrator',
  pr: 'premiere',
  ae: 'aftereffects',
  scss: 'sass',
  sc: 'scala',
  net: 'dotnet',
  gatsbyjs: 'gatsby',
  gql: 'graphql',
  vlang: 'v',
  amazonwebservices: 'aws',
  bots: 'discordbots',
  express: 'expressjs',
  googlecloud: 'gcp',
  mui: 'materialui',
  windi: 'windicss',
  unreal: 'unrealengine',
  nest: 'nestjs',
  ktorio: 'ktor',
  pwsh: 'powershell',
  au: 'audition',
  rollup: 'rollupjs',
  rxjs: 'reactivex',
  rxjava: 'reactivex',
  ghactions: 'githubactions',
  sklearn: 'scikitlearn',
};

const ICONS_PER_LINE_DEFAULT = 15;
const ONE_ICON = 48;
const SCALE = ONE_ICON / (300 - 44);

const app = document.getElementById('app');

function showMessage(text) {
  app.classList.add('empty');
  app.textContent = text;
}

async function main() {
  const params = new URLSearchParams(window.location.search);
  const iconParam = params.get('i') || params.get('icons');

  if (!iconParam) {
    showMessage(
      'Add ?i=js,html,css to the URL to render icons (e.g. index.html?i=js,react,nodejs).'
    );
    return;
  }

  const theme = params.get('t') || params.get('theme') || 'dark';
  if (theme !== 'dark' && theme !== 'light') {
    showMessage('Theme must be either "light" or "dark".');
    return;
  }

  let perLine = parseInt(params.get('perline') || ICONS_PER_LINE_DEFAULT, 10);
  if (isNaN(perLine) || perLine < 1 || perLine > 50) {
    showMessage('Icons per line must be a number between 1 and 50.');
    return;
  }

  // Load the manifest (list of filenames actually present in icons/).
  let files;
  try {
    const res = await fetch('./icons/manifest.json');
    if (!res.ok) throw new Error(res.statusText);
    files = await res.json();
  } catch (err) {
    showMessage(
      'Could not load icons/manifest.json. Run "node scripts/generate-manifest.js" first.'
    );
    return;
  }

  // Build a lookup: lowercased key (filename without .svg) -> real filename.
  // e.g. "java-dark" -> "Java-Dark.svg", "html" -> "HTML.svg"
  const keyToFile = {};
  for (const file of files) {
    const key = file.replace(/\.svg$/i, '').toLowerCase();
    keyToFile[key] = file;
  }
  const allKeys = Object.keys(keyToFile);

  // Base names, e.g. "java-dark" -> "java"
  const iconNameList = [...new Set(allKeys.map(k => k.split('-')[0]))];

  // Which base names have both a light and dark variant.
  const themedIcons = [
    ...new Set(
      allKeys
        .filter(k => k.endsWith('-light') || k.endsWith('-dark'))
        .map(k => k.split('-')[0])
    ),
  ];

  function resolveName(rawName) {
    const name = rawName.trim().toLowerCase();
    let base = null;

    if (iconNameList.includes(name)) base = name;
    else if (name in shortNames && iconNameList.includes(shortNames[name]))
      base = shortNames[name];

    if (!base) return null;

    const key = themedIcons.includes(base) ? `${base}-${theme}` : base;
    return keyToFile[key] || null;
  }

  const requestedNames =
    iconParam === 'all' ? iconNameList : iconParam.split(',');

  const resolvedFiles = [];
  const unknown = [];
  for (const rawName of requestedNames) {
    const file = resolveName(rawName);
    if (file) resolvedFiles.push(file);
    else unknown.push(rawName.trim());
  }

  if (resolvedFiles.length === 0) {
    showMessage(`No matching icons found for: ${requestedNames.join(', ')}`);
    return;
  }

  // Fetch the raw SVG markup for each resolved file.
  let svgTexts;
  try {
    svgTexts = await Promise.all(
      resolvedFiles.map(async file => {
        const res = await fetch(`./icons/${encodeURIComponent(file)}`);
        if (!res.ok) throw new Error(`Failed to load ${file}`);
        return res.text();
      })
    );
  } catch (err) {
    showMessage(err.message);
    return;
  }

  const svg = generateSvg(svgTexts, perLine);
  app.classList.remove('empty');
  app.innerHTML = svg;

  if (unknown.length) {
    const warning = document.createElement('div');
    warning.style.cssText =
      'font-family: system-ui, sans-serif; color:#888; font-size:12px; margin-top:8px;';
    warning.textContent = `Unrecognized: ${unknown.join(', ')}`;
    app.appendChild(warning);
  }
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
        <g transform="translate(${(index % perLine) * 300}, ${
          Math.floor(index / perLine) * 300
        })">
          ${i}
        </g>
        `
      )
      .join(' ')}
  </svg>
  `;
}

main();