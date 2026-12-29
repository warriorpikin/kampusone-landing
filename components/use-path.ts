"use client";
import {usePathname} from 'next/navigation';
/** The path of the page. When the host refreshes the home page by itself, it hands it over as "/index". */
export function usePath(){const path=usePathname();return !path||path==='/index'?'/':path;}
