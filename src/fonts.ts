import type {CSSProperties} from 'react';

export interface MokFont {
  /** Display name, also used as the value of FontPicker. */
  name:string;
  /** Complete CSS font-family value. */
  family:string;
}

const font=(name:string):MokFont=>({name,family:`"${name} Variable", sans-serif`});

/** Official fonts. Import the matching file from `fonts/` to download it. */
export const mokFonts={
  inter:font('Inter'),
  figtree:font('Figtree'),
  hankenGrotesk:font('Hanken Grotesk'),
  geist:font('Geist'),
  dmSans:font('DM Sans'),
  publicSans:font('Public Sans'),
};

export function fontVariables(font?:MokFont):CSSProperties {
  if(!font)return {};
  return Object.fromEntries(['primary','secondary','display','heading','body'].map(role=>[`--font-${role}`,font.family]));
}
