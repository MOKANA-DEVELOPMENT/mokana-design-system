import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const dist=new URL('../dist/',import.meta.url);
const destination=new URL('fonts/',dist);
fs.mkdirSync(destination,{recursive:true});

/** Copies the WOFF2 subsets of one family and returns its CSS pointing at `prefix`. */
function copyFont(name,prefix){
  const source=path.dirname(require.resolve(`@fontsource-variable/${name}`));
  const css=fs.readFileSync(path.join(source,'index.css'),'utf8').replace(/url\(\.\/files\/([^\s)]+)\)/g,(_,file)=>{
    fs.copyFileSync(path.join(source,'files',file),new URL(file,destination));
    return `url(${prefix}${file})`;
  });
  return {css,license:path.join(source,'LICENSE')};
}

// fonts.css keeps its original location and content: Inter.
const inter=copyFont('inter','./fonts/');
fs.copyFileSync(inter.license,new URL('OFL.txt',destination));
fs.writeFileSync(new URL('fonts.css',dist),'/* Optional Inter subsets; unicode-range selects the files to download. */\n'+inter.css);

const families=['inter','figtree','hanken-grotesk','geist','dm-sans','public-sans'];
for(const name of families){
  const {css,license}=copyFont(name,'./');
  fs.copyFileSync(license,new URL(`${name}-OFL.txt`,destination));
  fs.writeFileSync(new URL(`${name}.css`,destination),css);
}
console.log(`Built optional fonts.css, ${families.length} font files and cacheable WOFF2 subsets.`);
