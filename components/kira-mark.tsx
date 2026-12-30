import {useId} from 'react';

/** A shared, decorative voice mark for the launcher and the conversation. */
export function KiraMark(){
  const id=useId();
  return <svg aria-hidden="true" focusable="false" width="100%" height="100%" viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id={id+'clay'} x1="15" y1="58" x2="49" y2="5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#773433"/><stop offset=".4" stopColor="#B74728"/>
        <stop offset=".76" stopColor="#DB7046"/><stop offset="1" stopColor="#F0B696"/>
      </linearGradient>
      <radialGradient id={id+'shine'} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(7 24) rotate(-26) scale(44 20)">
        <stop stopColor="#FFCB92" stopOpacity=".88"/><stop offset="1" stopColor="#F18849" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="32" fill={'url(#'+id+'clay)'}/>
    <circle cx="32" cy="32" r="32" fill={'url(#'+id+'shine)'}/>
    <path d="M4 46C20 53 35 39 43 32C51 25 57 24 63 26C66 42 51 64 32 64C18 64 9 56 4 46Z" fill="#6F2437" fillOpacity=".18"/>
    <path d="M15 32V35M23.5 25.5V39M32 17.5V46.5M40.5 23V37.5M49 29V32" stroke="#FFFDF7" strokeWidth="4.8" strokeLinecap="round" transform="rotate(9 32 32)"/>
  </svg>;
}
