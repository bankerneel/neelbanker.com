import { compileMDX } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import { companies, city, quarter, roles, type Place } from '@/lib/city'
import { getProjectBySlug } from '@/lib/mdx'
import { splitSections } from '@/lib/project-sections'
import { ObjectSign } from './objects'
import { House } from './map'

export function projectTitle(place:Place, title:string){
  const name=(place.company==='tech-alchemy'?'Project ':'')+place.name
  return {name, description:title.replace(/^.*?(?: — |: )/,'')}
}

function finish(name:string){
  if(/^(Problem|Scope)$/.test(name)) return 'problem'
  if(/^(Approach|Methodology|Use Cases|.*Research)/.test(name)) return 'plan'
  if(/^(Outcome|Decision)$/.test(name)) return 'whole'
  if(name==='Lessons') return 'shelf'
  return 'parts'
}

function Street({place, neighbours}:{place:Place;neighbours:Place[]}){
  return <section className="rm-street">
    <h2>Next door</h2>
    <div>{neighbours.map(p=><House key={p.slug} place={p}/>)}</div>
    <a className="btn" href={'/projects#'+place.slug}>Back to the map</a>
    <p>Have something like this to build? <a className="more" href="/work-with-me">Work with me</a></p>
  </section>
}

export async function Building(slug:string){
  const places=city()
  const place=places.find(p=>p.slug===slug)!
  const same=places.filter(p=>p.street===place.street)
  const index=same.indexOf(place)
  const neighbours=[same[(index+same.length-1)%same.length],same[(index+1)%same.length]]
  const project=getProjectBySlug(slug)
  const {name,description}=projectTitle(place, project.title)
  const company=companies[place.company]
  const links=[...(project.links??[])]
  if(project.caseStudy) links.push({label:'Case study',href:project.caseStudy})
  const sections=splitSections(project.content)
  const rooms=await Promise.all(sections.map(async ({name,body},i)=>{
    // These stories are Markdown. Literal comparisons such as <50ms must stay text.
    const {content}=await compileMDX({
      source:body, options:{mdxOptions:{format:'md',remarkPlugins:[remarkGfm]}},
      components:{
        pre: props=><pre {...props} tabIndex={0}/>,
        table: props=><div className="rm-scroll" tabIndex={0}><table {...props}/></div>,
      },
    })
    const n=sections.length-i-1
    return {name,content,number:n?String(n):'Ground',id:'floor-'+n}
  }))
  return <main className="rm-house" data-company={place.company}>
    <div className="rm-roof">
      <div className="rm-title">
        <a className="more" href={'/projects#'+slug}>The map</a>
        <p className="rm-address">{place.number}, {place.street}{place.street===quarter?'':' street'}, {company}</p>
        <h1>{name}</h1>
        <p className="rm-description">{description}</p>
        <p>{project.excerpt}</p>
        <ul className="rm-facts">{[company,roles[place.company],place.year,project.chain].filter(Boolean).map(f=><li key={f}>{f}</li>)}</ul>
        <ul className="rm-stack">{project.stack.map(s=><li key={s}>{s}</li>)}</ul>
        {links.map(link=><a key={link.href} className="btn" href={link.href} target="_blank" rel="noopener">{link.label}</a>)}
      </div>
      <div className="rm-sign"><ObjectSign name={place.sign!}/></div>
      <nav className="rm-directory" aria-label="Lift">
        {rooms.map(r=><a href={'#'+r.id} key={r.id}><b>{r.number}</b>{r.name}</a>)}
      </nav>
    </div>
    <div className="rm-tower">
      <div className="rm-shaft" aria-hidden="true"><div className="rm-car"><b>{rooms[0].number}</b><span>{rooms[0].name}</span></div></div>
      <div className="rm-rooms">
        {rooms.map(r=><section className="rm-room" id={r.id} key={r.id} data-floor={r.number}>
          <div className="rm-back">
            <div className="rm-story">
              <h2>{r.name}</h2>
              {r.content}
            </div>
            <div className="rm-display" aria-hidden="true" data-finish={finish(r.name)}>
              <div><ObjectSign name={place.sign!}/></div>
            </div>
          </div>
        </section>)}
      </div>
    </div>
    <Street place={place} neighbours={neighbours}/>
  </main>
}
