/** Pages that open with a sky. The header lies over it until somebody scrolls. */
const skies=new Set(['/','/about','/team','/contact','/download','/documentation','/blog']);
export const hasSky=(path:string)=>skies.has(path);
