import {useContext} from 'react';
import {CodeBlock} from './CodeComponents';
import {FontPicker} from './FontPicker';
import {mokFonts} from './fonts';
import {SiteFontContext} from './site-font';
import './font-picker-page.css';

const entries=Object.entries(mokFonts);
const fileName=(name:string)=>name.toLowerCase().replaceAll(' ','-');

export function FontPickerPage(){
  const {font,setFont}=useContext(SiteFontContext);
  const [key,selected]=entries.find(([,item])=>item.name===font?.name)??entries[0];
  const code=`import {MokProvider, mokFonts} from '@mokanadev/design-system';
import '@mokanadev/design-system/styles.css';
import '@mokanadev/design-system/fonts/${fileName(selected.name)}.css';

<MokProvider font={mokFonts.${key}}>
  <App />
</MokProvider>`;
  const own=`const miFuente = {name: 'Mi fuente', family: '"Mi Fuente", sans-serif'};

<MokProvider font={miFuente}>
  <App />
</MokProvider>`;
  return <article className="mk-docs-component-page">
    <header><p className="mk-eyebrow">COMPONENTE</p><h1>Font Picker</h1><p>Prueba cómo se ve MOK con otra fuente antes de fijarla en un producto.</p></header>
    <section id="probar" className="mk-stack mk-font-doc-section"><h2><a href="#probar">Probar una fuente</a></h2>
      <p>La fuente elegida se aplica a toda esta documentación para que recorras los componentes. Es solo una vista previa: al recargar vuelve Inter.</p>
      <FontPicker value={selected.name} onValueChange={(_,next)=>setFont(next)}/>
    </section>
    <section id="producto" className="mk-stack mk-font-doc-section"><h2><a href="#producto">Usarla en un producto</a></h2>
      <p>La fuente se fija una vez, en la raíz de la aplicación. Importa solo el archivo de la fuente que uses.</p>
      <CodeBlock code={code}/>
    </section>
    <section id="propia" className="mk-stack mk-font-doc-section"><h2><a href="#propia">Una fuente propia</a></h2>
      <p>family es el valor completo de font-family. La aplicación carga los archivos de la fuente.</p>
      <CodeBlock code={own}/>
    </section>
  </article>;
}
