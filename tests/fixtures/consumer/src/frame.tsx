import {createRoot} from 'react-dom/client';
import {Button,Input,Select,Table,TableEmpty,TableFrame} from '@mokanadev/design-system';
import '@mokanadev/design-system/styles.css';
import '@mokanadev/design-system/fonts.css';

const options=[{value:'all',label:'Todos'},{value:'open',label:'Abiertos'}];
const columns=[{key:'name',header:'Asunto',render:(row:{name:string})=>row.name}];
const theme=new URLSearchParams(location.search).get('theme')==='dark'?'dark':'light';

createRoot(document.getElementById('root')!).render(<main className="mk" data-theme={theme} style={{display:'grid',gap:24,padding:16,background:'var(--background)'}}>
  <h1>Marcos</h1>
  <TableFrame title="Tickets" count={{value:1,label:'1 registro'}} description="Solicitudes de las apps." actions={<Button>Nuevo ticket</Button>}
    toolbar={<>
      <Input search aria-label="Buscar en el asunto" placeholder="Buscar en el asunto"/>
      <Select labelPlacement="inside" label="Estado" options={options}/>
      <Select labelPlacement="inside" label="Responsable" options={options} error="Elige otro."/>
    </>}>
    <Table caption="Lista de tickets" columns={columns} rows={[{name:'No carga'}]} rowKey={row=>row.name}/>
  </TableFrame>
  <TableFrame title="Gastos" hideTitle count={{value:0,label:'0 registros'}} actions={<Button>Registrar gasto</Button>}>
    <Table caption="Lista de gastos" columns={columns} rows={[]} rowKey={row=>row.name}
      empty={<TableEmpty title="Aún no hay gastos" description="Registra el primero." action={<Button size="sm" variant="secondary">Registrar el primero</Button>}/>}/>
  </TableFrame>
  <div style={{display:'flex',gap:8}}><Select label="Suelto" options={options}/><Button>Al lado</Button></div>
</main>);
