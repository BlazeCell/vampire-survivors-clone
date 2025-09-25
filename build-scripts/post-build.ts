import fs from 'fs';

const pathBasePackageJson = 'package.json';
const pathBaseMainElectron = 'main-electron.js';

const pathBuildPackageJson = 'build/package.json';
const pathBuildMainElectron = 'build/main-electron.js';
const pathBuildIndexHtml = 'build/index.html';
const pathBuildStaticCss = 'build/static/css/main.64f6794d.css';

{
  console.log(`[post-build] extracting values from "${pathBasePackageJson}"...`);
  const text = fs.readFileSync(pathBasePackageJson, { encoding: 'utf8' });
  const {
    name,
    productName,
    author,
    description,
    version,
    type,
    main,
  } = JSON.parse(text);
  const vals = {
    name,
    productName,
    author,
    description,
    version,
    type,
    main,
  };
  fs.writeFileSync(pathBuildPackageJson, JSON.stringify(vals, null, 2), { flush: true });
  console.log(`[post-build] values written to "${pathBuildPackageJson}"`);
}

{
  console.log(`[post-build] extracting code from "${pathBaseMainElectron}"...`);
  let text = fs.readFileSync(pathBaseMainElectron, { encoding: 'utf8' });
  text = text.replaceAll('/build/index.html', '/index.html');
  fs.writeFileSync(pathBuildMainElectron, text, { flush: true });
  console.log(`[post-build] code written to "${pathBuildMainElectron}"`);
}

{
  console.log(`[post-build] adjusting relative paths in "${pathBuildIndexHtml}"...`);
  let text = fs.readFileSync(pathBuildIndexHtml, { encoding: 'utf8' });
  text = text.replaceAll('/static/', './static/');
  fs.writeFileSync(pathBuildIndexHtml, text, { flush: true });
  console.log(`[post-build] adjustments written to "${pathBuildIndexHtml}"`);
}

{
  console.log(`[post-build] adjusting relative paths in "${pathBuildStaticCss}"...`);
  let text = fs.readFileSync(pathBuildStaticCss, { encoding: 'utf8' });
  text = text.replaceAll('url(/static/media/', 'url(../media/');
  fs.writeFileSync(pathBuildStaticCss, text, { flush: true });
  console.log(`[post-build] adjustments written to "${pathBuildStaticCss}"`);
}