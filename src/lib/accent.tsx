import type { ComponentType, ReactNode } from 'react';

/** "Every kind of *occasion*" -> Every kind of <Accent>occasion</Accent>. Stars mark the coloured words (set in the admin). */
export function withAccent(text: string, Accent: ComponentType<{ children: ReactNode }>): ReactNode {
  return text.split(/(\*[^*]+\*)/).map((part, k) =>
    part.length > 2 && part.startsWith('*') && part.endsWith('*') ? <Accent key={k}>{part.slice(1, -1)}</Accent> : part,
  );
}
