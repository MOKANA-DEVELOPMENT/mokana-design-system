import {useState} from 'react';
import {CodeBlock} from './CodeComponents';
import {Button,Select} from './components';
import {Input} from './Input';
import {Table,type Column} from './Table';
import {TableEmpty,TableFrame} from './TableFrame';
import './table-frame-page.css';

type Ticket={subject:string;status:string};
const tickets:Ticket[]=[{subject:'No carga el reporte',status:'Abierto'},{subject:'Error al invitar',status:'Cerrado'}];
const columns:Column<Ticket>[]=[{key:'subject',header:'Asunto',render:row=>row.subject},{key:'status',header:'Estado',render:row=>row.status}];
const states=['Todos','Abierto','Cerrado'].map(label=>({value:label,label}));

const code=`<TableFrame
  title="Tickets"
  count={{value: 2, label: '2 registros'}}
  actions={<Button>Nuevo ticket</Button>}
  toolbar={<>
    <Input search aria-label="Buscar en el asunto" placeholder="Buscar en el asunto" />
    <Select labelPlacement="inside" label="Estado" options={states} />
  </>}
>
  <Table caption="Lista de tickets" columns={columns} rows={rows} rowKey={row => row.id} />
</TableFrame>`;
const emptyCode=`<TableFrame title="Gastos" hideTitle actions={<Button>Registrar gasto</Button>}>
  <Table caption="Lista de gastos" columns={columns} rows={[]} rowKey={row => row.id}
    empty={<TableEmpty title="Aún no hay gastos" description="Registra el primero para verlo aquí."
      action={<Button size="sm" variant="secondary">Registrar el primero</Button>} />} />
</TableFrame>`;

export function TableFramePage(){
  const [query,setQuery]=useState(''),[state,setState]=useState('Todos');
  const rows=tickets.filter(row=>(state==='Todos'||row.status===state)&&row.subject.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  return <article className="mk-docs-component-page">
    <header><p className="mk-eyebrow">COMPONENTE</p><h1>Table Frame</h1><p>El marco de una tabla de trabajo: qué lista es, cuántos registros tiene, su acción principal y sus filtros.</p></header>
    <section id="completo" className="mk-stack mk-frame-doc-section"><h2><a href="#completo">Con título y filtros</a></h2>
      <p>Los filtros muestran la etiqueta dentro del control con labelPlacement=&quot;inside&quot;.</p>
      <TableFrame title="Tickets" count={{value:rows.length,label:`${rows.length} registros`}} actions={<Button>Nuevo ticket</Button>}
        toolbar={<><Input search aria-label="Buscar en el asunto" placeholder="Buscar en el asunto" value={query} onChange={event=>setQuery(event.target.value)}/><Select labelPlacement="inside" label="Estado" options={states} value={state} onChange={event=>setState(event.target.value)}/></>}>
        <Table caption="Lista de tickets" columns={columns} rows={rows} rowKey={row=>row.subject} empty={<TableEmpty title="Sin resultados" description="Cambia la búsqueda o el estado."/>}/>
      </TableFrame>
      <CodeBlock code={code}/>
    </section>
    <section id="vacio" className="mk-stack mk-frame-doc-section"><h2><a href="#vacio">Sin título repetido y vacío</a></h2>
      <p>Usa hideTitle cuando la página o la pestaña ya nombran la lista. title sigue nombrando la región.</p>
      <TableFrame title="Gastos" hideTitle actions={<Button>Registrar gasto</Button>}>
        <Table caption="Lista de gastos" columns={columns} rows={[]} rowKey={row=>row.subject} empty={<TableEmpty title="Aún no hay gastos" description="Registra el primero para verlo aquí." action={<Button size="sm" variant="secondary">Registrar el primero</Button>}/>}/>
      </TableFrame>
      <CodeBlock code={emptyCode}/>
    </section>
  </article>;
}
