import {useState,type CSSProperties} from 'react';
import {createRoot} from 'react-dom/client';
import {Button,FontPicker,MokProvider,Modal,mokFonts} from '@mokanadev/design-system';
import '@mokanadev/design-system/styles.css';
import '@mokanadev/design-system/fonts/geist.css';

function GeistProduct(){
  const [open,setOpen]=useState(false);
  const [chosen,setChosen]=useState('');
  return <MokProvider id="geist" font={mokFonts.geist} storageKey={null} enableToasts={false}>
    <h1>Producto con Geist</h1>
    <Button onClick={()=>setOpen(true)}>Abrir diálogo</Button>
    <Modal open={open} onClose={()=>setOpen(false)} title="Diálogo del producto"><p>Contenido</p></Modal>
    <FontPicker label="Primera" onValueChange={(name,font)=>setChosen(`${name}|${font.family}`)}/>
    <output aria-label="Elegida">{chosen}</output>
    <FontPicker label="Segunda" value="No existe"/>
    <MokProvider id="nested-provider" storageKey={null} enableToasts={false}><p>Proveedor anidado</p></MokProvider>
    <div className="mk" id="nested"><p>Ámbito anidado</p></div>
  </MokProvider>;
}

createRoot(document.getElementById('root')!).render(<main>
  <GeistProduct/>
  <MokProvider id="plain" storageKey={null} enableToasts={false}><Button>Sin fuente</Button></MokProvider>
  <MokProvider id="custom" font={{name:'Propia',family:'"No Cargada", sans-serif'}} storageKey={null} enableToasts={false}><Button>Fuente propia</Button></MokProvider>
  <MokProvider id="override" font={mokFonts.geist} style={{'--font-body':'monospace'} as CSSProperties} storageKey={null} enableToasts={false}><p>Estilo del consumidor</p></MokProvider>
</main>);
