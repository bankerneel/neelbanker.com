import { companies, kinds } from '@/lib/city'

function Group({label, field, options}: {label:string; field:string; options:Record<string,string>}) {
  return <div role="group" aria-label={label}><strong>{label}</strong>
    {Object.entries(options).map(([value,text]) =>
      <button key={value} type="button" data-field={field} value={value} aria-pressed={!value}>{text}</button>)}
  </div>
}

export function FindBar() {
  return <div className="ct-find" hidden role="search">
    <input type="search" placeholder="Find a project" aria-label="Find a project"/>
    <button type="button" aria-controls="ct-options" aria-expanded="false">Filter</button>
    <div id="ct-options">
      <Group label="Who for" field="for" options={{'':'Everyone', ...companies}}/>
      <Group label="What kind" field="kind" options={{'':'Everything', ...kinds}}/>
    </div>
    <output aria-live="polite"/>
    <button type="button" className="ct-clear" hidden>Clear</button>
    <p hidden>Nothing matches yet. Try a shorter search or clear a filter.</p>
  </div>
}
