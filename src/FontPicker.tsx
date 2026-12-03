import {useId,useState,type ComponentPropsWithRef} from 'react';
import {mokFonts,type MokFont} from './fonts';
import './font-picker.css';

export interface FontPickerProps extends Omit<ComponentPropsWithRef<'fieldset'>,'onChange'|'defaultValue'> {
  label?:string;
  fonts?:MokFont[];
  /** Selected font name. */
  value?:string;
  defaultValue?:string;
  onValueChange?:(name:string,font:MokFont)=>void;
}

/** Font cards. Each "Ag" uses its own font, so import the CSS of the fonts shown. */
export function FontPicker({label='Fuente',fonts=Object.values(mokFonts),value,defaultValue=mokFonts.inter.name,onValueChange,className='',...props}:FontPickerProps){
  const name=useId();
  const [internal,setInternal]=useState(defaultValue);
  const selected=value??internal;
  function choose(font:MokFont){
    if(value===undefined)setInternal(font.name);
    onValueChange?.(font.name,font);
  }
  return <fieldset {...props} className={`mk-font-picker ${className}`.trim()}>
    <legend>{label}</legend>
    <div className="mk-font-picker-options">{fonts.map(font=><label className="mk-font-picker-option" key={font.name}>
      <input type="radio" name={name} value={font.name} checked={selected===font.name} aria-label={font.name} onChange={()=>choose(font)}/>
      <span className="mk-font-picker-card">
        <span className="mk-font-picker-sample" style={{fontFamily:font.family}} aria-hidden="true">Ag</span>
        <span className="mk-font-picker-name">{font.name}</span>
      </span>
    </label>)}</div>
  </fieldset>;
}
