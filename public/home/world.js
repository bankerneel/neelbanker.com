/* The world: nested levels, each one screen big (VW x VH), each sitting inside a small rectangle of the level above.
   Everything here is a pure function of the state object handed to draw(). */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function mul(m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; }
  function T(x, y, k) { return [k, 0, 0, k, x, y]; }

  var C = { white: '#ffffff', ink: '#101116', yellow: '#ffda29', red: '#ff5438', green: '#004d3c', mint: '#70f1bf', blue: '#193fff', pink: '#f6b4ed' };
  var THEMES = {
    light: { g: [C.white, C.yellow, C.red, C.green, C.ink, C.pink], t: [C.ink, C.ink, C.ink, C.white, C.white, C.ink], box: C.white, boxT: C.ink, gate: C.ink, gateT: C.white, line: C.ink, own: C.white, ownT: C.ink, people: C.ink },
    dark: { g: ['#0b0c11', '#1b1702', '#2a0c06', '#011d17', '#000000', '#0e1220'], t: ['#f5f4ee', '#ffda29', '#ffb3a3', '#d9fff0', '#ffffff', '#f5f4ee'], box: '#ffe9e4', boxT: C.ink, gate: C.red, gateT: C.ink, line: '#ff9e8c', own: '#e9e8e2', ownT: C.ink, people: '#ffe3fa' }
  };

  var cases=Array.from(document.querySelectorAll('#cases .cs a'),function(a){
    return {link:a,kind:a.parentNode.dataset.kind,n:a.querySelector('b').textContent,line:a.querySelector('span').textContent};
  });
  var ID={hashirai:0,alchemy:1,solu:2,own:3,decision:4,reason:5,record:6,atlas:7,ember:8,herald:9,enclave:10,beacon:11,doc:12,keystone:13,sentinel:14,tokens:15,clean:16};
  function World(measure, edges) {
    var city,failed=false,needsSize=true, cached=null, lastStudy,lastGate,lastSkill,lastVersion,lastC,lastAngle,lastTilt,lastDark,lastN,lastF1,lastF2,lastF3;
    var W = 1290, H = 900, bleed = 0, phone = false, tablet = false, geo = null, theme = THEMES.light, dark = false, ctx = null, dpr = 1;

    /* ---------- layout ---------- */
    function layout(vw, vh, isPhone, hidden) {
      /* the picture runs on under a hidden browser bar; nothing is placed there */
      bleed = hidden || 0;
      cached=null;needsSize=true; W = Math.max(280, vw); H = Math.max(360, vh); phone = isPhone;
      tablet = phone && W >= 600 && window.innerHeight > window.innerWidth;
      var art = phone ? { x: 16, y: H * .49, w: W - 32, h: H * .51 - 16 } : { x: W * .40, y: 84, w: W * .60 - 44, h: H - 128 };
      if (tablet) {
        var top = Math.min(280, H * .34);
        art = { x: W * .06, y: top, w: W * .88, h: H - top - 16 };
      }
      // Words come first. The picture takes what is left below them.
      function below(a, words) {
        var e = phone && edges(words);if (!e) return a;
        var y = Math.max(a.y, e.bottom + 10);return { x: a.x, y: y, w: a.w, h: a.y + a.h - y };
      }
      var steps = below(art, '#system .dv-tx');
      art = below(art, '#work .dv-tx');
      var S = Math.min(art.w, art.h), mx = art.x + (art.w - S) / 2, my = art.y + (art.h - S) / 2;
      geo = { art: art, map: { x: mx, y: my, s: S }, tiles: tiles(mx, my, S) };
      geo.ccs = geo_ccs; geo.solu = geo_solu;
      var stop = measure('stop') || { x: W * .52, y: H * .30, w: Math.max(12, W * .017) };
      var side = stop.w;
      geo.stop = { cx: stop.x + side / 2, cy: stop.y + side / 2, side: side };
      var cw = W > H ? side * W / H : side; geo.c0 = { x: geo.stop.cx - cw / 2, y: geo.stop.cy - cw * H / W / 2, w: cw };
      var t = geo.ccs, iw = Math.min(t.w * .86, t.w * .74 * W / H); geo.c1 = { x: t.x + (t.w - iw) / 2, y: t.y + t.w * .97 - iw * H / W, w: iw, z: t.z1 };
      var s = geo.solu, sw = Math.min(s.w * .9, s.w * .8 * W / H); geo.cOut = { x: s.x + (s.w - sw) / 2, y: s.y + s.w * .96 - sw * H / W, w: sw };
      geo.flow = flow(steps);
      var head = phone && edges('#sentence h1'), lead = phone && edges('.dv-lead');
      geo.lens = head && lead ? { top: head.bottom + 18, bottom: lead.top - 12 } : null;
      var d = measure('door') || { x: W * .74, y: H * .5, w: 44 }; geo.c3 = { x: d.x, y: d.y, w: d.w };
      geo.c2 = { x: geo.flow.door.x, y: geo.flow.door.y, w: geo.flow.door.w };
      /* the giant yes: JetBrains Mono, advance .6em, five characters with the quotes. The eye of the e is known from the font. */
      var fs = Math.min((phone ? W * .94 : W * .9) / 3,H*.35), base = phone ? H * .53 : H * .565; geo.yes = { fs: fs, x: (W - fs * 3) / 2, y: base };
      var ew = fs * .095; geo.c4 = { x: geo.yes.x + fs * (1.2 + .304) - ew / 2, y: base - fs * .388 - ew * H / W / 2, w: ew };
      return geo;
    }
    function tiles(x, y, S) {
      var g = S * .012, q = (S - g) / 2, L = [];
      function add(o) { L.push(o); return o; }
      var d = [
        { n: 'Hashirai', x: x, y: y, c: C.blue, t: C.white }, { n: 'Tech Alchemy', x: x + q + g, y: y, c: C.ink, t: C.white },
        { n: 'SoluLab', x: x, y: y + q + g, c: C.green, t: C.mint }, { n: 'Independent', x: x + q + g, y: y + q + g, c: 'own', t: 'ownT' }];
      d.forEach(function (o) { add({ n: o.n, x: o.x, y: o.y, w: q, h: q, c: o.c, t: o.t, z0: 0, z1: S * .02, base: true }); });
      function p(k, n, u, v, w, c, t, yr, art) { var b = d[k]; return add({ district:k, n: n, x: b.x + q * u, y: b.y + q * v, w: q * w, h: q * w, c: c, t: t, yr: yr, art: art, z0: S * .02, z1: yr ? S * (.02 + .062 * (yr - 2021)) : 0, }); }
      p(0, 'Decision', .05, .18, .39, C.mint, C.ink, 2026, 'fork'); p(0, 'Reason', .56, .18, .39, C.pink, C.ink, 2026, 'talk'); p(0, 'Record', .305, .59, .38, C.white, C.blue, 2026, 'rec');
      p(1, 'Atlas', .05, .16, .43, C.red, C.ink, 2024, 'shake'); p(1, 'Ember', .52, .16, .43, C.yellow, C.ink, 2024, 'layers');
      p(1, 'Herald', .05, .635, .28, C.pink, C.ink, 2026, 'gate'); p(1, 'Enclave', .36, .635, .28, C.mint, C.ink, 2025, 'closed'); p(1, 'Beacon', .67, .635, .28, C.blue, C.white, 2025, 'match');
      geo_solu = p(ID.solu,cases[0].n,.025,.15,.469,C.mint,C.green,2023,'versions');
      geo_solu.h=q*.267;geo_solu.study=0;geo_solu.order=0;
      p(3, 'Keystone', .07, .15, .4, C.blue, C.white, 2025, 'hash'); p(3, 'Sentinel', .53, .15, .4, C.ink, C.white, 2025, 'holes');
      p(3, 'Who Ate My Tokens', .07, .575, .4, '#9fcde3', C.ink, 2026, 'sky'); geo_ccs = p(3, 'Clean Code Shit', .53, .575, .4, C.red, C.ink, 2026, 'ring');
      // Preserve the original project slots. The two-cell lot fits the longest name.
      for(var i=0;i<24;i++){
        var b=p(ID.solu,'',.025+(i%12)*.0805,.85+Math.floor(i/12)*.074,.064,C.mint,C.green,null,'plain');
        b.small=true;b.order=cases.length+i;b.z1=S*(.035+.003*(i%3));
      }
      var kinds={chain:C.blue,game:C.pink,finance:C.yellow,asset:C.red};
      var cell=0;
      cases.slice(1).forEach(function(item,j){
        var study=j+1,co=kinds[item.kind],wide=item.n.length>14;
        if(cell===0||cell===4)cell+=2;
        var tile=p(ID.solu,item.n,.025+cell%4*.24025,.15+Math.floor(cell/4)*.1395,
          wide?.469:.22875,co,co===C.blue?C.white:C.ink,null,'lot');
        // Lower toward the front, so no block hides the gap behind it.
        tile.h=q*.1275;tile.z1=S*(.077-.004*Math.floor(cell/4));
        tile.study=tile.order=study;tile.line=item.line;
        cell+=wide?2:1;
      });
      L.forEach(function(b,i){b.index=i;
        // Sequence districts, then buildings within each district.
        b.switchAt=b.order!=null ? b.order*.006 :
          b.district===ID.alchemy ? .24+.055*(i-ID.atlas) :
          b.district===ID.hashirai ? .515+.067*(i-ID.decision) : .716+.071*(i-ID.keystone);
        b.duration=b.order!=null?.006:b.district===ID.alchemy?.055:.067;
      });
      return L;
    }
    var geo_solu, geo_ccs;
    function flow(a) {
      var n = ['Scan every cache I know about', 'Show disk use for each cache', 'You choose what to clear', 'Show the plan and ask for approval', null, 'Clear one at a time with progress', 'Rescan and report each saving'];
      var bh = Math.min(phone ? 34 : 50, a.h / 11), step = (a.h - bh * 1.5) / 6.4, bw = Math.min(a.w * (phone?.93:.72), 440), cx = a.x + a.w / 2, y = a.y + 8, B = [];
      n.forEach(function (s, i) { if (s) B.push({ s: s, x: cx - bw / 2, y: y, w: bw, h: bh, gate: i === 3 }); y += i === 3 ? step * 1.12 : i === 4 ? step * 1.18 : step; });
      var fy = B[3].y + step * 1.12, fw = Math.min(a.w * .47, 330), gap = a.w * .03;
      var F = [{ x: cx - gap / 2 - fw, y: fy, w: fw, h: bh * 1.36, s: 'Standard plan', u: 'y, Y, yes, Yes or YES' }, { x: cx + gap / 2, y: fy, w: fw, h: bh * 1.36, s: 'Risk of data loss', u: 'Type yes in full', danger: true }];
      var dw = Math.min(phone ? 18 : 46,bh*1.1*W/H); return { B: B, F: F, cx: cx, door: { x: F[1].x + fw - dw - 8, y: fy + F[1].h - dw * H / W - 8 < fy ? fy + 6 : fy + (F[1].h - dw * H / W) / 2, w: dw } };
    }

    /* ---------- drawing helpers, all in level pixels ---------- */
    var screenScale;
    function M(m) { screenScale=Math.hypot(m[2],m[3]);ctx.setTransform(m[0] * dpr, m[1] * dpr, m[2] * dpr, m[3] * dpr, m[4] * dpr, m[5] * dpr); }
    function box(c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
    function text(s, x, y, px, c, al, wt, max) { px=Math.max(13,px); ctx.font = (wt || 700) + ' ' + px + 'px HostS, Helvetica, Arial, sans-serif'; ctx.textAlign = al || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = c; if (max) { var w = ctx.measureText(s).width; if (w > max) ctx.font = (wt || 700) + ' ' + Math.max(13,px * max / w) + 'px HostS, Helvetica, Arial, sans-serif'; } ctx.fillText(s, x, y); }
    /* a name on a tile: always inside it, and never larger than the tile allows */
    function tileText(b, s, y, size, c, max) {
      ctx.font='700 100px HostS, Helvetica, Arial, sans-serif';
      var px=Math.min(b.w*size,b.w*max/ctx.measureText(s).width*100);
      ctx.font='700 '+px+'px HostS, Helvetica, Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=c;
      ctx.fillText(s,b.x+b.w/2,b.y+b.w*y);
    }
    function path(c, w, pts, close) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'miter'; ctx.beginPath(); pts.forEach(function (p, i) { if(i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); if (close) ctx.closePath(); ctx.stroke(); }
    function arrow(c, w, x1, y1, x2, y2, s) { var a = Math.atan2(y2 - y1, x2 - x1); path(c, w, [[x1, y1], [x2, y2]]); path(c, w, [[x2 - s * Math.cos(a - .7), y2 - s * Math.sin(a - .7)], [x2, y2], [x2 - s * Math.cos(a + .7), y2 - s * Math.sin(a + .7)]]); }
    function dot(c, x, y, r) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill(); }

    /* icons: unit square 0..1, u is the tile size */
    var ICON = {
      fork: function (c, l) { path(c, l, [[.5, .9], [.5, .66], [.2, .66], [.2, .44]]); path(c, l, [[.5, .66], [.8, .66], [.8, .44]]); path(c, l, [[.09, .55], [.2, .44], [.31, .55]]); },
      talk: function (c, l) { path(c, l, [[.16, .4], [.84, .4], [.84, .72], [.5, .72], [.3, .9], [.3, .72], [.16, .72]], true); path(c, l * .8, [[.3, .52], [.7, .52]]); path(c, l * .8, [[.3, .62], [.56, .62]]); },
      rec: function (c, l) { path(c, l, [[.2, .36], [.8, .36], [.8, .88], [.2, .88]], true); [.5, .62, .74].forEach(function (y, i) { path(c, l * .8, [[.32, y], [i === 1 ? .56 : .68, y]]); }); },
      shake: function (c, l) { path(c, l, [[.1, .36], [.34, .36], [.34, .88], [.1, .88]], true); path(c, l, [[.66, .36], [.9, .36], [.9, .88], [.66, .88]], true); path(c, l, [[.66, .53], [.9, .53]]); path(c, l, [[.66, .7], [.9, .7]]); arrow(c, l, .39, .52, .61, .52, .08); arrow(c, l, .61, .7, .39, .7, .08); },
      layers: function (c, l) { path(c, l, [[.12, .38], [.88, .38], [.88, .58], [.12, .58]], true); path(c, l, [[.12, .66], [.88, .66], [.88, .86], [.12, .86]], true); for (var i = 1; i < 8; i++) path(c, l * .7, [[.12 + i * .095, .38], [.12 + i * .095, .47]]); },
      gate: function (c, l) { path(c, l, [[.1, .36], [.36, .36], [.36, .56], [.1, .56]], true); path(c, l, [[.1, .68], [.36, .68], [.36, .88], [.1, .88]], true); path(c, l, [[.36, .46], [.54, .62], [.36, .78]]); path(c, l, [[.54, .62], [.92, .62]]); path(c, l, [[.72, .38], [.72, .54]]); path(c, l, [[.72, .7], [.72, .86]]); },
      closed: function (c, l) { path(c, l * 1.3, [[.14, .36], [.86, .36], [.86, .88], [.14, .88]], true); [.52, .62, .72].forEach(function (y, i) { path(c, l * .8, [[.36, y], [i === 2 ? .52 : .64, y]]); }); },
      match: function (c, l) { path(c, l, [[.2, .62], [.8, .44]]); dot(c, .2, .62, .09); dot(c, .8, .44, .09); dot(c, .8, .8, .09); },
      versions: function (c, l) { path(c, l, [[.12, .76], [.12, .28], [.66, .28]]); path(c, l, [[.24, .82], [.24, .36], [.76, .36]]); path(c, l, [[.36, .44], [.86, .44], [.86, .88], [.36, .88]], true); [.56, .66, .76].forEach(function (y, i) { path(c, l * .8, [[.46, y], [i === 2 ? .62 : .76, y]]); }); },
      hash: function (c, l) { path(c, l, [[.1, .42], [.52, .42], [.52, .84], [.1, .84]], true); path(c, l, [[.72, .54], [.9, .54], [.9, .72], [.72, .72]], true); path(c, l, [[.52, .63], [.72, .63]]); },
      holes: function (c, l) { [[.34, .5], [.66, .5], [.34, .78]].forEach(function (p) { dot(C.mint, p[0], p[1], .1); path(C.ink, l, [[p[0] - .05, p[1]], [p[0] - .01, p[1] + .04], [p[0] + .055, p[1] - .04]]); }); dot(C.red, .66, .78, .1); },
      // Clean Code Shit: a ring of caches around one white button.
      ring: function(){
        var a=-TAU/4;
        dot('#111216',.5,.62,.345);
        [['#338ced',.2],['#00a888',.23],['#e76624',.18],['#6d6bdc',.18],['#e24d8b',.09],['#0aa521',.12]].forEach(function(s){
          var e=a+s[1]*TAU;
          ctx.strokeStyle=s[0];ctx.lineWidth=.13;
          ctx.beginPath();ctx.arc(.5,.62,.255,a+.05,e-.03);ctx.stroke();
          a=e;
        });
        dot('#ffffff',.5,.62,.155);box('#c9ccd3',.494,.465,.012,.31);
      },
      lot: function(c){box(c,.41,.41,.18,.18);},
      // Who Ate My Tokens: the 5-hour window as a striped sky. It fills the whole roof.
      sky: function () {
        ['#f7d5bd','#9fcde3','#b9d3d2','#ecd29e','#f2a263','#c45d61','#7d466a','#1e2349'].forEach(function(s,i){box(s,i/8,0,i<7?.13:.125,1);});
        dot('#fff6dd',.42,.4,.17);dot('#ffdf94',.42,.4,.125);
        [['#3f7284',.62,.55,.64],['#17304a',.68,.7,.62]].forEach(function(h){
          ctx.fillStyle=h[0];ctx.beginPath();ctx.moveTo(0,h[1]);ctx.quadraticCurveTo(.3,h[2],.55,h[1]);ctx.quadraticCurveTo(.8,h[1]+.05,1,h[3]);ctx.lineTo(1,1);ctx.lineTo(0,1);ctx.closePath();ctx.fill();
        });
      }
    };
    function col(c) { return theme[c] || c; }

    /* ---------- level drawings ---------- */
    function lotLabel(b,scale){
      var t=b.t,doc=b.study===0,cx=b.x+b.w/2;
      ctx.font='700 100px HostS, sans-serif';
      var px=b.labelSize=b.h*(doc?.32:.30);
      // Keep the small map legible without scaling each name independently.
      if(!doc&&scale>0&&scale<Infinity)px=Math.max(px,10/scale);
      var lines=[b.n];
      if(!doc&&ctx.measureText(b.n).width*px/100>b.w*.93)
        lines=b.n.replace(/([a-z])([A-Z][a-z]+)$/,'$1 $2').split(' ');
      var show=px*scale>=9.999&&px*lines.length<=b.h*.90&&lines.every(function(line){
        return ctx.measureText(line).width*px/100<=b.w*.96;
      });
      if(show){
        ctx.font='700 '+px+'px HostS, sans-serif';ctx.fillStyle=t;ctx.textAlign='center';ctx.textBaseline='middle';
        lines.forEach(function(line,i){
          ctx.fillText(line,cx,b.y+b.h*(doc?.20:.5)+(i-(lines.length-1)/2)*px*1.04);
        });
      }
      if(doc){
        var side=b.h*(show?.82:1);
        ctx.save();ctx.translate(cx-side*.5,b.y+b.h*(show?.235:-.08));ctx.scale(side,side);ICON.versions(t,.043);ctx.restore();
      }
    }
    function tileFace(b, st) {
      box(col(b.c), b.x, b.y, b.w, b.h);
      if(b.small)return;
      var t=col(b.t),scale=screenScale;
      if(b.study!=null){
        if(st.tilt.a>.01&&st.id!=='tower'){
          var A=st.tilt,P=A.m,det=P[0]*P[3]-P[2]*P[1];
          if(!clearRoof(geo.tiles,b,-P[2]*A.up*A.a/det,P[0]*A.up*A.a/det))scale=0;
        }
        lotLabel(b,scale);
        if(st.id==='tower'&&b.study===st.study){
          ctx.strokeStyle=C.white;ctx.lineWidth=b.h*.06;
          ctx.strokeRect(b.x+ctx.lineWidth/2,b.y+ctx.lineWidth/2,b.w-ctx.lineWidth,b.h-ctx.lineWidth);
        }
        return;
      }
      if(b.art==='sky'){
        ctx.save();ctx.translate(b.x,b.y);ctx.scale(b.w,b.w);ICON.sky();ctx.restore();
        if(b.w*scale>=86){tileText(b,'Who Ate',.82,.13,C.white,.9);tileText(b,'My Tokens',.955,.13,C.white,.9);}
        return;
      }
      if(!b.base && b.w*scale<86){
        ctx.save();ctx.translate(b.x,b.y-b.w*.12);ctx.scale(b.w,b.w);ICON[b.art](t,.049);ctx.restore();return;
      }
      if (b.base) {
        if(b.w*scale<110)return;
        if(b.index===ID.solu&&st.id==='tower'){
          ctx.save();ctx.translate(0,-b.w*.18);
          box(b.c,b.x,b.y,b.w,b.w*.18);
          text(b.n,b.x+b.w*.025,b.y+b.w*.094,b.w*.078,t);
          text('40+',b.x+b.w*.975,b.y+b.w*.094,b.w*.078,t,'right');ctx.restore();
          return;
        }
        text(b.n,b.x+b.w*.05,b.y+b.w*.115,b.w*.092,t);
        if(b.index===ID.solu)text('40+',b.x+b.w*.95,b.y+b.w*.115,b.w*.092,t,'right');
        return;
      }
      if (b.art === 'ring') {
        if(b.w*scale>=112)tileText(b,b.n,.18,.108,t,.9);
        ctx.save();ctx.translate(b.x,b.y);ctx.scale(b.w,b.w);ICON.ring(t,.045);ctx.restore();return;
      }
      tileText(b, b.n, .22, .155, t, .88);
      ctx.save(); ctx.translate(b.x, b.y); ctx.scale(b.w, b.w); ICON[b.art](t, .042); ctx.restore();
    }
    function shade(hex, k) { var n = parseInt(hex.slice(1), 16), f = function (v) { return Math.round(clamp(v * k, 0, 255)); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; }

    function drawMap(m, st) {
      var A = st.tilt, L = geo.tiles;
      if(st.career>=3 && st.career<6.7){
        L=L.filter(function(b,i){if(b.order!=null)return b.order<projects(st.career)||b.study===st.study;if(st.skill>=0&&stack[i])return true;return st.career>=[5,4,3,4.46,5.08,5.14,5.2,4.02,4.19,4.71,4.34,4.49,3,4.53,6.05,6.31,6.54][i];});
      }
      if (A.a < .002) { M(m); L.forEach(function (b) { tileFace(b, st); }); return; }
      var P = A.m, up = A.up, sun = L.map(function (b) { return b; });
      /* painter's order: plinths first, then blocks from back to front along the tilted y axis */
      sun.sort(function (a, b) { if (!!a.base !== !!b.base) return a.base ? -1 : 1; return (P[1] * (a.x + a.w / 2) + P[3] * (a.y + a.h / 2)) - (P[1] * (b.x + b.w / 2) + P[3] * (b.y + b.h / 2)); });
      if(st.id==='city'||st.id==='tower'){fallbackTilt=A; fallbackOrder=sun;}
      sun.forEach(function (b) {
        var z0 = b.z0 * A.a, z1 = b.z1 * A.a, q = [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]], c = col(b.c);
        var index=b.index,layers=stack[index],building=st.id==='alchemy'&&layers&&st.skill<0;
        var progress=building?seg(st.career,{7:4.01,8:4.18,10:4.34,11:4.49,9:4.70}[index],{7:4.16,8:4.33,10:4.49,11:4.64,9:4.89}[index]):1;
        if(st.id==='tower'&&b.order!=null){
          z1=lerp(z0,z1,b.order===0?Math.max(.56,riseLot(b,st.career)):riseLot(b,st.career));
          if(b.study!=null&&st.study===b.study)z1+=geo.map.s*.048;
        }
        b.drawnTop=z1;
        if(progress<1)z1=lerp(z0,z1,Math.min(1,progress/.7));
        function pr(p, z) { return [P[0] * p[0] + P[2] * p[1] + P[4], P[1] * p[0] + P[3] * p[1] + P[5] - z * up]; }
        M(m);
        for (var i = 0; i < 4; i++) {
          var a = q[i], d = q[(i + 1) % 4], n = [[0, -1], [1, 0], [0, 1], [-1, 0]][i];
          if (P[1] * n[0] + P[3] * n[1] <= .001) continue;
          var a0 = pr(a, z0), a1 = pr(a, z1), d0 = pr(d, z0), d1 = pr(d, z1), k = i === 2 ? .74 : .56;
          ctx.fillStyle = c === C.ink || c === '#101116' ? (i === 2 ? '#2b2d38' : '#1d1f28') : shade(c,k*lerp(1,.34,st.travel?st.travel.darkness:+dark));
          ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.lineTo(a1[0], a1[1]); ctx.closePath(); ctx.fill();
          if(progress<1){
            for(var l=0;l<layers.length;l++){
              var top=Math.min(z1,z0+(b.z1-z0)*(l+1)/layers.length),base=z0+(b.z1-z0)*l/layers.length;
              if(top<=base)continue;
              ctx.fillStyle=shade(colors[layers[l]],k);
              ctx.beginPath();
              [pr(a,base),pr(d,base),pr(d,top),pr(a,top)].forEach(function(v,n){if(n)ctx.lineTo(v[0],v[1]);else ctx.moveTo(v[0],v[1]);});
              ctx.closePath();ctx.fill();
            }
            continue;
          }
          if (!b.base) { /* windows, lit at night */
            var lit=dark;
            var cols = b.small?1:5, rows = b.small?1:Math.max(2, Math.round((b.z1 - b.z0) / (b.w * .17)));
            for (var r = 0; r < rows; r++) for (var j = 0; j < cols; j++) {
              if(st.travel)lit=lights(b,st.travel,r,rows);
              var on = ((r * 7 + j * 13 + i * 5 + b.n.length * 3) % 5) < 3;
              if (!lit && !on && b!==geo_solu && !b.small && b.study!==st.study) continue;
              ctx.fillStyle = st.id==='tower'&&(b===geo_solu||b.order===projects(st.career)-1||b.study!=null&&b.study===st.study)?C.yellow:st.travel&&lit?'#ffdc55':lit ? (on ? '#ffe89a' : 'rgba(255,255,255,.07)') : 'rgba(0,0,0,.16)';
              var u0 = (j + .25) / cols, u1 = (j + .72) / cols, v0 = (r + .25) / rows, v1 = (r + .7) / rows;
              ctx.beginPath();
              [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(function (w, h) { var X = lerp(lerp(a0[0], d0[0], w[0]), lerp(a1[0], d1[0], w[0]), w[1]), Y = lerp(lerp(a0[1], d0[1], w[0]), lerp(a1[1], d1[1], w[0]), w[1]); if(h) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
              ctx.closePath(); ctx.fill();
            }
          }
        }
        M(mul(m, [P[0], P[1], P[2], P[3], P[4], P[5] - z1 * up])); tileFace(b, st);
        if(st.id==='alchemy'&&layers){
          if(st.skill>=0&&layers.includes(st.skill))box(colors[st.skill],b.x,b.y,b.w,b.w);
          else if(progress<1)box(colors[layers[Math.min(layers.length-1,Math.floor(progress*layers.length/.7))]],b.x,b.y,b.w,b.w);
          else if(index===ID.herald&&st.skill<0){
            M(m);
            var end=pr([b.x+b.w*.5,b.y],z1),len=b.w*.21;
            box(C.yellow,end[0]-len,end[1]-len,len*.22,len);
            box(C.yellow,end[0]+len,end[1]-len,len*.22,len);
            box(C.red,end[0]-len,end[1]-len*(.55+.55*Math.max(st.gate||0,seg(st.career,4.96,4.985))),len*2.2,len*.25);
          }
        }
        if (b === geo_ccs && st.after) st.after(mul(m, [P[0], P[1], P[2], P[3], P[4], P[5] - z1 * up]));
      });
    }
    function drawFlow(m, st) {
      M(m); var f = geo.flow, B = f.B, lw = phone ? 1.6 : 2.4, L = theme.line, px = phone ? 14 : Math.min(19, B[0].h * .38);
      function mid(b) { return b.x + b.w / 2; }
      [[0, 1], [1, 2], [2, 3], [4, 5]].forEach(function (p) { arrow(L, lw, f.cx, B[p[0]].y + B[p[0]].h, f.cx, B[p[1]].y - 1, phone ? 6 : 9); });
      var y1 = B[3].y + B[3].h, ym = (y1 + f.F[0].y) / 2; path(L, lw, [[f.cx, y1], [f.cx, ym]]);
      f.F.forEach(function (b) { path(L, lw, [[f.cx, ym], [mid(b), ym]]); arrow(L, lw, mid(b), ym, mid(b), b.y - 1, phone ? 6 : 9); });
      var y2 = f.F[0].y + f.F[0].h, yn = (y2 + B[4].y) / 2; f.F.forEach(function (b) { path(L, lw, [[mid(b), y2], [mid(b), yn], [f.cx, yn]]); }); arrow(L, lw, f.cx, yn, f.cx, B[4].y - 1, phone ? 6 : 9);
      /* the request walks down the danger path as p goes 0..1 */
      var W0 = [[f.cx, B[0].y], [f.cx, ym], [mid(f.F[1]), ym], [mid(f.F[1]), yn], [f.cx, yn], [f.cx, B[5].y + B[5].h]], len = [], tot = 0;
      for (var i = 1; i < W0.length; i++) { var l = Math.abs(W0[i][0] - W0[i - 1][0]) + Math.abs(W0[i][1] - W0[i - 1][1]); len.push(l); tot += l; }
      /* it stops at the danger box until the visitor has scrolled a little: that is the point */
      var p = st.p, gateAt = (len[0] + len[1] + (f.F[1].y - ym) + f.F[1].h * .5) / tot, s = p < .5 ? p / .5 * gateAt : p < .72 ? gateAt : lerp(gateAt, 1, (p - .72) / .28), dd = s * tot, q = W0[0];
      for (i = 0; i < len.length; i++) { if (dd <= len[i]) { q = [lerp(W0[i][0], W0[i + 1][0], dd / (len[i] || 1)), lerp(W0[i][1], W0[i + 1][1], dd / (len[i] || 1))]; break; } dd -= len[i]; q = W0[i + 1]; }
      B.forEach(function (b) { var hit = q[1] >= b.y - 2 && p > 0; box(b.gate ? theme.gate : theme.box, b.x, b.y, b.w, b.h); if (hit) box(b.gate ? C.yellow : C.blue, b.x, b.y, phone ? 4 : 7, b.h); text(b.s, b.x + b.w / 2, b.y + b.h / 2 + px * .35, px, b.gate ? theme.gateT : theme.boxT, 'center', 700, b.w - 26); });
      f.F.forEach(function (b) { box(C.yellow, b.x, b.y, b.w, b.h); var cx = b.danger ? b.x + (b.w - f.door.w - 8) / 2 : b.x + b.w / 2, mw = b.danger ? b.w - f.door.w - 26 : b.w - 16; text(b.s, cx, b.y + b.h * .45, px, C.ink, 'center', 700, mw); text(b.u, cx, b.y + b.h * .8, Math.max(13, px * .84), C.ink, 'center', 500, mw); });
      if (p > .01 && p < .995) {
        if(q[1]>=f.F[1].y && q[1]<=f.F[1].y+f.F[1].h)q[0]=f.F[1].x;
        var r = phone ? 7 : 11; dot(C.ink, q[0], q[1], r + 3); dot(p >= .5 && p < .72 ? C.pink : C.white, q[0], q[1], r); }
    }
    function drawYes(m) {
      M(m); var y = geo.yes; ctx.font = '600 ' + y.fs + 'px JbmS, Menlo, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = theme.t[4];
      '"yes"'.split('').forEach(function (c, i) { ctx.fillText(c, y.x + i * y.fs * .6, y.y); });
    }
    /* people: spacing is constant in the world, so more people means the camera must back off */
    function team(n) { return Math.max(1, Math.round(n / 10)); }
    function model(s) {
      var n = Math.round(s.n), Tn = team(n), intra = 0, size = []; for (var i = 0; i < n; i++) size[i * Tn / n | 0] = (size[i * Tn / n | 0] || 0) + 1; size.forEach(function (k) { intra += k * (k - 1) / 2; });
      var all = n * (n - 1) / 2, a = intra + Tn * (Tn - 1) / 2, b = n + Tn * (Tn - 1) / 2, c = n + Tn;
      return { n: n, teams: Tn, all: all, now: Math.round(lerp(lerp(lerp(all, a, ease(s.f1)), b, ease(s.f2)), c, ease(s.f3))) };
    }
    function drawPeople(m, s, caption) {
      M(m); var a = phone ? { x: 14, y: H * .55, w: W - 28, h: H * .45 - 14 } : { x: W * .40, y: 60, w: W * .6 - 30, h: H - 110 };
      if (tablet && caption) a = { x: W*.06, y: caption, w: W*.88, h: H-caption-16 };
      if (s.solo) { a = { x: 0, y: 0, w: W, h: H }; }
      var cx = a.x + a.w / 2, cy = a.y + a.h / 2, R = Math.min(a.w, a.h) / 2, n = Math.max(1, s.n), N = Math.ceil(n - .001), rr = (n - 1) * .165, k = R / (rr + .62), Tn = team(Math.round(n)), f1 = ease(s.f1), f2 = ease(s.f2), f3 = ease(s.f3), P = [], ink = theme.people, i, j;
      var TC = dark ? [C.red, C.yellow, C.mint, '#7f95ff', C.white] : [C.red, C.blue, C.green, C.ink, '#8a2be2'];
      if (n < 2) { cx = lerp(a.x + a.w / 2, cx, n - 1); }
      var hub = []; for (i = 0; i < Tn; i++) { var ha = -Math.PI / 2 + TAU * i / Tn; hub.push([Math.cos(ha) * rr * .64, Math.sin(ha) * rr * .64]); }
      for (i = 0; i < N; i++) {
        var an = -Math.PI / 2 + TAU * i / n, t = Math.min(Tn - 1, i * Tn / N | 0), first = Math.ceil(t * N / Tn), cnt = Math.max(1, Math.ceil((t + 1) * N / Tn) - first), ia = -Math.PI / 2 + TAU * t / Tn + Math.PI + TAU * (i - first) / cnt, cr = Math.min(rr * .3, cnt * .19);
        var x = lerp(Math.cos(an) * rr, hub[t][0] + Math.cos(ia) * cr, f1), y = lerp(Math.sin(an) * rr, hub[t][1] + Math.sin(ia) * cr, f1);
        P.push({ x: x, y: y, t: t, lead: i === first, g: i === N - 1 ? clamp(n - i, 0, 1) : 1 });
      }
      ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
      function line(pairs, w, c, o) { if (o <= .01) return; ctx.globalAlpha = o; ctx.strokeStyle = c; ctx.lineWidth = w / k; ctx.beginPath(); pairs.forEach(function (p) { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); }); ctx.stroke(); ctx.globalAlpha = 1; }
      var inter = [], intra = [], lead = [], spoke = [], gl = [], w = phone ? .8 : 1.1;
      for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) { var p = P[i], q = P[j], g = q.g; if (p.t === q.t) { if (f2 < 1) intra.push([p.x, p.y, lerp(p.x, q.x, g * (1 - f2)), lerp(p.y, q.y, g * (1 - f2))]); } else if (f1 < 1) inter.push([p.x, p.y, lerp(p.x, q.x, g * (1 - f1)), lerp(p.y, q.y, g * (1 - f1))]); }
      line(inter, w, ink, n > 25 ? .62 : .8); line(intra, w, ink, n > 25 && f1 < .5 ? .62 : .85);
      var Ls = P.filter(function (p) { return p.lead; });
      if (f1 > 0) for (i = 0; i < Ls.length; i++) for (j = i + 1; j < Ls.length; j++) { var e = f1 * (1 - f3); if (e > 0) lead.push([Ls[i].x, Ls[i].y, lerp(Ls[i].x, Ls[j].x, e), lerp(Ls[i].y, Ls[j].y, e)]); }
      line(lead, w * 2, ink, 1);
      if (f2 > 0) P.forEach(function (p) { var h = hub[p.t]; spoke.push([h[0], h[1], lerp(h[0], p.x, f2), lerp(h[1], p.y, f2)]); }); line(spoke, w * 1.4, ink, 1);
      if (f3 > 0) { Ls.forEach(function (p) { gl.push([p.x, p.y, lerp(p.x, 0, f3), lerp(p.y, 0, f3)]); }); line(gl, w * 3, C.red, 1); ctx.lineWidth = .16; ctx.strokeStyle = C.red; ctx.fillStyle = theme.g[5]; ctx.beginPath(); ctx.arc(0, 0, rr * .1 * f3 + .001, 0, TAU); ctx.fill(); ctx.stroke(); }
      if (f2 > 0) hub.forEach(function (h) { var q = .42 * f2; ctx.fillStyle = C.yellow; ctx.fillRect(h[0] - q, h[1] - q, q * 2, q * 2); ctx.lineWidth = .08; ctx.strokeStyle = C.ink; ctx.strokeRect(h[0] - q, h[1] - q, q * 2, q * 2); });
      P.forEach(function (p, i) { dot(f1 > .5 ? TC[p.t % 5] : i ? ink : C.red, p.x, p.y, .36 * p.g * (p.lead ? 1 + .3 * f1 : 1)); });
      ctx.restore();
    }

    /* ---------- the camera ---------- */
    function childOf(i) { return [geo.c0, geo.c1, geo.c2, geo.c3, geo.c4][i]; }
    function under(m) { return bleed * ease(seg(m[0], .6, 1)); }
    function clipFor(i, m) { /* the way in is shaped: a square full stop, a round eye. It opens as it nears. */
      var w = Math.hypot(m[0], m[1]), low = under(m), u = ease(seg(Math.log(Math.max(1e-6, w)), Math.log(.06), Math.log(.62)));
      if (i === 1) { var s = Math.min(W, H); return function () { var hw = lerp(s, W, u) / 2, hh = lerp(s, H, u) / 2; ctx.beginPath(); ctx.rect(W / 2 - hw, H / 2 - hh, hw * 2, hh * 2 + low); ctx.clip(); }; }
      if (i === 5) return function () { ctx.beginPath(); ctx.arc(W / 2, H / 2, lerp(Math.min(W, H) / 2, Math.hypot(W, H + low * 2) / 2 + 2, u), 0, TAU); ctx.clip(); };
      return function () { ctx.beginPath(); ctx.rect(0, 0, W, H + low); ctx.clip(); };
    }
    function next(i) { return i + 1; }
    function roof(context,b,show){
      var keep=ctx;
      ctx=context;
      ctx.save();box(b.c,0,0,256,256);
      if(b.study!=null){
        ctx.scale(256/b.w,256/b.h);ctx.translate(-b.x,-b.y);
        lotLabel(b,show?Infinity:0);
      }else{
        ctx.scale(256,256);if(b.art!=='sky')ctx.translate(0,-.12);
        ICON[b.art](b.t,.042);
      }
      ctx.restore();ctx=keep;
    }
    var fallbackTilt, fallbackOrder;
    function nameOf(b){
      if(!b||b.small)return '';if(b.line)return b.n+' / '+b.line;var i=b.index;
      return (stack[i]?'Project ':'')+b.n+(i===ID.keystone?' Bridge':i===ID.sentinel?' Audit':'')+', '+b.yr;
    }
    function hit(x,y){
      if(city && !failed && angled)return geo.tiles[city.pick((x-view.x)/view.w,(y-view.y)/view.h)];
      if(fallbackTilt){
        var A=fallbackTilt,P=A.m,det=P[0]*P[3]-P[1]*P[2],dx=x-P[4];
        for(var j=fallbackOrder.length-1;j>=0;j--){
          var t=fallbackOrder[j];if(t.base)continue;
          for(var h=0;h<=16;h++){
            var dy=y-P[5]+lerp(t.drawnTop,t.z0*A.a,h/16)*A.up;
            var px=(dx*P[3]-dy*P[2])/det,py=(dy*P[0]-dx*P[1])/det;
            if(px>=t.x&&px<=t.x+t.w&&py>=t.y&&py<=t.y+t.w)return t;
          }
        }
        return;
      }
      for(var i=4;i<geo.tiles.length;i++){
        var b=geo.tiles[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b;
      }
    }
    var angled=false,view={x:0,y:0,w:0,h:0,span:0};
    function framing(st){
      if(st.travel){
        var a=geo.map;
        view={x:a.x,y:a.y,w:a.s,h:a.s,span:a.s,lift:0};
        return;
      }
      var c=st.career,map=geo.map;
      var wide=c<0?st.city:ease(seg(c,2.85,3))*st.city;
      var full=c<0?st.city:ease(seg(c,6.89,7.25))*st.city;
      var left=phone?0:Math.round(W*.39);
      var top=84;
      if(phone){
        top=st.caption||Math.min(H*.46,248);
        if(c>=3&&c<7)top=st.caption||Math.min(H*.46,258);
        if(st.ledgerBottom)top=Math.max(top,st.ledgerBottom);
      }
      var w=W-left,h=H-top;
      var size=map.s,y=map.y;
      if(phone&&c>=0){
        var close=ease(seg(c,0,.45)),clearance=H*(H<680?.44:.32);
        clearance=lerp(clearance,H*.44,ease(seg(c,1.76,2)));
        size=lerp(size,Math.min(W,H-clearance-4),close);
        y=lerp(y,clearance+(H-clearance-size)*.23,close);
      }
      if(tablet && st.caption && st.id!=='tower'){
        size=Math.min(W*.88,h-16);
        y=top+(h-size)/2;
        left=(W-size)/2;w=size;top=y;h=size;
      }
      // The projection is in picture pixels, independent of the backing
      // canvas resolution. At zero tilt this returns the exact flat tile map.
      var span=lerp(size,Math.sqrt(w*h),wide);
      if(c>=3.52&&c<=4.1)span=lerp(span,Math.min(w,h)*.99,ease(seg(c,3.52,3.66))*(1-ease(seg(c,4,4.1))));
      span=lerp(span,Math.min(w*1.025,h*1.18),full);
      view.x=lerp(map.x+(map.s-size)/2,left,wide);
      view.y=lerp(y,top,wide);
      view.w=lerp(size,w,wide);view.h=lerp(size,h,wide);view.span=span;
      // A turning square needs room for its corners: widen the window, not the picture.
      if(c<0||c>=7.25){var room=size*.24*clamp(st.city*9,0,1)*(1-wide);view.x-=room;view.y-=room;view.w+=room*2;view.h+=room*2;}
view.lift=-(phone?Math.max(0,h-w*.84)*.28:h*.05)*full;
    }
    function picture(m,st){
      if(failed)return false;
      var a=geo.map;
      try{
        if(!city)city=window.ZoomCity(geo,dpr,roof);
        else if(needsSize)city.resize(a.s*dpr);
        needsSize=false;
        if(city){
          var q=st.people,oldH=view.h,oldW=view.w;
          framing(st);
          if(st.travel||lastStudy!==st.study||oldH!==view.h||oldW!==view.w||!cached || lastGate!==st.gate || lastSkill!==st.skill || lastVersion!==st.log.version || lastC!==st.career || lastAngle!==st.angle || lastTilt!==st.city || lastDark!==dark ||
            lastN!==q.n || lastF1!==q.f1 || lastF2!==q.f2 || lastF3!==q.f3){
            lastStudy=st.study;lastGate=st.gate;lastSkill=st.skill;lastVersion=st.log.version;cached=city.draw(st,dark,view);
            lastC=st.career;lastAngle=st.angle;lastTilt=st.city;lastDark=dark;
            lastN=q.n;lastF1=q.f1;lastF2=q.f2;lastF3=q.f3;
          }
          var im=cached;
          if(im){
            M(m);
            a=view;
            ctx.drawImage(im,a.x,a.y,a.w,a.h);
            var c=st.career;
            // Print at the projected CSS size, independently of texture resolution.
            if(c>=3.69&&c<=4||st.city<.14){
              ctx.save();ctx.beginPath();ctx.rect(a.x,a.y,a.w,a.h);ctx.clip();
              geo.tiles.forEach(function(b){
                if(b.study==null&&b.index!==ID.solu)return;
                if(b.order!=null&&riseLot(b,c)<.96&&b.study!==st.study)return;
                var S=geo.map.s,t=city.anchor(b.index),x=t.x,y=t.y;
                var dx=city.project(.5,0,0),dy=city.project(0,0,.5),o=city.project(0,0,0);
                var A=(dx[0]-o[0])*2*a.w/S,B=(dx[1]-o[1])*2*a.h/S,Cx=(dy[0]-o[0])*2*a.w/S,E=(dy[1]-o[1])*2*a.h/S;
                var u=b.x+b.w/2,v=b.y+b.h/2;
                M(mul(m,[A,B,Cx,E,a.x+(1+x)*a.w/2-A*u-Cx*v,a.y+(1-y)*a.h/2-B*u-E*v]));
                if(b.base){
                  if(screenScale*b.w*.078<10)return;
                  if(st.id==='tower'){
                    ctx.translate(0,-b.w*.18);box(b.c,b.x,b.y,b.w,b.w*.18);
                  }
                  text(b.n,b.x+b.w*.05,b.y+b.w*.103,b.w*.078,b.t);
                  text('40+',b.x+b.w*.95,b.y+b.w*.103,b.w*.078,b.t,'right');
                }else tileFace(b,st);
              });
              ctx.restore();M(m);
            }
            if(st.travel)return true;
            if(st.skill>=0){angled=true;return true;}
            if(c>4&&c<7&&!(c>=5&&c<6) || c<0 && st.city>.9){
              var index=c<0?ID.clean:c<5?focus(c):c<5.12?ID.herald:c<6.08?ID.record:c<6.37?ID.keystone:c<6.55?ID.sentinel:c<6.74?ID.tokens:ID.clean;
              var t=geo.tiles[index],pos=city.anchor(index),label=nameOf(t).replace(', ',' / ');
              var x=a.x+(pos.x+1)*a.w/2,y=a.y+(1-pos.y)*a.h/2,fs=phone?13:16;
              ctx.font='700 '+fs+'px HostS';var w=ctx.measureText(label).width+20;
              if(x<a.x||x>a.x+a.w||y<a.y||y>a.y+a.h){angled=true;return true;}
              var left=clamp(x-w/2,a.x+12,a.x+a.w-w-12),bottom=y>a.y+a.h*.5;
              var ty=bottom?a.y+a.h-fs-24:Math.max(phone?60:88,a.y+12);
              path(st.fore||theme.t[1],2,[[x,y],[x,ty+10]]);
              box(st.fore||theme.t[1],x-4,y-4,8,8);
              box(st.fore||theme.t[1],left,ty,w,fs+12);
              text(label,left+10,ty+fs+4,fs,st.ground||theme.g[1]);
            }
            angled=true;return true;
          }
        }
      }catch{failed=true;}
      if(!city)failed=true;return false;
    }
    function drawLevel(i, m, st, clip) {
      var w = Math.hypot(m[0], m[1]) * W; if (w < 1.5) return; ctx.save(); M(m); if (clip) clip();
      var foot=H+under(m);
      box(i===5&&st.ground?st.before:theme.g[i],0,0,W,foot);
      if(i===5&&st.ground){
        // The new era slides out from its caption, so no loose shape ever sits behind the city.
        var from=phone?st.caption||Math.min(H*.46,258):Math.round(W*.39);
        if(phone)box(st.ground,0,0,W,lerp(from,foot,st.wipe));
        else box(st.ground,0,0,lerp(from,W,st.wipe),foot);
      } st.mats[i] = m;
      var c = childOf(i, st), nx = next(i, st), more = c && w * c.w / W > 1.5;
      function kid(mm) {
        if(!more)return;
        // On a phone the code fills the width, so its way in stays shut until the code has gone.
        var open=phone&&nx===4?ease(seg(mm[0],1.18,1.45)):1;
        if(!open)return;
        var cm=mul(mm,T(c.x,c.y,c.w/W)),alpha=1;
        if(nx===2||nx===3||nx===4){
          alpha=ease(seg(cm[0],nx===2?.5:.35,.8));
          if(nx!==2&&alpha<1){
            M(mm);
            var h=c.w*H/W;
            ctx.save();ctx.globalAlpha*=open;
            box(theme.g[nx],c.x,c.y,c.w,h);
            ctx.font='700 '+Math.min(c.w*.59,h*.72)+'px HostS';
            ctx.save();ctx.globalAlpha*=1-alpha;
            ctx.fillStyle=C.mint;ctx.textAlign='center';ctx.textBaseline='middle';
            if(nx===3)ctx.fillText('{ }',c.x+c.w/2,c.y+h/2);
            else{
              ctx.translate(c.x+c.w/2,c.y+h/2);
              var r=Math.min(c.w,h)*.32;
              path(C.mint,r*.34,[[-r,0],[-r*.3,r*.65],[r,-r*.76]]);
            }
            ctx.restore();ctx.restore();
          }
        }
        if(!alpha)return;
        ctx.save();ctx.globalAlpha*=alpha;drawLevel(nx,cm,st,clipFor(nx,cm,st));ctx.restore();
      }
      if(i===5 && st.career>=0 && st.career<3.78){
        if(phone && st.career>1.77 && st.career<3){
          var shrink=H<690?.74:.94,ar=geo.map;
          shrink=lerp(1,shrink,ease(seg(st.career,1.77,2))*(1-ease(seg(st.career,2.8,3))));
          var shift=T((ar.x+ar.s/2)*(1-shrink),(ar.y+ar.s)*(1-shrink),shrink);
          m=mul(m,shift);
        }
        if(!picture(m,st)){
          if(st.id==='developer'){
            M(m);
            var desk=geo.map,scale=desk.s*.26*ease(seg(st.p,.1,.35)),dx=desk.x+desk.s/2,dy=desk.y+desk.s/2;
            box(dark?C.white:C.ink,dx-scale,dy-scale,2*scale,scale);
            box(C.mint,dx-scale*.63,dy-scale*.92,scale*1.26,scale*.42);
            box(C.blue,dx-scale*.56,dy-scale*.1,scale*1.12,scale*.86);
            dot(C.red,dx,dy,desk.s*lerp(.23,.095,ease(seg(st.p,0,.35))));
          }else if(st.id==='awards'){
            M(m);
            var a=geo.map,r=a.s*.21,x=a.x+a.s/2,y=a.y+a.s/2;
            box(C.blue,x-2.2*r,y+r,4.4*r,r*.3);
            for(var j=0;j<2;j++){
              var cx=x+(j?1:-1)*r*1.08,k=ease(seg(st.p,.17+j*.35,.36+j*.35));
              dot('#b16b00',cx,y+r*(1.1-k),r*k);
              dot(C.yellow,cx,y+r*(1-k),r*k);
              if(k>.5)text(String(2021+j),cx,y+r*(1.18-k),r*.55*k,C.ink,'center',800);
            }
            var ringX=x+r*1.08*(ease(seg(st.p,.32,.5))*2-1);
            if(st.p<.65){ctx.strokeStyle=C.red;ctx.lineWidth=r*.12;ctx.beginPath();ctx.ellipse(ringX,y+r*(.7-.8*Math.abs(Math.sin((st.p-.18)*9))),r*.69,r*.18,0,0,TAU);ctx.stroke();}
          }else if(st.id==='tower')drawMap(m,st);else if(st.career<3.25)drawPeople(m,st.people,st.caption);
          else drawMap(m,st);
        }
      }else if(i===1 || (i===5 && st.career>=3.78)){
        if(i===5){c=geo.c1;nx=2;more=true;}
        st.after=kid;
        if(st.city===0){drawMap(m,st);kid(m);}
        else if(!picture(m,st)){
          if(st.id==='hashirai'){
            var side=phone?Math.min(W-24,H-st.ledgerBottom-10):geo.map.s;
            var x=phone?W/2:geo.map.x+side/2,y=phone?H-side*.46:geo.map.y+side*.75;
            M(m);
            for(var j=0;j<st.log.items.length;j++){
              var bad=st.log.broken>=0&&j>=st.log.broken,left=x-side*.28+(bad?side*.12:0);
              box(bad?C.red:C.white,left,y-j*side*.12,side*.56,side*.104);
              text(st.log.items[j].hash.slice(0,8),left+side*.28,y-j*side*.12+side*.074,Math.max(13,side*.07),C.ink,'center',700);
            }
          }else drawMap(m,st);
        }
        else if(st.city<.12){
          ctx.save();ctx.globalAlpha=1-st.city/.12;
          st.tilt.a=0;drawMap(m,st);kid(m);ctx.restore();
        }
      }
      else { if (i === 2) drawFlow(m, { p: st.flow }); if (i === 4) drawYes(m, st); if(i===5){
        var a=geo.map,move=ease(seg(m[0],.045,.8));
        dot(C.red,lerp(W/2,a.x+a.s*.5,move),lerp(H/2,a.y+a.s*.5,move),lerp(Math.min(W,H)*.49,a.s*.23,move));
      } if (i < 5) kid(m); }
      ctx.restore();
    }
    function frame(c, ratio, st, th) {
      fallbackTilt=null;angled=false;ctx = c; dpr = ratio; dark = th === 'dark'; theme = THEMES[th] || THEMES.light; st.mats = {};
      var i = st.level, t = clamp(st.t, 0, 1), ch = childOf(i, st), m = [1, 0, 0, 1, 0, 0];
      /* tilt: the flat map becomes a city, seen from above at an angle, and lies flat again as we land */
      var a = ease(st.city), yaw = (-.42+st.angle) * a, ti = 1.0 * a, cs = Math.cos(yaw), sn = Math.sin(yaw), ct = Math.cos(ti), P = [cs, sn * ct, -sn, cs * ct, 0, 0], up = Math.sin(ti), k = lerp(1, .72, a);
      P = P.map(function (v) { return v * k; }); up *= k;
      var pv = childOf(1, st), px = pv.x + pv.w / 2, py = pv.y + pv.w * H / W / 2, pz = (pv.z || geo_solu.z1) * a; P[4] = px - P[0] * px - P[2] * py; P[5] = py - P[1] * px - P[3] * py + pz * up;
      var mc = geo.map, gx = mc.x + mc.s / 2, gy = mc.y + mc.s / 2, home = (1 - ease(t * 1.6)) * (i === 1 || i===5 ? 1 : 0); P[4] += (gx - (P[0] * gx + P[2] * gy + P[4])) * home; P[5] += (gy + mc.s * .06 * a - (P[1] * gx + P[3] * gy + P[5])) * home;
      if(st.id==='tower'){
        var plot=geo.tiles[ID.solu],k=Math.min((phone?W-18:W*.56),(H-(phone?st.caption||330:110))*.96)/plot.w;
        P=[k,0,0,k*.848,0,0];up=k*.53;
        P[4]=(phone?W*.5:W*.695)-(plot.x+plot.w/2)*k;
        P[5]=(H+(phone?st.caption||330:84))*.5+plot.w*.09*k-(plot.y+plot.h/2)*P[3];
      }else if(st.career>=3 && st.career<4.02){
        var solo=1-ease(seg(st.career,3.62,4.02)),zoom=1+solo*.75;
        var docX=gx+(geo_solu.x+geo_solu.w/2-gx)*solo,docY=gy+(geo_solu.y+geo_solu.w/2-gy)*solo;
        for(var j=0;j<4;j++)P[j]*=zoom;
        up*=zoom;P[4]=gx-P[0]*docX-P[2]*docY;P[5]=gy+mc.s*.06-P[1]*docX-P[3]*docY;
      }
      if(st.id==='city'||st.id==='h1'||st.id==='z1'){
        var extra=1+a*(phone?.04:.09);
        for(var ij=0;ij<4;ij++)P[ij]*=extra;
        up*=extra;P[4]=gx+(P[4]-gx)*extra;P[5]=gy+(P[5]-gy)*extra-(phone?H*.09*a:0);
      }
      st.tilt = { a: a, m: P, up: up };
      if (t > 0 && ch) { var k1 = W / ch.w, r = Math.pow(k1, t), fx = ch.x * k1 / (k1 - 1), fy = ch.y * k1 / (k1 - 1); m = [r, 0, 0, r, fx * (1 - r), fy * (1 - r)]; }
      // Centre the stop by 2x, with identical positions on the way back.
      if (i===0 && phone && window.innerHeight>window.innerWidth && t>0) {
        var lock=ease(seg(r,1,2));
        m[4]=lerp(m[4],W/2-r*geo.stop.cx,lock);
        m[5]=lerp(m[5],H/2-r*geo.stop.cy,lock);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(st.travel){
        // Same square aperture and map as o0, with the ruler outside the drawing.
        var f=st.travel,boxSize=f.side,mid=geo.map.s/2;
        var scale=boxSize/(2*mid);
        m=T(f.x-scale*gx,f.y-scale*gy,scale);
        ctx.save();ctx.beginPath();ctx.rect(f.x-f.mask/2,f.y-f.mask/2,f.mask,f.mask);ctx.clip();
        box(f.sky,0,0,f.w,f.h);
        if(!st.city||!picture(m,st))drawMap(m,st);
        ctx.restore();return;
      }
      if (t >= 1 && ch) drawLevel(next(i, st), [1, 0, 0, 1, 0, 0], st, null); else drawLevel(i, m, st, null);
      if (i === 0 && st.lens > .001) lens(m, st);
      if (st.loupe) loupe(st, function () { if (t >= 1 && ch) drawLevel(next(i, st), st.lm, st, null); else drawLevel(i, mul(st.lm, m), st, null); });
      return st.mats;
    }
    function lens(m, st) { /* the enlarged look into the full stop, folds back into it when the zoom starts */
      var v = ease(st.lens), s = phone ? Math.min(W - 32,Math.max(236,H*.32),geo.lens ? Math.max(120,geo.lens.bottom-geo.lens.top) : W) : Math.min(W * .30, H * .42), X = phone ? (W - s) / 2 : W * .93 - s, Y = phone ? (geo.lens ? clamp(H*.36,geo.lens.top,Math.max(geo.lens.top,geo.lens.bottom-s)) : H * .36) : H * .90 - s, st0 = geo.stop, r = m[0], sx = r * (st0.cx - st0.side / 2) + m[4], sy = r * (st0.cy - st0.side / 2) + m[5], ss = r * st0.side;
      var x = lerp(sx, X, v), y = lerp(sy, Y, v), w = lerp(ss, s, v); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = dark ? 'rgba(127,149,255,.16)' : '#e4ebff'; ctx.strokeStyle = dark ? '#7f95ff' : C.blue; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx, sy + ss); ctx.lineTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(sx + ss, sy + ss); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, w); ctx.clip(); var k = w / (geo.map.s * 1.03), mm = T(x + w / 2 - (geo.map.x + geo.map.s / 2) * k, y + w / 2 - (geo.map.y + geo.map.s / 2) * k, k), keep = st.mats, tl = st.tilt; st.mats = {}; st.tilt = { a: 0 }; M(mm); box(theme.g[1], -W, -H, W * 3, H * 3); drawMap(mm, st);  st.mats = keep; st.tilt = tl; ctx.restore();
    }
    function loupe(st, again) { var L = st.loupe, R = phone ? 58 : 92, z = 3.2, keep = st.mats; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.save(); ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, TAU); ctx.clip(); st.lm = [z, 0, 0, z, L.x * (1 - z), L.y * (1 - z)]; st.mats = {}; again(); st.mats = keep; ctx.restore(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineWidth = 3; ctx.strokeStyle = theme.t[st.shown]; ctx.beginPath(); ctx.arc(L.x, L.y, R, 0, TAU); ctx.stroke(); }

    /* small windows for the project section: z is how far in we are, 0..1 */

    function mini(c,ratio,w,h,kind,z,th,choice){
      ctx=c;dpr=ratio;dark=th==='dark';theme=THEMES[th];
      var base={offline:C.yellow,handshake:C.red,approval:C.pink}[kind],ink=dark?base:C.ink,bg=dark?shade(base,.14):base;
      var u=ease(z),k=lerp(.79,1,u),fs=Math.max(13/k,Math.min(w/22,21)),x=w*.15,r=w*.85;
      function word(s,a,b){text(s,a,b,fs,ink,'center',700);}
      ctx.setTransform(ratio,0,0,ratio,0,0);box(bg,0,0,w,h);
      ctx.save();ctx.translate(w*.5,h*.56);ctx.scale(k,k);ctx.translate(-w*.5,-h*.56);
      if(kind==='offline'){
        var unplug=choice||0, mx=lerp(.24,.09,u)*w, my=h*.28, mw=w-2*mx, mh=h*lerp(.4,.48,u);
        function paper(x,y,size){
          box(C.ink,x-2,y-2,size+4,size*1.16+4);
          box(C.white,x,y,size,size*1.16);
          for(var j=0;j<4;j++)box(j===2?C.red:C.ink,x+size*.13,y+size*(.16+.22*j),size*(j===3?.42:.74),size*(j===2?.14:.07));
        }
        // Socket and plug stay outside the machine.
        var sx=.94*w,sy=h*.85,ex=sx-w*(.045+.2*unplug),ey=sy+h*(.09*unplug+.07*Math.sin(unplug*Math.PI*2));
        box(ink,sx-.04*w,sy-.06*h,.08*w,.12*h);
        box(unplug>.05?C.ink:C.mint,sx-.03*w,sy-.04*h,.06*w,.08*h);
        ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(mx+mw*.75,my+mh);
        ctx.bezierCurveTo(w*.64,h*.97,ex-w*.12,ey,ex,ey);ctx.stroke();
        box(ink,ex-w*.04,ey-7,w*.045,14);box(C.blue,ex,ey-5,w*.036,10);
        box(ink,mx,my,mw,mh);box(bg,mx+5,my+5,mw-10,mh-10);
        box(ink,w*.47,my+mh,w*.06,h*.08);box(ink,w*.37,my+mh+h*.08,w*.26,5);
        ctx.save();ctx.globalAlpha=1-ease(seg(z,.25,.5));
        for(var j=0;j<3;j++)paper(w*(.007+j*.024),h*(.36+j*.04),w*.12);
        word('?',w*.33,h*.52);arrow(ink,3,w*.39,h*.5,w*.58,h*.5,9);
        paper(w*.605,h*.4,w*.095);arrow(ink,3,w*.77,h*.5,w*.84,h*.5,9);paper(w*.86,h*.4,w*.13);
        ctx.restore();
        ctx.save();ctx.globalAlpha=ease(seg(z,.25,.5));
        var cy=my+mh*.5,step=Math.min(3,Math.floor(seg(z,.4,1)*4));
        ['Documents','Small pieces','Search','Answer'].forEach(function(label,i){
          var x=mx+mw*(.16+i*.22);
          if(!i)paper(x-w*.04,cy-w*.046,w*.08);
          if(i===1)for(var j=0;j<3;j++)box(j===1?C.red:ink,x-w*.04,cy+(j-1)*h*.05,w*.08,5);
          if(i===2){
            ctx.beginPath();ctx.arc(x-4,cy-4,w*.031,0,TAU);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke();
            path(ink,3,[[x+w*.02,cy+w*.02],[x+w*.052,cy+w*.052]]);
          }
          if(i===3)paper(x-w*.04,cy-w*.046,w*.08);
          if(i<3)arrow(ink,2,x+mw*.075,cy,x+mw*.15,cy,6);
          if(step===i)word(label,w*.5,my+mh*.88);
        });
        word('?',w*.5,my+mh*.24);ctx.restore();
      }else if(kind==='handshake'){
        word('Phone',x,h*.29);word('Server',r,h*.29);
        box(ink,x,h*.34,3,h*.53);box(ink,r,h*.34,3,h*.53);
        ['A new key','Key and proof','My proof'].forEach(function(label,i){
          var y=h*(.47+.18*i),a=i===1?r:x,b=i===1?x:r,f=seg(z,i/3,(i+1)/3);
          word(label,w*.5,y-8);
          arrow(ink,2,a,y,b,y,10);
          if(f>0)box(ink,lerp(a,b,f)-7,y-7,14,14);
        });
      }else{
        word('Two drafts',w*.5,h*.29);
        for(var n=0;n<2;n++){
          var left=w*(.25+n*.29),top=h*.35;
          box(ink,left,top,w*.21,h*.24);
          for(var j=0;j<3;j++)box(bg,left+w*.03,top+h*(.05+j*.056),w*(j===2?.08:.15),3);
          path(ink,2,[[left+w*.105,h*.59],[w*.5,h*.7]]);
        }
        box(ink,w*.5-9,h*.7-9,18,18);
        word(choice||'Waiting for approval',w*.5,h*.86);
      }
      ctx.restore();
    }
    return { hit:hit,pick:function(x,y){return nameOf(hit(x,y));}, layout: layout, frame: frame, model: model, mini: mini, themes: THEMES, geo: function () { return geo; } };
  }
  var stack={};
  stack[ID.atlas]=[0,1,3,4];stack[ID.ember]=[0,1,4];stack[ID.herald]=[1,5];
  stack[ID.enclave]=[1,5];stack[ID.beacon]=[2,1,5];
  var colors=['#ffda29','#70f1bf','#f6b4ed','#82caff','#ff805d','#c2a2ff'];
  function focus(c){return c<4.18?ID.atlas:c<4.34?ID.ember:c<4.49?ID.enclave:c<4.69?ID.beacon:ID.herald;}
  // Trace the name's footprint towards the eye. A taller neighbour can
  // intersect it anywhere between this roof and the neighbour's top.
  function clearRoof(tiles,b,dx,dy){
    var x=b.x+b.w*.5,y=b.y+b.h*(b.study===0?.21:.5);
    return !tiles.some(function(other){
      var height=other.z1-b.z1;
      if(height<=0)return false;
      var lo=0,hi=height;
      function slab(p,d,a,z){
        if(Math.abs(d)<1e-8)return p>a&&p<z;
        var start=(a-p)/d,end=(z-p)/d;
        lo=Math.max(lo,Math.min(start,end));hi=Math.min(hi,Math.max(start,end));
        return lo<hi;
      }
      return slab(x,dx,other.x-b.w*.47,other.x+other.w+b.w*.47)&&
        slab(y,dy,other.y-b.h*.21,other.y+other.h+b.h*.21);
    });
  }
  function lights(b,f,row,rows){
    if(f.from===f.to)return f.to==='dark';
    var switched=f.lightStep>=b.switchAt+b.duration*((row||0)+.5)/(rows||1);
    return switched?f.to==='dark':f.from==='dark';
  }
  function projects(c){return c<0?40:c<3.25?0:1+Math.ceil(seg(c,3.52,3.91)*39);}
  function riseLot(b,c){
    if(c<0)return 1;
    if(!b.order)return c<3.52?0:.56+.44*ease(seg(c,3.52,3.72));
    return ease((c-3.52-(b.order-1)*.01)/.035);
  }
  window.ZoomWorld = World; window.ZoomMath = { clamp: clamp, lerp: lerp, ease: ease, seg: seg, projects:projects,cases:cases,ID:ID,clearRoof:clearRoof,lights:lights,riseLot:riseLot, colors:colors, layers:stack, focus:focus };
})();
