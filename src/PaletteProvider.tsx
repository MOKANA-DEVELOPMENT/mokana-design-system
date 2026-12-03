import type {ComponentPropsWithRef,CSSProperties} from 'react';
import {useTheme} from './ThemeSwitcher';
import {mokPalette,type Palette} from './palette';
import {fontVariables,type MokFont} from './fonts';

export interface PaletteProviderProps extends ComponentPropsWithRef<'div'> {
  palette?:Palette;
  /** Product font. Without it, no font variable is written. */
  font?:MokFont;
}
/** Place inside ThemeProvider; scopes product colors and font to this tree, including dialogs. */
export function PaletteProvider({palette=mokPalette,font,children,className='',style,...props}:PaletteProviderProps){
  const {resolvedTheme}=useTheme();
  const colors=Object.fromEntries(Object.entries(palette[resolvedTheme]).map(([name,value])=>[`--${name}`,value]));
  return <div {...props} className={`mk ${className}`.trim()} data-theme={resolvedTheme} data-mk-font={font?.name} style={{...colors,...fontVariables(font),...style} as CSSProperties}>{children}</div>;
}
