import type {ComponentPropsWithRef,ReactNode} from 'react';
import {Badge} from './components';
import './table-frame.css';

export interface TableFrameCount {
  value:number;
  /** There are more rows than `value`; shows "value+". */
  more?:boolean;
  /** Complete sentence for screen readers, for example "25 registros". */
  label:string;
}

export interface TableFrameProps extends Omit<ComponentPropsWithRef<'section'>,'title'> {
  /** Names the region; visible in the header unless `hideTitle`. */
  title:string;
  count?:TableFrameCount;
  description?:ReactNode;
  /** Primary action of the list, and at most one secondary. */
  actions?:ReactNode;
  /** Search and filters, in one wrapping row. */
  toolbar?:ReactNode;
  /** Use when the title repeats the page or tab: no header, actions move to the toolbar. */
  hideTitle?:boolean;
}

/** Frame for a working table: title, count, action, filters, table and its footer. */
export function TableFrame({title,count,description,actions,toolbar,hideTitle=false,className='',children,...props}:TableFrameProps){
  const barActions=hideTitle&&actions;
  return <section {...props} className={`mk-work-table ${className}`.trim()} aria-label={title} data-slot="work-table">
    {!hideTitle&&<header className="mk-work-table-head">
      <div className="mk-work-table-heading">
        <div className="mk-work-table-title">
          <span aria-hidden="true">{title}</span>
          {count&&<><Badge size="sm" subtle icon={false} aria-hidden="true">{count.more?`${count.value}+`:count.value}</Badge><span className="mk-sr-only">{count.label}</span></>}
        </div>
        {description&&<p>{description}</p>}
      </div>
      {actions&&<div className="mk-work-table-actions">{actions}</div>}
    </header>}
    {(toolbar||barActions)&&<div className="mk-work-table-toolbar">{toolbar}{barActions&&<div className="mk-work-table-actions">{actions}</div>}</div>}
    {children}
  </section>;
}

export interface TableEmptyProps {
  title:string;
  description?:ReactNode;
  action?:ReactNode;
}

/** Content for a table's `empty`: what happened and what to do next. */
export function TableEmpty({title,description,action}:TableEmptyProps){
  return <div className="mk-table-empty"><strong>{title}</strong>{description&&<span>{description}</span>}{action}</div>;
}
