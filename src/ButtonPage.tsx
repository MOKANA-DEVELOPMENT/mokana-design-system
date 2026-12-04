import {CodeDisclosure} from './CodeComponents';
import {useState, type ReactNode} from 'react';
import {Button, ButtonLink, CustomButton, type ButtonVariant} from './components';

const variants:{variant:ButtonVariant;label:string}[]=[
  {variant:'primary',label:'Primary'},
  {variant:'secondary',label:'Secondary'},
  {variant:'tertiary',label:'Tertiary'},
  {variant:'outline',label:'Outline'},
  {variant:'ghost',label:'Ghost'},
  {variant:'danger',label:'Danger'},
  {variant:'danger-soft',label:'Danger Soft'},
];
const variantCode=variants.map(({variant,label})=>'<Button variant="'+variant+'">'+label+'</Button>').join('\n');
function Example({id,title,description,code,children}:{id:string;title:string;description:string;code:string;children:ReactNode}){return <section id={id} className="mk-button-example"><h2><a href={'#'+id}>{title}</a></h2><p>{description}</p><div className="mk-button-preview">{children}</div><CodeDisclosure code={code}/></section>;}

export function ButtonPage(){
  const [loading,setLoading]=useState(false);
  const [notice,setNotice]=useState('');
  const [variantNotice,setVariantNotice]=useState('');
  const [clicks,setClicks]=useState(0);
  async function save(){setLoading(true);setNotice('Guardando cambios…');await new Promise(resolve=>setTimeout(resolve,1200));setLoading(false);setNotice('Cambios guardados.');}
  return <article className="mk-docs-component-page"><header><p className="mk-eyebrow">COMPONENTE</p><h1>Button</h1><p>Siete variantes con los colores de MOK para expresar jerarquía, navegación y acciones destructivas.</p></header>

    <Example id="variants" title="Variantes" description="Primary destaca la acción principal; Secondary y Tertiary aportan dos énfasis sobre fondo neutro. Outline dibuja el borde y Ghost deja el fondo libre. Danger y Danger Soft expresan acciones destructivas." code={variantCode}>
      {variants.map(({variant,label})=><Button key={variant} variant={variant} onClick={()=>setVariantNotice(label+' seleccionado.')}>{label}</Button>)}
      {variantNotice&&<span className="mk-button-feedback" role="status">{variantNotice}</span>}
    </Example>
    <Example id="sizes" title="Tamaños" description="Mediano es el tamaño predeterminado. Los tamaños sm/md/lg miden 32/40/48 px desde 768 px y 36/44/48 px en móvil, igual que los campos; texto de 14/14/16 px y peso 500." code={'<Button size="sm">Continuar</Button>\n<Button>Continuar</Button>\n<Button size="lg">Continuar</Button>'}>{(['sm','md','lg'] as const).map(size=><Button key={size} size={size} onClick={()=>setClicks(clicks+1)}>Continuar</Button>)}<span className="mk-button-feedback" role="status">{clicks>0?clicks+' acciones realizadas':''}</span></Example>
    <Example id="comparison" title="Variantes y tamaños" description="Las siete variantes comparten los mismos tamaños, formas y estados." code={variantCode}><div className="mk-button-comparison">{(['sm','md','lg'] as const).map(size=><div key={size}>{variants.map(({variant,label})=><Button key={variant} variant={variant} size={size}>{label}</Button>)}</div>)}</div></Example>
    <Example id="shapes" title="Formas" description="Las esquinas suaves, iguales a las de los campos, son la forma predeterminada; shape=&quot;pill&quot; da la cápsula. Los botones de solo icono necesitan un nombre accesible." code={'<Button>Continuar</Button>\n<Button shape="pill">Continuar</Button>\n<Button shape="square" svgOnly icon="plus" aria-label="Crear proyecto" />\n<Button shape="circle" svgOnly icon="plus" aria-label="Añadir miembro" />'}><Button>Continuar</Button><Button shape="pill">Continuar</Button><Button shape="square" svgOnly icon="plus" aria-label="Crear proyecto"/><Button shape="circle" svgOnly icon="plus" aria-label="Añadir miembro"/></Example>
    <Example id="icons" title="Iconos al inicio y al final" description="El icono acompaña la acción y el texto explica lo que ocurre." code={'<Button prefix="plus">Crear proyecto</Button>\n<Button variant="outline" suffix="arrow">Continuar</Button>\n<Button variant="danger-soft" prefix="trash">Eliminar</Button>'}><Button prefix="plus">Crear proyecto</Button><Button variant="outline" suffix="arrow">Continuar</Button><Button variant="danger-soft" prefix="trash">Eliminar</Button><Button variant="secondary" prefix="search">Buscar proyectos</Button></Example>
    <Example id="rounded" title="Redondeados y sombra" description="La sombra es opcional y usa el tema activo." code={'<Button shape="pill" shadow>Conocer MOK</Button>'}>{(['sm','md','lg'] as const).map(size=><Button key={size} size={size} shape="pill" shadow>Conocer MOK</Button>)}</Example>
    <Example id="loading" title="Carga" description="Durante una operación el botón conserva su foco, anuncia el estado ocupado y bloquea las activaciones repetidas. Prueba Guardar cambios." code={'<Button loading={loading} onClick={save}>Guardar cambios</Button>'}><Button loading={loading} onClick={save}>Guardar cambios</Button>{variants.map(({variant,label})=><Button key={variant} loading variant={variant}>{label}</Button>)}<Button loading svgOnly aria-label="Actualizando proyectos"/><span className="mk-button-feedback" role="status">{notice}</span></Example>
    <Example id="disabled" title="Deshabilitados" description="Deshabilita la acción cuando todavía no puede realizarse y explica el motivo mediante el contexto o un título." code={'<Button disabled title="Completa los campos obligatorios">Guardar proyecto</Button>'}>{(['sm','md','lg'] as const).map(size=><Button key={size} size={size} disabled title="Completa los campos obligatorios">Guardar proyecto</Button>)}</Example>
    <Example id="disabled-variants" title="Variantes deshabilitadas" description="Todas las variantes conservan su jerarquía y expresan que la acción no está disponible." code={'<Button variant="danger" disabled>Danger</Button>'}>{variants.map(({variant,label})=><Button key={variant} variant={variant} disabled title="Acción no disponible en esta demostración">{label}</Button>)}</Example>
    <Example id="link" title="Enlaces" description="ButtonLink admite las mismas siete variantes para navegar con apariencia de botón." code={'<ButtonLink href="/components/avatar" variant="outline">Ver Avatar</ButtonLink>'}>{variants.map(({variant,label})=><ButtonLink key={variant} href="/components/avatar" variant={variant}>{label}</ButtonLink>)}</Example>
    <Example id="custom" title="Personalización" description="CustomButton permite definir fondo, texto y borde en cada estado con los tokens de tu producto." code={'<CustomButton colors={{\n  background: "var(--surface-tertiary)", foreground: "var(--foreground)",\n  border: "var(--border)", hoverBackground: "var(--default)",\n  activeBackground: "var(--default-hover)"\n}}>Conocer el plan</CustomButton>'}><CustomButton prefix="plus" colors={{background:'var(--surface-tertiary)',foreground:'var(--foreground)',border:'var(--border)',hoverBackground:'var(--default)',activeBackground:'var(--default-hover)'}}>Conocer el plan</CustomButton></Example>
    <Example id="legacy" title="Compatibilidad" description="error continúa como alias visual de danger-soft. warning conserva la advertencia de MOK para los usos existentes." code={'<Button variant="error">Error anterior</Button>\n<Button variant="warning">Revisar</Button>'}><Button variant="error">Error anterior</Button><Button variant="warning">Revisar</Button></Example>
    <section className="mk-button-guidelines"><h2>Buenas prácticas</h2><ul><li>Usa una acción principal clara por contexto.</li><li>Secondary usa texto de acento y Tertiary texto neutro sobre el mismo fondo.</li><li>Outline tiene borde visible; Ghost no tiene borde ni fondo en reposo.</li><li>Reserva Danger y Danger Soft para acciones destructivas y acompáñalas de una etiqueta explícita.</li><li>Usa enlaces para navegar y botones para ejecutar acciones.</li><li>Los botones de solo icono necesitan un nombre accesible.</li><li>Indica el motivo de los estados deshabilitados y anuncia las operaciones en curso.</li></ul><a href="#variants">Consultar las variantes de Button</a></section>
  </article>;
}
