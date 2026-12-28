// Orthographic camera, in a 600 × 440 drawing. Local +z points out of the drawer.
export const thickness = 32
const stops = [
  {x:375, y:166, zoom:.85, pitch:24, yaw:33, gap:1, drawer:0},
  {x:346, y:155, zoom:1.01, pitch:31, yaw:24, gap:1, drawer:156},
  {x:289, y:211, zoom:.91, pitch:17, yaw:32, gap:33, drawer:0},
  {x:294, y:183, zoom:1.2, pitch:18, yaw:39, gap:1, drawer:0},
]

export function pose(t:number) {
  const position = Math.max(0,Math.min(3,t))
  const i = Math.min(2, Math.floor(position))
  const u = position-i
  const blend = u*u*(3-2*u)
  const mix = (key:keyof typeof stops[number]) => stops[i][key]*(1-blend)+stops[i+1][key]*blend
  const gap = mix('gap')
  return {
    x:mix('x'), y:mix('y'), zoom:mix('zoom'), pitch:mix('pitch'), yaw:mix('yaw'),
    plates:Array.from({length:6},(_,index) => ({
      y:(index-2.5)*(thickness+gap), z:index===4 ? mix('drawer') : 0,
    })),
    scenes:stops.map((_,index) => Math.max(0,1-Math.abs(index-position)*2)),
  }
}

export function camera(p:ReturnType<typeof pose>, turn=0) {
  return `translate(${p.x}em,${p.y}em) scale(${p.zoom}) rotateX(${-p.pitch}deg) rotateY(${-p.yaw+turn}deg)`
}
export function plate({y,z}:{y:number,z:number}) {
  return `translate3d(0,${y}em,${z}em)`
}

// The call occupies y=35..370 including the ringing handset. Ease back to
// the full 440 units before the other scenes enter. The panel rises by offset.
export function fitArt(width:number, height:number, offset:number) {
  const intro = Math.min(1,offset/180)
  const scale = Math.min(width/600, Math.max(0,height-offset)/(440-70*intro))
  return {scale, shift: -offset/2 + 15*intro*scale}
}

export function project(p:ReturnType<typeof pose>, x:number, y:number, z:number) {
  const yaw = p.yaw*Math.PI/180, pitch = p.pitch*Math.PI/180
  const u = x*Math.cos(yaw)-z*Math.sin(yaw)
  const v = y*Math.cos(pitch)+(x*Math.sin(yaw)+z*Math.cos(yaw))*Math.sin(pitch)
  return [p.x+u*p.zoom,p.y+v*p.zoom]
}
