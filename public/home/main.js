(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var X = window.ZoomMath, clamp = X.clamp, lerp = X.lerp, ease = X.ease, seg = X.seg, root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)'), fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var dive = $('#dive'), stage = $('.dv-stage'), cv = $('#world'), g2 = cv.getContext('2d'), panels = $$('.lv'), W = 0, H = 0, bleed = 0, frameKey = '', dpr = 1, phone = false, D = 0, dirty = true, raf = 0, tweens = {}, man = null, loupe = null, ran = null;

  /* The dive, in screens of scroll. h = hold on a level, z = zoom to the next, then people, then all the way out. */
  var SEG = [['h0',.45],['z0',.7],['h1',1.55],['z1',.85],['h2',1.35],['z2',.7],['h3',1.55],['z3',.7],['h4',1],['z4',.8],
    ['developer',1.35],['floor',1.4],['people',3.4],['awards',1.2],['tower',1.8],['alchemy',2.45],['hashirai',1.8],['personal',1.55],['city',2.1],['o0',.8],['end',.35]];
  var AT = {}, TOTAL = 0, RANGE = {}, turn = 0, timeMode = false;
  SEG.forEach(function (s) { AT[s[0]] = [TOTAL, TOTAL + s[1]]; TOTAL += s[1]; });
  function at(id,p) { return lerp(AT[id][0],AT[id][1],p); }
  panels.forEach(function(el,i){ RANGE[el.id] = AT[i<5?'h'+i:el.id]; });
  var STOPS = [0,at('h1',.5),at('h2',.6),at('h3',.85),at('h4',.5),at('developer',.12)];
  var YEARS = [at('city',.42),at('hashirai',.015),at('alchemy',.015),at('people',.32),STOPS[5]];
  var dates = [[AT.developer[0],6],[AT.floor[0],6],[AT.people[0],27],[AT.awards[0],29],[at('awards',.52),36],[AT.tower[0],45],[AT.alchemy[0],64],[at('alchemy',.32),71],[at('alchemy',.72),84],[AT.hashirai[0],87],[TOTAL,87]];
  var months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  function dateAt(d){
    var j=1;
    while(j<dates.length-1 && dates[j][0]<d) j++;
    var a=dates[j-1],b=dates[j],m=Math.floor(lerp(a[1],b[1],seg(d,a[0],b[0])));
    return months[m%12]+' '+(2019+Math.floor(m/12));
  }
  function depth(d,stops){
    var i=0;
    while(i<3 && (stops===YEARS?d<stops[i+1]:d>stops[i+1])) i++;
    return i+seg(d,stops[i],stops[i+1]);
  }
  function measure(name) {
    var el = $('[data-m="' + name + '"]'), lv = el && el.closest('.lv'); if (!lv || !el.offsetWidth) return null;
    var keep = lv.style.transform; lv.style.transform = 'none'; var a = el.getBoundingClientRect(), b = lv.getBoundingClientRect(); lv.style.transform = keep;
    return a.width ? { x: a.left - b.left, y: a.top - b.top, w: a.width } : null;
  }
  /* where a scene's words start and end, so the picture can keep clear of them */
  function edges(selector){
    var el=$(selector),lv=el&&el.closest('.lv');if(!lv||!el.offsetHeight)return null;
    var keep=lv.style.transform;lv.style.transform='none';var a=el.getBoundingClientRect(),b=lv.getBoundingClientRect();lv.style.transform=keep;
    return {top:a.top-b.top,bottom:a.bottom-b.top};
  }
  var world = window.ZoomWorld(measure,edges);

  function stateAt(d) {
    var k = 0; while (k < SEG.length - 1 && d >= AT[SEG[k][0]][1]) k++; var id = SEG[k][0], p = clamp((d - AT[id][0]) / SEG[k][1], 0, 1);
    var s = { level: 0, t: 0, city: 0, flow: 0, run: 0, lens: 0, out: false, power: 0, people: { n: 1, f1: 0, f2: 0, f3: 0 }, id: id, p: p }, n = +id[1];
    if (id[0] === 'h' && k<10) { s.level = n; s.power = n; }
    else if (id[0] === 'z') { s.level = n; s.t = p; s.power = n + p; }
    if (id === 'h0') s.lens = 1; if (id === 'z0') s.lens = 1 - seg(p, .02, .24);
    s.city = id==='h1' ? seg(p,.56,.94) : id==='z1' ? 1-seg(p,0,.26) : 0;
    if(id==='z1') s.t=seg(p,.26,1);
    s.flow=seg(d,AT.h2[0],AT.h2[1]); s.run=seg(d,AT.h3[0],AT.h3[1]);
    s.shown=s.t>.65?s.level+1:s.level;
    s.career=-1; s.angle=0; s.time=d>=AT.developer[0] && d<AT.end[0];
    if(d>=AT.developer[0]){
      var q=s.people, c=id==='awards'?3+p*.25:id==='tower'?3.25+p*.75:Math.min(8,k-10+p-(k>13?1:0));
      s.career=c; s.level=5; s.shown=Math.min(13,k-5); s.out=true;
      q.n=1+9*ease(seg(c,1,1.68))+40*ease(seg(c,2,2.29));
      q.f1=seg(c,2.51,2.62); q.f2=seg(c,2.67,2.78); q.f3=seg(c,2.83,2.94);
      if(man && man.id===id){q.n=man.n;q.f1=man.f[0];q.f2=man.f[1];q.f3=man.f[2];}
      s.city=1-ease(seg(c,7.62,7.97)); s.angle=turn*ease(seg(c,6.95,7.01));
      if(c>=8){s.level=0;s.t=id==='end'?0:1-p;s.shown=s.t>.65?1:0;s.lens=1-seg(s.t,.02,.24);}
    }
    return s;
  }
  var cuts=[0,STOPS[1],at('h2',.99),at('h3',.99),STOPS[4],STOPS[5],at('developer',.9),at('floor',.9),YEARS[3],at('people',.64),at('people',.8),at('people',.98),at('awards',.42),at('awards',.83),at('tower',.55),at('tower',.96),at('alchemy',.15),at('alchemy',.3),at('alchemy',.46),at('alchemy',.60),at('alchemy',.91),at('alchemy',.99),at('hashirai',.89),at('personal',.95),YEARS[0],at('city',.99),AT.end[0]];
  function calmD(d){var i=1;while(i<cuts.length && d>=(cuts[i-1]+cuts[i])/2)i++;return cuts[i-1];}

  /* ---------- the function on level three ---------- */
  var lines = $$('#code .dv-ln'), dangerSteps=[0,1,2,3,4,5,6,7,8], safeSteps=[0,1,2,9,10,11,12];
  var fixButtons=$$('.dv-fix button'), teamSlider=$('#size'), floorSlider=$('#floorSize');
  function steps(danger) { return danger?dangerSteps:safeSteps; }
  function light(run) {
    var list = steps(ran ? ran.danger : true), upto = ran ? ran.k : Math.floor(run * list.length + .001), dec = ran && !ran.danger ? 12 : 7;
    lines.forEach(function (l, i) { var at = list.indexOf(i), on = at > -1 && at < upto; l.classList.toggle('dv-on', on); l.classList.toggle('dv-dec', on && i === dec); });
  }
  function verdict(a, danger) { return danger ? a === 'yes' : /^(y|Y|yes|YES|Yes)$/.test(a); }
  $('#try').addEventListener('submit', function (e) {
    e.preventDefault(); var a = $('#answer').value, danger = $('#danger').checked, ok = verdict(a, danger); ran = { danger: danger, k: 0 };
    log.add('“'+(a||'blank')+'” counted as '+(ok?'yes':'no'));
    $('#verdict').textContent = 'You typed ' + (a ? '“' + a + '”' : 'nothing') + '. ' + (ok ? 'That counts as a yes, so the cleanup starts.' : 'That counts as a no, so nothing is removed.');
    var n = steps(danger).length; tween('run', 0, n, calm.matches ? 1 : 1100, function (v) { if (ran) ran.k = Math.ceil(v); });
  });
  $('#danger').addEventListener('change', function () { ran = null; $('#verdict').textContent = this.checked ? 'With danger items, only a lowercase yes will do.' : 'Without danger items, y or yes will do.'; wake(); });

  /* ---------- people controls ---------- */
  function people() { if (!man) { var q = stateAt(calm.matches?calmD(D):D).people; man = { at:D,id:qId(), n: Math.round(q.n), f: [q.f1 > .5 ? 1 : 0, q.f2 > .5 ? 1 : 0, q.f3 > .5 ? 1 : 0] }; } return man; }
  function qId(){return stateAt(calm.matches?calmD(D):D).id;}
  $('#floorSize').addEventListener('input', function(){people().n=+this.value;wake();});
  $('#size').addEventListener('input', function () { people().n = +this.value; wake(); });
  fixButtons.forEach(function (b, i) { b.addEventListener('click', function () { var m = people(), to = m.f[i] > .5 ? 0 : 1; if(to)log.add(b.querySelector("b").textContent); if (to && m.n < 20) { tween('n', m.n, 50, 700, function (v) { if (man) man.n = v; }); } for (var j = 0; j < 3; j++) { if ((to && j <= i) || (!to && j >= i)) (function (j) { tween('f' + j, m.f[j], to, 800, function (v) { if (man) man.f[j] = v; }); })(j); } }); });

  /* ---------- small clock ---------- */
  function tween(k, a, b, ms, f) { if (calm.matches) { f(b); wake(); return; } tweens[k] = { a: a, b: b, ms: ms, f: f, t0: performance.now() }; wake(); }
  function wake() { dirty = true; if (!document.hidden && !raf) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0; var k; for (k in tweens) { var w = tweens[k], p = clamp((now - w.t0) / w.ms, 0, 1); w.f(lerp(w.a, w.b, k==='returning'?p:ease(p))); dirty = true; if (p >= 1) delete tweens[k]; }
    if (dirty) { dirty = false; draw(); } for (k in tweens) { wake(); break; }
  }

  /* ---------- draw ---------- */
  var ruler = $('#ruler'), thumb = $('#thumb'), power = $('#power'), tag = $('#tag'), marks = $$('#ruler button'), last = {};
  function set(el, k, v) { var id = (el.id || el.dataset.l || k) + k; if (last[id] !== v) { last[id] = v; if (k === 'text') el.textContent = v; else el.style.setProperty(k, v); } }
  var log=makeLog(wake),prior=0,beat=0,lastHash='',initialHash=location.hash,ready=false;
  var links=['sentence','work','system','function','line','2019','floor','2021','awards','tower','2024','2026','personal','city','end'];
  var destinations=STOPS.concat([at('floor',.86),YEARS[3],at('awards',.82),at('tower',.97),at('alchemy',.2),at('hashirai',.91),at('personal',.8),YEARS[0],AT.end[0]+.1]);
  function restore(){
    var hash=(ready?location.hash:initialHash).slice(1),index=links.indexOf(hash);
    ready=true;stopTrip();lastHash=hash;
    if(index<0)index=panels.findIndex(function(el){return el.id===hash;});
    if(index>=0 && dive.offsetHeight)window.scrollTo(0,toY(destinations[index]));
    onscroll();wake();
  }
  var selected=-1,skillButtons=$$('#skills button');
  skillButtons.forEach(function(b,i){
    b.style.setProperty('--layer',X.colors[i]);
    b.onclick=function(){
      selected=selected===i?-1:i;
      if(selected>=0)log.add('Explored '+b.textContent);
      wake();
    };
  });
  var gate=0;
  $('#publish').onclick=function(){
    log.add('Said yes to Herald');
    tween('gate',gate,1,350,function(v){gate=v;});
  };
  function idSkill(s){
    if(s.id!=='alchemy'){selected=-1;gate=0;return -1;}
    s.gate=gate;
    $('#publish').hidden=selected>=0||s.career<4.89;
    $('#publish').textContent=gate===1||s.career>=4.985?'Yes. Gate open.':'Say yes to Herald';
    $('#matches').hidden=selected<0&&s.career>=4.89;
    var focus=X.focus(s.career),tiles=world.geo().tiles;
    skillButtons.forEach(function(b,i){
      b.setAttribute('aria-pressed',String(i===selected));
      b.classList.toggle('lit',selected<0?X.layers[focus].includes(i):selected===i);
    });
    var names=Object.keys(X.layers).filter(function(k){return X.layers[k].includes(selected);}).map(function(k){return tiles[k].n;});
    set($('#matches'),'text',selected<0?'':names.join(', '));
    return selected;
  }
  var tower=$('#tower .dv-tx'),study=-1,openStudies=document.createElement('button');
  openStudies.textContent='See 16 case studies';
  openStudies.className='dv-studies-open';
  tower.appendChild(openStudies);
  var studies=document.createElement('div'),sheet=document.createElement('dialog');
  studies.className='dv-studies';
  studies.innerHTML='<b id="studyTitle">16 case studies</b><div class="dv-grid"></div><div class="dv-detail"></div>';
  tower.appendChild(studies);
  sheet.className='dv-sheet';
  sheet.setAttribute('aria-labelledby','studyTitle');
  sheet.innerHTML='<button>Close</button>';
  document.body.appendChild(sheet);
  var closeStudies=$('button',sheet);
  function highlight(i){
    if(study===i)return;
    study=i;
    studyLinks.forEach(function(a,j){a.classList.toggle('dv-current',i===j);});
    $('.dv-detail',studies).textContent=i<0?'':X.cases[i].line;
    wake();
  }
  var studyLinks=X.cases.map(function(item,i){
    var a=item.link.cloneNode(false);
    a.textContent=item.n;
    a.onpointerenter=a.onfocus=function(){highlight(i);};
    a.onpointerleave=function(){highlight(studyLinks.indexOf(document.activeElement));};
    a.onblur=function(){highlight(-1);};
    $('.dv-grid',studies).appendChild(a);
    return a;
  });
  function shut(){
    if(!sheet.open)return;
    if(sheet.close)sheet.close();else sheet.open=false;
    tower.appendChild(studies);highlight(-1);
    openStudies.focus({preventScroll:true});
  }
  openStudies.onclick=function(){
    if(!phone||qId()!=='tower')return;
    sheet.appendChild(studies);
    if(sheet.showModal)sheet.showModal();else sheet.open=true;
    closeStudies.focus();
  };
  closeStudies.onclick=shut;
  sheet.oncancel=function(e){e.preventDefault();shut();};
  sheet.onkeydown=function(e){
    if(e.key==='Escape'){e.preventDefault();shut();return;}
    if(e.key!=='Tab')return;
    var last=studyLinks[studyLinks.length-1];
    if(e.shiftKey&&e.target===closeStudies||!e.shiftKey&&e.target===last){
      e.preventDefault();(e.shiftKey?last:closeStudies).focus();
    }
  };
  cv.addEventListener('pointermove',function(e){
    if(qId()!=='tower'||phone)return;
    var b=world.hit(e.offsetX,e.offsetY);
    highlight(b&&b.study!=null?b.study:-1);
  });
  cv.addEventListener('pointerleave',function(){highlight(studyLinks.indexOf(document.activeElement));});
  function track(s,d,th){
    if(s.id!=='tower'||!phone)shut();
    if(s.id!=='tower')highlight(-1);
    s.study=study;
    if(d>=AT.h3[0]&&prior<AT.h3[0])log.add('Reached the function');
    if(d>=AT.people[0]&&prior<AT.people[0])log.add('Passed 2021');
    ['Clear ownership','Decision records','Architecture guild'].forEach(function(name,i){
      var point=at('people',[.62,.78,.94][i]);
      if(prior<point&&d>=point)log.add(name);
    });
    if(prior<AT.awards[0]&&d>=AT.awards[0])log.add('Reached the awards');
    prior=d;s.log=log;
    s.skill=idSkill(s);
    if(s.id==='tower'){
      var count=X.projects(s.career);
      set($('#total'),'text',count===40?'40+':String(count));
    }
    if(phone && s.shown>=1 && panels[s.shown]){
      var tx=panels[s.shown].querySelector('.dv-tx');
      if(tx&&tx.offsetHeight)s.caption=tx.offsetTop+tx.offsetHeight+10;
    }
    var idx=s.id==='end'||s.id==='o0'?14:s.shown;
    if(beat!==idx){if(beat===13&&document.activeElement===cv)cv.blur();beat=idx;attempt=0;idle();}
    if(ready && dive.offsetHeight && window.scrollY<=span() && lastHash!==links[idx]){
      lastHash=links[idx];
      try{history.replaceState(history.state,'','#'+lastHash);}catch{}
    }
    var era=s.id==="awards"?-1:Math.floor(s.career)-3;
    if(era>=0&&era<=4){
      var dark=th==='dark',colors=[dark?'#002e25':'#005541','#11131b',dark?'#132998':'#1738e6',dark?'#090a10':'#f7f7f0',dark?'#1b1702':'#ffd42a'];
      s.ground=colors[era];s.before=colors[era-1]||world.themes[th].g[5];s.fore=era>=3&&!dark?'#101116':'#ffffff';
      s.wipe=calm.matches?1:ease(seg(s.p,0,.19));
      if(phone&&s.career>4.73&&s.career<6.23){
        var words=$('#hashirai .dv-tx'),bottom=words.offsetHeight?words.offsetTop+words.offsetHeight:54+H*.47;
        s.ledgerBottom=lerp(H*(H<680?.44:.32),bottom+4,ease(seg(s.career,4.73,5))*(1-ease(seg(s.career,6,6.23))));
      }
    }
  }
  function draw() {
    var d = calm.matches ? calmD(D) : D, s = stateAt(d), th = root.dataset.theme, G; if(man && man.id!==s.id){man=null;delete tweens.n;delete tweens.f0;delete tweens.f1;delete tweens.f2;}
    track(s,d,th);
    var returning=journey||preview;
    if(returning&&returning.landed&&s.id==='h0')s.lens=seg(returning.p||0,.955,1);
    if(s.time!==timeMode){
      timeMode=s.time;
      $('#unit').textContent=timeMode?'Time':'Zoom';
      ruler.setAttribute('aria-label',timeMode?'Career timeline':'Zoom depth');
      marks.forEach(function(b,i){
        b.hidden=timeMode&&i===5;
        $('b',b).textContent=(timeMode?['Today','2026','2024','2021','2019','']:['1×','10×','100×','1,000×','10,000×','People'])[i];
        $('span',b).textContent=(timeMode?['The city','Hashirai','Tech Alchemy','Team lead','SoluLab','']:['The idea','The work','The system','The function','One line','The way out'])[i];
      });
    }
    set($('#hint'),'text',s.out?'That is what the full stop holds.':(matchMedia('(pointer: coarse)').matches?'Swipe up':'Scroll')+' to zoom in');
    $('#hint').classList.toggle('dv-end',s.id==='end');
    cv.tabIndex=s.id==='city'?0:-1;
    cv.setAttribute('aria-hidden',String(s.id!=='city'));
     s.loupe = loupe && !s.city && s.shown < 3 && (s.t < .05 || s.t > .97) ? loupe : null;
    var mats=world.frame(g2,dpr,s,th); G=world.themes;
    panels.forEach(function (p) {
      var i=+p.dataset.l, m=mats[i>=5?5:i], k=m?m[0]:0, /* words wait until their own ground is solid */ show=i===s.shown && k>(i>1&&i<5?.82:.72) && k<1.18 && !(s.out&&i===1);
      if(!show && p.contains(document.activeElement))document.activeElement.blur();
      p.style.visibility = show ? 'visible' : 'hidden'; if (show) p.style.transform = 'matrix(' + m.map(function (v) { return +v.toFixed(5); }).join(',') + ')';
      var act = show; if (p._act !== act) { p._act = act; p.classList.toggle('dv-live', act); if ('inert' in p) p.inert = !act; }
    });
    /* the menu keeps the old scene's colour until the next one has reached it */
    var level=s.id==='o0'?(s.t>.94?1:0):s.shown>=9?1:s.shown>=5?5:s.id[0]==='z'?s.level+(s.t>.94?1:0):s.shown;
    stage.style.setProperty('--hc',s.fore||G[th].t[level]);stage.style.setProperty('--hg',s.ground||G[th].g[level]);
    stage.classList.toggle('dv-era',!!s.ground);
    stage.classList.toggle('dv-wipe',!!s.ground&&s.wipe<1);
    light(s.run);
    if(s.shown===6||s.shown===7){
    var mo = world.model(s.people); set($('#n'), 'text', String(mo.n)); set($('#ln'), 'text', mo.now.toLocaleString('en-US')); set($('#ln2'), 'text', mo.now === 1 ? 'line' : 'lines'); set($('#why'), 'text', (s.people.f1 > .01 ? 'left in this model, from ' + mo.all.toLocaleString('en-US') + '.' : mo.n === 1 ? 'One person. Nobody to wait for.' : 'between them. Every pair is one more conversation.'));
    if(s.shown===6){floorSlider.value=mo.n;set($('#fn'),'text',String(mo.n));set($('#fl'),'text',String(mo.all));}
    teamSlider.value=mo.n; fixButtons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(s.people['f' + (i + 1)] > .5)); });
    }
    var pw = Math.pow(10, s.power), lab = (pw < 10 ? Math.round(pw * 10) / 10 : pw < 100 ? Math.round(pw) : Math.round(pw / 10) * 10).toLocaleString('en-US') + '×'; if(timeMode)lab=d>=AT.city[0]?'Today':dateAt(d); set(power, 'text', lab); 
    var pos=s.out&&!timeMode?0:depth(d,timeMode?YEARS:STOPS);
    ruler.style.setProperty('--p',pos/4); ruler.setAttribute('aria-valuenow',pos.toFixed(2)); ruler.setAttribute('aria-valuetext',lab);
    marks.forEach(function(b,i){b.classList.toggle('dv-on',i===(timeMode?(lab==='Today'?0:+lab.slice(-4)>=2026?1:+lab.slice(-4)>=2024?2:+lab.slice(-4)>=2021?3:4):Math.round(pos)));});
  }
  /* A phone's browser bar comes and goes while scrolling. The scene is laid out for the small screen and stays put,
     the picture runs on below it, and the ruler sits on the edge you can see. */
  var probe=document.createElement('div');
  probe.setAttribute('aria-hidden','true');probe.style.cssText='position:absolute;top:0;width:0;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  function screenHeight(unit){probe.style.height='0';probe.style.height='100'+unit;var h=probe.offsetHeight;probe.style.height='0';return h||window.innerHeight;}
  function size(quiet) {
    var old=D, preserve=W && D>0 && D<TOTAL, small=screenHeight('svh'), full=Math.max(small,screenHeight('lvh'));
    var key=[root.clientWidth,window.innerWidth,small,full,window.devicePixelRatio].join();
    if(quiet===true&&key===frameKey){onscroll();wake();return;}
    frameKey=key;bleed=full-small;[750,730,650].forEach(function(n){root.classList.toggle('low'+n,small<=n);});stage.style.height=full+'px';root.style.setProperty('--bleed',bleed+'px');
    var strip = $('.dv-strip'); phone = window.innerWidth < 900 || matchMedia('(orientation:portrait)').matches; W = (root.clientWidth || window.innerWidth) - (phone ? 0 : (strip && strip.offsetWidth) || 150); H = small - (phone ? (strip && strip.offsetHeight) || 62 : 0); dpr = Math.min(2, window.devicePixelRatio || 1,4096/W,4096/(H+bleed),Math.sqrt(15000000/(W*(H+bleed))));
    openStudies.hidden=!phone;
    ruler.setAttribute('aria-orientation',phone?'horizontal':'vertical');root.style.setProperty('--vw', W + 'px'); root.style.setProperty('--vh', H + 'px'); cv.width = Math.round(W * dpr); cv.height = Math.round((H + bleed) * dpr); cv.style.width = W + 'px'; cv.style.height = H + bleed + 'px'; world.layout(W, H, phone, bleed); minis.forEach(function (m) { m.size(); }); if(preserve && dive.offsetHeight)window.scrollTo(0,toY(old));onscroll(); wake();
  }

  /* ---------- scroll is depth ---------- */
  function span() { return Math.max(1, dive.offsetHeight - (stage.offsetHeight || window.innerHeight)); }
  function toY(d) { return dive.offsetTop + d / TOTAL * span(); }
  function onscroll() { var previous=D; if (dive.offsetHeight) D = clamp((window.scrollY - dive.offsetTop) / span(), 0, 1) * TOTAL; if(man && !tweens.n && Math.abs(D-man.at)>.19)man=null;
    stage.classList.toggle('dv-pin',phone&&D<TOTAL);
    tag.style.opacity=0; idle(); if (loupe && D !== loupe.d) loupe = null; after(); if(previous!==D)wake(); }
  dive.style.setProperty("--distance", 'calc(' + (TOTAL * 100) + 'vh + 100vh)');
  var trip = 0; function stopTrip() { if (trip) { cancelAnimationFrame(trip); trip = 0; } }
  function fly(to, ms, shape) { idle(); stopTrip(); var from = D, t0 = performance.now(); if (calm.matches) { window.scrollTo(0, toY(to)); return; } (function go(now) { var p = clamp((now - t0) / ms, 0, 1); window.scrollTo(0, toY(shape ? shape(p) : lerp(from, to, ease(p)))); trip = p < 1 ? requestAnimationFrame(go) : 0; })(t0); }
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { window.addEventListener(e, function (ev) { if (ev.target && ev.target.closest && ev.target.closest('.dv-trip,#theme')) return; stopTrip(); }, { passive: true }); });
  for(var tickIndex=0;tickIndex<=40;tickIndex++){
    var mark=document.createElement('i');
    mark.style.top=tickIndex*2.5+'%';mark.setAttribute('aria-hidden','true');ruler.appendChild(mark);
  }
  $('#t10').addEventListener('click', function () { fly(TOTAL - .1, 10000, function (p) { return p * (TOTAL - .1); }); });
  $('#t120').addEventListener('click', function () { /* linger on the holds, travel between them */
    var w = SEG.map(function (s) { return s[1] * (/^(?!z|o0)/.test(s[0]) ? 2.6 : 1); }), sum = w.reduce(function (a, b) { return a + b; }, 0);
    fly(TOTAL - .1, 120000, function (p) { var q = p * sum, i = 0; while (i < w.length - 1 && q > w[i]) { q -= w[i]; i++; } return Math.min(TOTAL - .1, AT[SEG[i][0]][0] + q / w[i] * SEG[i][1]); });
  });
  $('#tall').addEventListener('click', function () { stopTrip(); window.scrollTo(0, $('#check').offsetTop); });
  function jump(i){var to=(timeMode?YEARS:STOPS)[i];fly(to,950+Math.abs(to-D)*95);}
  marks.forEach(function(b,i){b.addEventListener('click',function(){jump(i);});});
  var dragging;
  thumb.addEventListener('pointerdown',function(e){e.preventDefault();thumb.setPointerCapture(e.pointerId);dragging=timeMode?YEARS:STOPS;});
  thumb.addEventListener('pointermove',function(e){
    if(!dragging)return;
    var r=ruler.getBoundingClientRect(),p=4*clamp(phone?(e.clientX-r.left)/(r.width*(dragging===YEARS?1:.8)):(e.clientY-r.top)/r.height,0,1),i=Math.min(3,p|0);
    window.scrollTo(0,toY(lerp(dragging[i],dragging[i+1],p-i)));
  });
  thumb.addEventListener('lostpointercapture',function(){dragging=null;});
  ruler.addEventListener('keydown',function(e){
    var k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
    if(k&&e.key.match(/Left|Right/)){e.preventDefault();fly(destinations[clamp(beat+k,0,14)],900);return;}
    if(k){e.preventDefault();jump(clamp(Math.round(depth(D,timeMode?YEARS:STOPS))+k,0,timeMode?4:5));}
  });
  function jumpToStart(){fly(STOPS[5],2100);}
  $('a[href="#jobs"]').onclick=function(e){if(!calm.matches){e.preventDefault();jumpToStart();}};
  $('#watch').onclick=function(){D=TOTAL;jumpToStart();};
  var timer,hideTimer,prompt=$('#idle'),attempt=0,started=false,first=$('#hint'),holding=false;
  var next=['the city','the system','one real function','the word yes','2019, one developer','the first ten desks','2021, the team grows','two awards','40+ projects','2024, Tech Alchemy','2026, your record','my independent work','the whole city','the full stop'];
  function inUse(){ /* a field, or something reached with the keyboard; a button that was only clicked keeps focus and must not silence the hint */
    var e=document.activeElement;if(!e||e===document.body)return false;if(e.matches('input'))return true;
    try{return e.matches(':focus-visible');}catch{return false;}
  }
  function busy(){return document.hidden||holding||trip||dragCity||dragging||D>=AT.end[0]||inUse();}
  function dismiss(){
    clearTimeout(hideTimer);prompt.hidden=true;
    stage.classList.remove('dv-nudge','dv-start');
  }
  function idle(){
    clearTimeout(timer);dismiss();
    if(D>0)started=true;
    if(attempt>=3||busy())return;
    timer=setTimeout(function(){
      if(busy())return;
      if(!started&&D===0){
        stage.classList.add('dv-start');$('#announce').textContent=first.textContent;return;
      }
      if(!next[beat])return;
      var active=panels[beat],code=phone&&active.querySelector('.dv-src'),text=code||active.querySelector('.dv-code')||active.querySelector('.dv-say,.dv-tx');
      var edge=text&&text.getBoundingClientRect(),rect=stage.getBoundingClientRect();
      prompt.style.bottom='';
      /* on a phone the map and the chart reach the ruler, so there it sits in the gap under the words */
      if(phone&&(beat===1||beat===2)&&edge)prompt.style.bottom=(H-(edge.bottom-rect.top+36)+64+bleed)+'px';
      else if(edge&&edge.bottom>rect.top+H-40&&(code||edge.right>rect.left+W*.48)){
        var room=edge.top-rect.top;
        if(code||room<100)return;
        prompt.style.bottom=(H-room+(phone?62:0)+2+bleed)+'px';
      }
      prompt.textContent='Keep scrolling: '+next[beat];prompt.hidden=false;
      if(!calm.matches)stage.classList.add('dv-nudge');
      attempt++;hideTimer=setTimeout(dismiss,3600);
      if(attempt<3)timer=setTimeout(function retry(){
        if(busy())return;
        prompt.hidden=false;if(!calm.matches)stage.classList.add('dv-nudge');
        hideTimer=setTimeout(dismiss,3600);if(++attempt<3)timer=setTimeout(retry,30000);
      },15000);
    },!started&&D===0?1200:7000);
  }
  first.onclick=function(){if(D<AT.z0[0])fly(STOPS[1],1450);};
  ['pointermove','pointerdown','pointerup','pointercancel','touchstart','touchend','keydown','focusout','focusin','wheel'].forEach(function(type){
    window.addEventListener(type,function(){
      if(type==='pointerdown')holding=true;
      if(type==='pointerup'||type==='pointercancel')holding=false;
      if(!started&&!D&&type!=='wheel')return;
      idle();
    },{passive:true});
  });
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){stopTrip();ran=null;man=null;holding=false;dragging=dragCity=null;tweens={};$('#iris').style.display='none';}
    idle();wake();
  });
  window.addEventListener('hashchange',restore);
  window.addEventListener('pagehide',function(){stopTrip();dismiss();delete tweens.iris;$('#iris').style.display='none';});
  window.addEventListener('blur',function(){holding=false;dragging=dragCity=null;dismiss();});
  window.addEventListener('focus',idle);
  window.addEventListener('pageshow',function(e){if(e.persisted){onscroll();wake();}});
  var dragCity=null;
  function exploring(){return D>=AT.city[0] && D<AT.o0[0];}
  cv.setAttribute('aria-label','Turn the city with the left and right arrow keys');
  cv.addEventListener('keydown',function(e){if(exploring() && /^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();turn=clamp(turn+(e.key==='ArrowLeft'?-.15:.15),-1,1);wake();}});
  cv.onpointerdown=function(e){if(exploring()){dragCity={x:e.clientX,start:turn};cv.setPointerCapture(e.pointerId);}};
  cv.onlostpointercapture=function(){dragCity=null;};
  cv.onpointerup=function(e){dragCity=null;if(exploring())identify(e);};
  function identify(e){
    var name=world.pick(e.offsetX,e.offsetY);
    tag.style.opacity=name?1:0;
    if(name){tag.textContent=name;tag.style.transform='translate('+clamp(e.offsetX+10,6,W-tag.offsetWidth-6)+'px,'+Math.max(phone?56:84,e.offsetY-tag.offsetHeight-6)+'px)';}
  }
  /* ---------- loupe and crosshair ---------- */
  stage.addEventListener('pointermove', function (e) { if(exploring()){
    if(dragCity){turn=clamp(dragCity.start+(e.clientX-dragCity.x)*3/W,-1,1);wake();tag.style.opacity=0;}
    else if(e.target===cv)identify(e);else tag.style.opacity=0;
    return;
  } tag.style.opacity=0; if (!fine.matches || e.pointerType === 'touch') return; var r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, on = !(e.target.closest && e.target.closest('a,button,input,label,pre,.dv-strip,form')); tag.style.transform = 'translate(' + (x + 16) + 'px,' + Math.max(84,y+14) + 'px)';  var a = world.geo() && world.geo().art, over = a && x > a.x - 10 && x < a.x + a.w + 10 && y > a.y && y < a.y + a.h, had = !!loupe; loupe = on && over ? { x: x, y: y, d: D } : null; if (loupe || had) wake(); });
  stage.addEventListener('pointerleave', function () { tag.style.opacity = 0; if (loupe) { loupe = null; wake(); } });
  /* a click on the picture goes one level in */
  cv.addEventListener('click', function () { var s = stateAt(D); if (s.level < 5 && !s.out && D < AT.developer[0]) fly(STOPS[Math.min(5, s.shown + 1)], 2600); });

  /* ---------- after the dive ---------- */
  // Product stories. The bars are illustrative and never read local files.
  var threads=$('#threads'),diskButtons=$$('#steps button'),confirmed=false,manualStep=null;
  // Dawn to dusk, like the sky in Who Ate My Tokens.
  var sky='f7d5bd f6e2c8 dfe8dd bfdde6 a9d3e6 9fcde3 a6cfdf b9d3d2 d3d3b8 ecd29e efc98a f0b873 f2a263 ef9660 e6825a d66d5c c45d61 ad5a70 9d5a79 8f5a80 84598a'.split(' ');
  for(var thread=0;thread<21;thread++){
    var bar=document.createElement('i');
    bar.style.background='#'+sky[thread];
    bar.style.setProperty('--usage',(thread===13?100:12+thread*19%61)+'%');
    $('#bars').appendChild(bar);
  }
  $('#reveal').onclick=function(){
    var open=threads.classList.toggle('open');
    this.setAttribute('aria-pressed',String(open));
    this.textContent=open?'Reset':'Show me which';
    if(open)log.add('Compared the threads');
  };
  function diskAt(p){
    var step=Math.min(3,Math.floor(p*4)),f=calm.matches?1:p*4-step;
    var lines=['$ '+'clean'.slice(0,Math.floor(seg(f,.05,.58)*5)),
      '$ clean\n'+['+ package manager','+ package manager','+ package manager'].slice(0,Math.ceil(f*3)).join('\n'),
      confirmed?'cleancodeshit\nCleared.':'cleancodeshit\nProceed? [y/N] ','You pick the slices.'];
    var widths=[[32,18,26,0],[30,24,17,16],[26,30,22,22],[32,12,9,0]][step];
    var clear=step===0?ease(seg(f,.63,.84)):step===2&&confirmed?1:0;
    $$('#disk i').forEach(function(el,i){
      var size=widths[i]*(1-clear);
      if(step===1)size*=ease(seg(f,i*.16,i*.16+.3));
      el.style.width=size+'%';
    });
    diskButtons.forEach(function(b,i){b.setAttribute('aria-pressed',String(i===step));});
    $$('#reasons p').forEach(function(el,i){el.hidden=i!==step;});
    $('#machine').classList.toggle('app',step===3);
    $('#ring').style.setProperty('--turn',(step===3?ease(seg(f,.02,.5)):0)+'turn');
    set($('#cmd'),'text',lines[step]);
    $('#confirmDisk').hidden=step!==2||confirmed;
  }
  diskButtons.forEach(function(b,i){
    b.onclick=function(){
      confirmed=false;manualStep=window.scrollY;
      delete tweens.script;
      if(i>1)diskAt((i+.95)/4);
      else tween('script',.01,.95,1200,function(v){diskAt((i+v)/4);});
    };
  });
  $('#confirmDisk').onclick=function(){
    confirmed=true;manualStep=window.scrollY;diskAt(.7);log.add('Approved the disk demo');
  };
  function scrub(vh){
    if(manualStep!==null&&Math.abs(window.scrollY-manualStep)<12)return;
    manualStep=null;delete tweens.script;
    var el=phone?$('#scrub').parentNode:$('#diskStory'),rect=el.getBoundingClientRect();
    if(rect.height&&(rect.bottom<0||rect.top>vh*1.2))return;
    diskAt(rect.height?clamp((vh*.1-rect.top)/Math.max(1,rect.height-vh*.75),0,1):0);
  }
  var secs = $$('[data-far]'), forced = null;
  function far(sec, p) { var k = calm.matches ? 1 : Math.pow(.16, 1 - ease(seg(p, .02, .5))); sec.style.setProperty('--k', k.toFixed(4)); }
  function after() { var vh = window.innerHeight || 1;
    skyline();scrub(vh);
    if(minis)minis.forEach(function(o){o.scroll(vh);});
 secs.forEach(function (s) { if (forced === s.id) return; var r = s.getBoundingClientRect(); if (!r.height && !r.top) return; if (r.top < vh * 1.3 && r.bottom > -vh * .3) far(s, clamp((vh - r.top) / vh, 0, 1)); }); }
  var minis = $$('.win').map(function (el) {
    var c = $('canvas', el), x = c.getContext('2d'), b = $('button', el), o = { z: 0, w: 0, h: 0, pin: false }, key = 'm' + el.dataset.kind;
    o.draw = function () { world.mini(x, dpr, o.w, o.h, el.dataset.kind, o.z, root.dataset.theme,o.choice); };
    o.size = function () { o.w = el.clientWidth || 420; o.h = el.clientHeight || 300; c.width = Math.round(o.w * dpr); c.height = Math.round(o.h * dpr); o.draw(); };
    o.to = function (z) { tween(key, o.z, z, 900, function (v) { o.z = v; o.draw(); }); b.textContent = z ? 'Step back' : 'Look inside'; b.setAttribute('aria-expanded', String(!!z)); };
    o.scroll=function(vh){
      var rect=el.getBoundingClientRect();
      if(!rect.height)return;
      o.auto=calm.matches?0:1-clamp(Math.abs(rect.top+rect.height/2-vh/2)/(vh*.51),0,1);
      if(o.pin||o.hover)return;
      delete tweens[key];
      if(o.z!==o.auto){o.z=o.auto;o.draw();}
    };
    el.addEventListener('pointerenter',function(e){if(e.pointerType!=='touch'&&fine.matches&&!o.pin){o.hover=true;o.to(1);}});
    el.addEventListener('pointerleave',function(){o.hover=false;if(!o.pin)o.to(o.auto||0);});
    b.onclick=function(){o.pin=!o.pin;o.hover=false;o.to(o.pin?1:0);};
    c.onclick=b.onclick;
    if(el.dataset.kind==='offline'){
      var button=$('#cable button'),status=$('#cable p'),plug=button.textContent,connected=status.textContent;
      button.onclick=function(){
        var out=button.getAttribute('aria-pressed')!=='true';
        button.setAttribute('aria-pressed',String(out));
        button.textContent=out?'Plug it back in':plug;
        status.textContent=out?'Cable out. It still answers.':connected;
        tween('cable',o.choice||0,+out,620,function(v){o.choice=v;o.draw();});
      };
    }
    if(el.dataset.kind==='approval'){
      $$('#choices button').forEach(function(button,i){
        button.onclick=function(){
          o.choice=['Approved. One post goes live.','Editing. Nothing goes live.','Skipped. Nothing goes live.'][i];
          $('#choices p').textContent=o.choice;o.pin=true;o.to(1);
        };
      });
    }
    return o;
  });
  $$('.mag').forEach(function (m) { function at(e) { var r = m.getBoundingClientRect(); m.style.setProperty('--ox', clamp((e.clientX - r.left) / (r.width || 1), 0, 1) * 100 + '%'); m.style.setProperty('--oy', clamp((e.clientY - r.top) / (r.height || 1), 0, 1) * 100 + '%'); } m.addEventListener('pointermove', at); m.addEventListener('click', function (e) { at(e); m.setAttribute('aria-pressed', String(m.getAttribute('aria-pressed') !== 'true')); }); });

  $('#cases').addEventListener('toggle',function(){
    var list=$('.cs',this);
    delete tweens.cases;list.style.height='';
    if(this.open&&!calm.matches){
      var h=list.scrollHeight;
      list.style.height='0px';
      tween('cases',0,1,260,function(v){list.style.height=v===1?'':h*v+'px';});
    }
  });

  /* ---------- theme: through a full stop ---------- */
  /* Return through the two stops. Only the live trip commits the theme. */
  var overlay=document.createElement('canvas'),journey=null,preview=null;
  overlay.id='journey';overlay.hidden=true;overlay.setAttribute('aria-hidden','true');
  document.body.appendChild(overlay);
  function skyline(){
    var c=$('#night canvas').getContext('2d'),button=$('#night'),rect=button.getBoundingClientRect();
    var w=button.clientWidth||innerWidth*.9,h=button.clientHeight||(phone?120:170);
    var visible=seg(innerHeight-rect.top,0,h*1.25);
    var on=button.matches(':hover,:focus')?1:visible*.76;
    var ratio=dpr||1;
    if(c.canvas.width!==Math.round(w*ratio)||c.canvas.height!==Math.round(h*ratio)){
      c.canvas.width=Math.round(w*ratio);c.canvas.height=Math.round(h*ratio);
    }
    c.setTransform(ratio,0,0,ratio,0,0);
    c.fillStyle='#0c1243';c.fillRect(0,0,w,h);
    var count=Math.ceil(w/(phone?32:55)),step=w/count;
    for(var i=0;i<count;i++){
      var x=i*step,top=h*(.08+.055*((i*7+i*i*3)%13));
      c.fillStyle=['#183391','#004d3c','#382866','#193fff','#101116'][i%5];
      c.fillRect(x,top,step-2,h-top);
      if(i%3===0)c.fillRect(x+step*.7,top-12,2,12);
      for(var row=0;top+row*14+12<h;row++)for(var j=0;j<4;j++){
        c.fillStyle=(i*13+j*5+row*7)%29<on*29?'#ffdf69':'#090d23';
        c.fillRect(x+(j+.5)*step/4,top+row*14+7,step*.10,6);
      }
    }
  }
  ['pointerenter','pointerleave','focus','blur'].forEach(function(e){$('#night').addEventListener(e,skyline);});
  function departure(change){
    var from=root.dataset.theme,r=$('.big i').getBoundingClientRect(),small=0;
    /* The full stop is above the screen when this is pressed from the bottom: start from the button then. */
    if(r.width&&(r.bottom<0||r.top>innerHeight)){small=28;r=(change?$('#night .destination'):$('footer a[href="#top"]')).getBoundingClientRect();}
    overlay.width=Math.round(innerWidth*dpr);overlay.height=Math.round(innerHeight*dpr);
    overlay.hidden=false;
    return {scroll:window.scrollY,depth:D,from:from,to:change?(from==='light'?'dark':'light'):from,w:innerWidth,h:innerHeight,
      start:small||r.width||28,cx:r.width?r.left+r.width/2:innerWidth*.64,cy:r.width?r.top+r.width/2:innerHeight*.25};
  }
  function land(f){
    if(f.landed)return;
    f.landed=true;
    if(f.to!==f.from){
      if(f!==preview)saveTheme(f.to);
      theme(f.to,true);
    }
    window.scrollTo(0,0);D=0;loupe=null;draw();
  }
  function paintTrip(f,p){
    f.p=p;
    if(p>=.23)land(f);
    var ctx=overlay.getContext('2d'),w=f.w,h=f.h,stop=world.geo().stop;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    var grow=ease(seg(p,0,.20)),cover=Math.max(w,h)+4;
    var x=lerp(f.cx,w/2,grow),y=lerp(f.cy,h/2,grow),side=lerp(f.start,cover,grow);
    var change=f.from!==f.to,reveal=ease(seg(p,change?.20:.18,change?.32:.31));
    if(reveal<1){
      ctx.fillStyle=f.from==='dark'?'#7f95ff':'#193fff';
      ctx.fillRect(x-side/2,y-side/2,side,side);
      if(!reveal)return;
    }
    var fold=ease(seg(p,change?.74:.76,1)),pull=ease(seg(p,.18,.8));
    var dusk=f.from==='light';
    var amount=change?(dusk?ease(seg(p,.30,.50)):1-ease(seg(p,.54,.72))):+!dusk;
    f.darkness=amount;
    f.lightStep=dusk?seg(p,.42,.715):seg(p,.30,.54);
    var th=amount>.5?'dark':'light';
    var sky=[[255,218,41],[255,156,114],[106,102,214],[36,40,93],[27,23,2]];
    var phase=Math.min(3,Math.floor(amount*4));
    f.sky='rgb('+sky[phase].map(function(v,i){return Math.round(lerp(v,sky[phase+1][i],amount*4-phase));}).join(',')+')';
    f.x=lerp(w/2,stop.cx,fold);f.y=lerp(h/2,stop.cy,fold);
    var span=change?Math.min(w*.96,h*1.13):Math.min(w*.96,h*lerp(1.8,.88,pull));
    f.side=lerp(span,stop.side,fold);
    f.mask=lerp(cover,stop.side,fold);
    var s=stateAt(at('city',.46));
    s.id='return';
    s.angle=change?lerp(-.25,.06,ease(seg(p,.32,.74))):lerp(-.32,.32,pull);
    s.city=1-ease(seg(p,change?.74:.67,change?.94:.87));s.log=log;s.travel=f;
    ctx.globalAlpha=reveal;
    world.frame(ctx,dpr,s,th);
    ctx.globalAlpha=1;
  }
  function finish(){
    if(!journey)return;
    var f=journey;journey=null;delete tweens.returning;
    land(f);overlay.hidden=true;draw();
    $('.site-me').focus({preventScroll:true});
    $('#announce').textContent='Back at the top, in '+f.to;
  }
  function back(change){
    stopTrip();delete tweens.iris;$('#iris').style.display='none';
    preview=null;journey=departure(change);
    if(calm.matches){finish();return;}
    tween('returning',0,1,change?4600:1800,function(p){
      paintTrip(journey,p);
      if(p>=1)finish();
    });
  }
  $('#night').onclick=function(){back(true);};
  $('footer a[href="#top"]').onclick=function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();back(false);};
  ['wheel','touchstart','pointerdown','keydown'].forEach(function(type){
    window.addEventListener(type,function(e){
      if(!journey&&!preview)return;
      if(e.cancelable)e.preventDefault();
      e.stopImmediatePropagation();
      preview=null;finish();overlay.hidden=true;wake();
    },{capture:true,passive:false});
  });
  window.addEventListener('resize',finish);
  document.addEventListener('visibilitychange',function(){if(document.hidden)finish();});
  function night(p){
    if(!preview)preview=departure(true);
    if(p<.23&&preview.landed){
      preview.landed=false;theme(preview.from,true);
      window.scrollTo(0,preview.scroll);D=preview.depth;
    }
    paintTrip(preview,clamp(p,0,1));draw();
  }

  function saveTheme(t){
    try{localStorage.setItem('nb-theme',t);}catch{}
  }
  function theme(t,returning) {
    if(!returning){preview=null;if(!journey)overlay.hidden=true;}
    $('.invitation').textContent=t==='light'?'You saw the city by day. It has a night shift too.':'The lights are on. Want to see it by day?';
    $('.destination').textContent=t==='light'?'See it at night':'See it in daylight';
    skyline();
    root.dataset.theme = t; $('#theme').setAttribute('aria-label', t === 'dark' ? 'Switch to the light theme' : 'Switch to the dark theme'); $('#theme span').textContent = t === 'dark' ? 'Light' : 'Dark'; var tint = $('meta[name=theme-color]'); if (tint) tint.content = t === 'dark' ? '#0b0c11' : '#ffffff'; $$('[data-shot]').forEach(function (s) { s.src = (root.dataset.base || '') + 'img/' + s.dataset.shot + (t === 'dark' ? '-dark.webp' : '-light.webp'); }); minis.forEach(function (m) { m.draw(); }); wake(); }
  $('#theme').addEventListener('click', function () {
    delete tweens.iris;$('#iris').style.display='none';var t = root.dataset.theme === 'dark' ? 'light' : 'dark', b = this.getBoundingClientRect(), i = $('#iris'); log.add('Switched to '+t+' mode');saveTheme(t);
    if (calm.matches||trip) { theme(t); return; } i.style.left = b.left + b.width / 2 + 'px'; i.style.top = b.top + b.height / 2 + 'px'; i.style.background = t === 'dark' ? '#0b0c11' : '#ffffff'; var R = Math.hypot(window.innerWidth, window.innerHeight) / 10, done = false; i.style.display = 'block';
    tween('iris', 0, 2, 1000, function (v) { if (v >= 1 && !done) { done = true; theme(t); i.style.background = t === 'dark' ? '#ffda29' : '#101116'; } i.style.transform = 'scale(' + (v < 1 ? Math.pow(R, v) - 1 + .001 : Math.max(0, Math.pow(R, 2 - v) - 1) * .12).toFixed(3) + ')'; if (v >= 2) i.style.display = 'none'; });
  });

  window.addEventListener('scroll', onscroll, { passive: true }); window.addEventListener('resize', function(){size(true);}); if (calm.addEventListener) calm.addEventListener('change', function(){finish();stopTrip();delete tweens.iris;$('#iris').style.display='none';idle();wake();});
  window.__page = { night:night,sections: panels.map(function(p){return p.id;}).concat(['check','tools','jobs','writing','talk']), theme: theme,
    seek: function (id, p) { if(preview){preview=null;overlay.hidden=true;}var r = RANGE[id]; if (r) { D=lerp(r[0],r[1]-.00001,p); man = null; dirty = false; draw(); } else { if(id==="tools")diskAt(p); forced = id; far($('#' + id), p); minis.forEach(function (m) { m.z = p; m.draw(); }); } } };
  theme(root.dataset.theme || 'light'); size(); window.addEventListener('load',function(){size();restore();});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);
  if (document.fonts && document.fonts.load) Promise.all(['400 14px JbmS','700 40px HostS', '500 20px HostS', '800 40px HostS', '600 40px JbmS'].map(function (f) { return document.fonts.load(f); })).then(size, size);
})();
