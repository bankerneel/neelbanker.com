import { companies, destination, kinds, type Place } from '@/lib/city'

export function IndexList({places}:{places:Place[]}) {
  return <section id="index" tabIndex={-1}>
    <h2>The index</h2>
    <ol>{places.map(p=><li key={p.slug} id={'row-'+p.slug} data-company={p.company}
      data-tags={p.kinds.join(' ')} data-search={[p.name,p.description,...p.stack,companies[p.company],p.company].join(' ')}>
      <span>{p.number}</span>
      <a {...destination(p)}>{p.name}</a>
      <span>{p.description}</span>
      <span>{[companies[p.company],p.year].filter(Boolean).join(', ')}</span>
      <span>{p.kinds.map(k=>kinds[k]).join(', ')}</span>
    </li>)}</ol>
  </section>
}
