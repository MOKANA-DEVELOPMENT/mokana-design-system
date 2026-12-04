import {createContext} from 'react';
import type {MokFont} from './fonts';

/** Preview font of the documentation site; it is not persisted. */
export const SiteFontContext=createContext<{font?:MokFont;setFont:(font?:MokFont)=>void}>({setFont:()=>{}});
