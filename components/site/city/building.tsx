import { compileMDX } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import { companies, city, quarter, roles, type Place } from '@/lib/city'
import { getProjectBySlug } from '@/lib/mdx'
import { splitSections } from '@/lib/project-sections'
import { ObjectSign } from './objects'
import { House } from './map'
import { postsUnder } from './geometry'

export function projectTitle(place:Place, title:string){
  const name=(place.company==='tech-alchemy'?'Project ':'')+place.name
  return {name, description:title.slice(title.indexOf(': ') + 2)}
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
    <div className="rm-block" role="region" aria-label="Buildings on this street" tabIndex={0}>{neighbours.map(p=><House here={p.slug===place.slug} key={p.slug} place={p}/>)}</div>
    <a className="btn" href={'/projects#'+place.slug}>Back to the map</a>
    <p>Have something like this to build? <a className="more" href="/work-with-me">Work with me</a></p>
  </section>
}

export async function Building(slug:string){
  const places=city()
  const place=places.find(p=>p.slug===slug)!
  const same=places.filter(p=>p.street===place.street)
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
        table: props=><div className="table-wrap"><small>Scroll sideways if the table is wider than the page.</small><div className="rm-scroll" role="region" aria-label="Table" tabIndex={0}><table {...props}/></div></div>,
      },
    })
    const n=sections.length-i-1
    return {name,content,short:body.trim().split(/\s+/).length<60,number:n?String(n):'Ground',id:'floor-'+n}
  }))
  return <main id="content" tabIndex={-1} className="rm-house" data-company={place.company}>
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
      <div className="rm-sign"><ObjectSign name={place.sign!} posts={postsUnder(place.name)}/></div>
      <nav className="rm-directory" aria-label="Lift">
        {rooms.map(r=><a href={'#'+r.id} key={r.id}><b>{r.number}</b>{r.name}</a>)}
      </nav>
    </div>
    <div className="rm-tower">
      <div className="rm-shaft" aria-hidden="true"><div className="rm-car"><b>{rooms[0].number}</b><span>{rooms[0].name}</span></div></div>
      <div className="rm-rooms">
        {rooms.map(r=><section className="rm-room" id={r.id} key={r.id} data-floor={r.number}>
          <div className="rm-back">
            <div className="rm-story" data-short={r.short}>
              <h2>{r.name}</h2>
              {r.content}
            </div>
            <div className="rm-setting" aria-hidden="true">
            <div className="rm-display" aria-hidden="true" data-finish={finish(r.name)}>
              <div><ObjectSign name={place.sign!}/></div>
            </div>
            <Furniture finish={finish(r.name)}/>
            </div>
          </div>
        </section>)}
      </div>
    </div>
    <Street place={place} neighbours={same}/>
  </main>
}

function Furniture({finish}:{finish:string}){
  return <svg className="rm-furniture" viewBox="0 0 320 110" fill="var(--wall)" stroke="var(--rim)" strokeWidth="4" strokeLinejoin="round">
    {finish==='problem'?<>
      <path d="M30 3H290V108H30Z"/>
      <path fill="var(--crate)" d="M42 14H278V96H42ZM42 14L278 96M42 96L278 14"/>
      <path d="M42 14L278 96M42 96L278 14" stroke="var(--wall)" strokeWidth="9"/>
    </>:finish==='plan'?<>
      <path d="M68 10H94L59 108H32ZM226 10H252L288 108H261ZM94 53H226V65H94Z"/>
      <path fill="var(--metal)" d="M10 2H310V18H10Z"/>
    </>:finish==='parts'?<>
      <path d="M19 13H301V108H279V45H41V108H19Z"/>
      <path fill="var(--metal)" d="M4 3H316V20H4ZM56 23H158V76H56ZM67 49H148M95 35H117M95 61H117"/>
      <path stroke="var(--ink)" d="M194 58V91M222 58V91M250 58V91M186 52V64H202V52M214 52V64H230V52M242 52V64H258V52"/>
    </>:finish==='whole'?<>
      <path d="M70 7H250V98H70Z"/>
      <path fill="var(--metal)" d="M44 2H276V15H44ZM44 95H276V108H44ZM127 36H193V69H127Z"/>
    </>:<path d="M3 3H153V108H139V53H17V108H3ZM17 39H139V20H17Z"/>}
  </svg>
}
