import type {HTMLAttributes} from 'react'; import {cn} from '../../lib/utils'; export function Card(p:HTMLAttributes<HTMLDivElement>){return <div {...p} className={cn('card',p.className)}/>}
