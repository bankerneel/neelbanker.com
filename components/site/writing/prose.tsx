import type { ComponentProps, ReactNode } from 'react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { headingId } from '@/lib/project-sections'
import remarkGfm from 'remark-gfm'

const components = {
  table: (props:ComponentProps<'table'>) => <div className="table-wrap"><small>Scroll sideways if the table is wider than the page.</small><div role="region" aria-label="Table" tabIndex={0}><table {...props}/></div></div>,
  Callout: ({type='note',title,children}:{type?:'note'|'tip'|'warning';title?:string;children:ReactNode}) =>
    <aside data-kind={type}><strong>{title || type}</strong>{children}</aside>,
  pre: ({children}:ComponentProps<'pre'>) => {
    const language=(children as {props?:{className?:string}})?.props?.className?.replace(/^language-/,'')
    return <div className="ln-code"><div>{language || 'Code'}<button hidden aria-live="polite">Copy</button></div>
      <pre tabIndex={0}>{children}</pre></div>
  },
}
export function Prose({body,section}:{body:string;section:string}){
  const used=new Set<string>()
  function Heading({children}:ComponentProps<'h3'>){
    const text=String(children)
    const id=section+'-'+headingId(text,used)
    return <h3 id={id}>{children} <a href={'#'+id} aria-label={'Link to '+text}>#</a></h3>
  }
  return <div className="ln-full"><MDXRemote source={body} components={{...components,h3:Heading}} options={{mdxOptions:{remarkPlugins:[remarkGfm]}}}/></div>
}
