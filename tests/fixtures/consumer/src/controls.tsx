import {createRoot} from 'react-dom/client';
import {AddressInput,Button,ButtonLink,ClearableInput,Combobox,DestructiveConfirmationInput,Input,InputFile,MultiSelect,SearchInput,Select} from '@mokanadev/design-system';
import '@mokanadev/design-system/styles.css';
import '@mokanadev/design-system/fonts.css';

const options=[{value:'a',label:'Opción A'},{value:'b',label:'Opción B'}];
createRoot(document.getElementById('root')!).render(<main className="mk" style={{display:'grid',gap:16,padding:16,maxWidth:420}}>
  {(['sm','md','lg'] as const).map(size=><section key={size} data-size={size} style={{display:'grid',gap:8}}>
    <Input size={size} label={`Texto ${size}`}/>
    <SearchInput size={size} aria-label={`Buscar ${size}`}/>
    <InputFile size={size} aria-label={`Archivo ${size}`}/>
    <Button size={size}>Guardar</Button>
    <ButtonLink size={size} href="#">Abrir</ButtonLink>
    <Button size={size} svgOnly prefix="plus" aria-label={`Añadir ${size}`}/>
  </section>)}
  <section data-size="md" data-testid="fields" style={{display:'grid',gap:8}}>
    <Input label="Con error" error="Revisa el valor."/>
    <Select label="Lista" options={options}/>
    <Combobox label="Combinado" options={['Uno','Dos']}/>
    <ClearableInput label="Limpiable" defaultValue="texto"/>
    <MultiSelect label="Varias" options={options}/>
    <AddressInput/>
    <DestructiveConfirmationInput value="" verificationPhrase="borrar" onChange={()=>{}}/>
  </section>
  <section data-testid="shapes" style={{display:'flex',gap:8}}><Button shape="pill">Píldora</Button><Button shape="circle" svgOnly prefix="plus" aria-label="Círculo"/></section>
</main>);
