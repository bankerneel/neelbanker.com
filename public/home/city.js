/* World units are fractions of the map edge. X and Z follow the printed
   map. Y measures height above it. No animation clock or simulation history. */
(function(){
  'use strict';
  window.ZoomCity=function(geo,ratio,paint){
    var T=window.THREE, cv=document.createElement('canvas'), S=geo.map.s;
    var side=Math.ceil(S*ratio), render, gl;
    cv.width=cv.height=side;
    if(!T || !(gl=cv.getContext('webgl2',{alpha:true,preserveDrawingBuffer:true,antialias:true})||cv.getContext('webgl',{alpha:true,preserveDrawingBuffer:true,antialias:true})))return;
    render=new T.WebGLRenderer({canvas:cv,context:gl,alpha:true,preserveDrawingBuffer:true,antialias:true});
    var lost=false;
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();lost=true;window.dispatchEvent(new Event('resize'));});
    cv.addEventListener('webglcontextrestored',function(){lost=false;window.dispatchEvent(new Event('resize'));});
    var scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,10);
    var V=T.Vector3, v=new V(), color=new T.Color(), matrix=new T.Matrix4();
    var mat=new T.MeshBasicMaterial({vertexColors:true});
    function batch(g,n){
      var a=g.attributes.normal, data=new Float32Array(a.count*3);
      for(var i=0;i<a.count;i++) data.fill(n===55||n===3200?1:a.getY(i)>.7?1:a.getZ(i)>.5?.57:.31,i*3,i*3+3);
      g.setAttribute('color',new T.BufferAttribute(data,3));
      var m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;
      m.setColorAt(0,color);scene.add(m);return m;
    }
    var cubes=batch(new T.BoxGeometry(),3600),heads=batch(new T.SphereGeometry(.5,36,24),55);
    var lamps=batch(new T.BoxGeometry(),3200);
    function solid(x,y,z,w,h,d,c,m){
      if(w<=0||d<=0||h<=0)return;
      m=m||cubes; matrix.makeScale(w,h,d);matrix.setPosition(x,y,z);
      m.setMatrixAt(m.count,matrix);m.setColorAt(m.count++,color.set(c));
    }
    var lineGeo=new T.BufferGeometry(), points=new T.BufferAttribute(new Float32Array(1500*6),3);
    lineGeo.setAttribute('position',points);
    var wire=new T.LineBasicMaterial({transparent:true,depthWrite:false}), net=new T.LineSegments(lineGeo,wire), count=0;
    net.frustumCulled=false;scene.add(net);
    function link(a,b,p){
      if(p<=0)return;
      points.setXYZ(count++,a.x,a.y,a.z);
      points.setXYZ(count++,a.x+(b.x-a.x)*p,a.y+(b.y-a.y)*p,a.z+(b.z-a.z)*p);
    }
    var ring=new T.Mesh(new T.TorusGeometry(.052,.009,8,40),new T.MeshBasicMaterial({color:0xff5438}));
    ring.rotation.x=Math.PI/2;scene.add(ring);
    var tiles=[],plane=new T.PlaneGeometry(),X=ZoomMath, ID=X.ID, mix=X.lerp;
    function ramp(t,a,b){return X.ease(X.seg(t,a,b));}
    geo.tiles.forEach(function(b,i){
      var t={x:(b.x-geo.map.x+b.w/2)/S,lot:b,d:b.h/S,z:(b.y-geo.map.y+b.h/2)/S,w:b.w/S,h:b.z1/S,c:b.c,n:b.n,yr:b.yr,box:new T.Box3(),top:0};
      tiles.push(t);
      if(i<4||b.small)return;
      var face=document.createElement('canvas');face.width=face.height=256;
      paint(face.getContext('2d'),b);t.hasLabel=false;
      var tex=new T.CanvasTexture(face);tex.colorSpace=T.SRGBColorSpace;
      t.roof=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex}));
      t.roof.rotation.x=-Math.PI/2;t.roof.scale.set(t.w,t.d,1);scene.add(t.roof);
    });
    var doc=tiles[ID.doc],people=Array.from({length:50},function(){return new V();}),records=people.slice(0,5).map(function(){return new V();});
    var red='#ff5438',ink='#101116',blue='#193fff',gold='#ffda29',mint='#70f1bf',white='#ffffff',palette=[blue,red,'#004d3c','#8536cb',ink];
    var night,c,tilt,eye=new V(),target=new V(),roof=new V(),leads=new Int8Array(5);
    function look(x,y,z,width,az,el){
      target.set(x,y,z);
      eye.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
      camera.position.copy(target).addScaledVector(eye,4);
      camera.up.set(-Math.sin(az)*Math.sin(el),Math.cos(el),-Math.cos(az)*Math.sin(el));
      camera.lookAt(target);camera.left=camera.bottom=-width/2;camera.right=camera.top=width/2;
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
    }
    var medals=[2021,2022].map(function(year){
      var face=document.createElement('canvas');face.width=face.height=512;
      var pen=face.getContext('2d');
      pen.fillStyle=gold;pen.fillRect(0,0,512,512);
      pen.strokeStyle=ink;pen.lineWidth=10;
      pen.beginPath();pen.arc(256,256,223,0,Math.PI*2);pen.stroke();
      pen.translate(256,256);pen.rotate(-Math.PI/2);pen.translate(-256,-256);
      pen.fillStyle=ink;pen.textAlign='center';pen.font='800 160px HostS, sans-serif';
      pen.fillText(String(year),256,310,398);
      for(var j=-1;j<=1;j++)for(var k=-1;k<=1;k+=2)pen.fillRect(244+54*j,244+131*k,24,24);
      var tex=new T.CanvasTexture(face);tex.colorSpace=T.SRGBColorSpace;
      var rim=new T.MeshBasicMaterial({color:0xb87400});
      var coin=new T.Mesh(new T.CylinderGeometry(.081,.081,.014,72),[rim,new T.MeshBasicMaterial({map:tex}),rim]);
      var shadow=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0x142478}));
      shadow.rotation.x=-Math.PI/2;
      scene.add(coin,shadow);return {coin:coin,shadow:shadow};
    });
    function ceremony(x,y,z,p){
      var travel=ramp(p,.32,.50),hit=ramp(p,.05,.18)-ramp(p,.18,.32)+ramp(p,.40,.53)-ramp(p,.53,.67);
      ring.position.set(x+mix(-.09,.09,travel)*ramp(p,0,.13),y+.13*(1-hit)*ramp(p,0,.09)+.011,z);
      ring.scale.setScalar((1-ramp(p,.53,.65))*(1+.45*hit));
      medals.forEach(function(m,i){
        var up=ramp(p,.18+.35*i,.36+.35*i)*(1-ramp(p,.89,1.11));
        if(!up)return;
        var a=up*Math.PI/2,xx=x+(i?1:-1)*.09;
        m.coin.visible=m.shadow.visible=true;
        m.coin.rotation.x=a;
        m.coin.position.set(xx,y+.081*Math.sin(a)+.007*Math.cos(a)-.016*(1-up),z-.081*Math.cos(a));
        m.shadow.position.set(xx+.015,y+.0008,z-.023);
        m.shadow.scale.set(.066*up,.033*up,1);
      });
    }
    function office(q){
      var n=Math.round(q.n),floors=Math.max(1,Math.round(n/10)),f=X.ease(q.f1),r=X.ease(q.f2),g=X.ease(q.f3);
      var reveal=ramp(c,.08,.29),pull=Math.max(ramp(c,.86,1.52),ramp(q.n,1,4)),stack=Math.max(ramp(c,2,2.29),(q.n-10)/40),fold=ramp(c,3.28,3.52),award=ramp(c,3,3.065)*(1-fold);
      var x=doc.x,z=doc.z,dy=mix(.155,.013888,fold),base=.02;
      var lean=ramp(c,.26,.62),az=mix(-.71,.56,stack)-1.07*fold, el=mix(1.57,.56,lean)+pull*.46-stack*.77+fold*.29;
      var firstX=x,firstZ=z+.115-.012*reveal;
      var roofY=base+floors*dy;
      var span=mix(mix(.052,.082+.031*lean,reveal),.54,pull)+stack*.43-.32*fold;
      look(x,mix(mix(.060-.012*reveal,base+.025+dy*2*stack,pull),roofY+.043,award),
        mix(firstZ,z,pull),mix(span,.448,award),mix(az*lean,-.14,award),mix(el,.34,award));
      wire.color.set(night?0xffedac:0x172372);wire.opacity=n>20?.48:.92;
      var fade=1-fold;
      for(var j=0;j<floors;j++){
        var y=base+j*dy,co=palette[j],a=Math.ceil(j*n/floors),b=Math.ceil((j+1)*n/floors);
        leads[j]=a;
        var slab=fold>.55?mint:f>.35?co:night?'#53405c':'#fff2fd';
        var size=mix(.365*Math.max(ramp(c,1.24,1.53),ramp(q.n,6,10)),doc.w,fold);
        var thick=mix(.005,.013888,fold);
        if(!j||f>=.99)solid(x,y+thick/2-.0025*(1-fold),z,size,thick,size,slab);
        else for(var sign=-1;sign<=1;sign+=2){
          solid(x,y,z+sign*size*.49,size,.005,.008,slab);
          solid(x+sign*size*.49,y,z,.008,.005,size,slab);
        }
        if(fold>.01){
          if(fold>.6)for(var side=-1;side<=1;side+=2)for(var col=-2;col<=2;col++){
            var offset=col*size*.185,light=thick*.44*ramp(fold,.6,.86);
            solid(x+offset,y+thick/2,z+side*size/2,size*.092,light,.001,gold);
            solid(x+side*size/2,y+thick/2,z+offset,.001,light,size*.092,gold);
          }
          continue;
        }
        var hub=records[j].set(x,y+.043*fade,z);
        solid(x,hub.y,z,.052*r*fade,.03*r*fade,.052*r*fade,gold);
        solid(x,hub.y+.016*r*fade,z,.033*r*fade,.001,.006,ink);
        for(var i=a;i<b;i++){
          var k=i-a,angle=k*2*Math.PI/(b-a),px=x+.137*Math.sin(angle),pz=z+.115*Math.cos(angle);
          var scale=(i===n-1?Math.min(1,q.n-i+.5):1)*fade;
          var body=i===0?blue:f>.4?co:night?mint:blue;
          var p=people[i].set(mix(px,x+((k%5)-2)*.068,fold),y+.04*fade+.012*fold,mix(pz,z+(k<5?1:-1)*.183,fold));
          var d=scale*reveal;if(d<.24)d=0;
          solid(px,y+.021*d,pz,.019*d,.016*d,.014*d,body);
          solid(px,y+.011*d,pz+.002,.021*d,.004*d,.019*d,ink);
          solid(px,y+.006*d,pz+.006,.004*d,.012*d,.004*d,ink);
          solid(px,y+.017*d,pz+.011,.024*d,.013*d,.006*d,night?mint:blue);
          solid(px,y+.014*d,pz-.022,.044*d,.004*d,.022*d,night?white:ink);
          solid(px,y+.024*d,pz-.027,.030*d,.020*d,.004*d,ink);
          solid(px,y+.024*d,pz-.027+.0025*d,.025*d,.015*d,.001*d,mint);
          solid(px,y+.017*d,pz-.015,.022*d,.002*d,.007*d,white);
          if(c<1.25 && d>.5){
            for(var key=0;key<7;key++)for(var row=0;row<2;row++)
              solid(px+(key-3)*.0028*d,y+.0185*d,pz-.0165+row*.0028,.002*d,.0005*d,.0017*d,ink);
            solid(px+.016*d,y+.017*d,pz-.016,.004*d,.002*d,.006*d,gold);
          }
          for(var l=-1;l<=1;l+=2){
            solid(px+l*.018*d,y+.007*d,pz-.022,.003*d,.012*d,.014*d,ink);
            solid(px+l*.011*d,y+.021*d,pz-.006,.006*d,.006*d,.014*d,body);
          }
          var diam=mix(.024,.017,reveal)*scale;
          solid(p.x,p.y,p.z,diam,diam,diam,i===0?red:night?gold:ink,heads);

          link(p,hub,r*fade);
          for(l=0;l<i;l++)link(people[l],p,(l<a?1-f:1-r)*fade*scale);
        }
      }
      roof.set(x,base+floors*dy,z);ring.position.copy(roof);ring.scale.setScalar(g*fade);ring.visible=g*fade>.001;
      if(c>=3){
        var cap=ramp(c,3,3.04)*(1-ramp(fold,.68,.95));
        if(fold<.96)solid(x,roofY-.005,z,.365*cap,.01,.365*cap,blue);
        ceremony(x,roofY,z,(c-3)*4);
        return;
      }
      for(j=0;j<floors;j++){
        link(people[leads[j]],roof,g*fade);
        for(i=0;i<j;i++)link(people[leads[i]],people[leads[j]],f*(1-g)*fade);
      }
    }
    function rise(i){
      if(c<0)return 1;
      var b=tiles[i].lot;
      if(b.order!=null)return c>=3.52&&b.study!=null&&b.study===study?1:X.riseLot(b,c);
      if(X.layers[i]){
        if(skill>=0)return 1;
        var start={7:4.01,8:4.18,10:4.34,11:4.49,9:4.70}[i];
        return X.seg(c,start,start+(i===ID.herald?.19:.15));
      }
      switch(i){
        case ID.solu:return ramp(c,3.26,3.48);

        case ID.alchemy:return ramp(c,4,4.08);
        case ID.hashirai:return ramp(c,5,5.14);
        case ID.decision:case ID.reason:case ID.record:return ramp(c,5.05+(i-4)*.06,5.32+(i-4)*.06);
        case ID.own:return ramp(c,4.42,4.56);
        case ID.keystone:return ramp(c,4.45,4.66);
        default:return ramp(c,6.02+(i-ID.sentinel)*.17,6.33+(i-ID.sentinel)*.17);
      }
    }
    function build(t,i){
      var b=t.lot,lights=travel?X.lights(b,travel):night,lit=b.study!=null&&b.study===study,d=t.d;
      t.box.makeEmpty();
      var p=rise(i);if(i>=4 && !X.layers[i] && p>.72)p+=.065*Math.sin(Math.PI*(p-.72)/.28);var x=t.x,z=t.z,w=t.w,h=t.h+(lit?.048:0),base=i<4?0:.02,H=(h-base)*p*tilt,y=base*tilt+H,co=i===ID.own?(night?'#e9e8e2':white):t.c;
      t.top=y;
      if(t.roof)t.roof.visible=false;
      if(!p||H<.0003)return;
      t.box.min.set(x-w/2,base*tilt,z-d/2);t.box.max.set(x+w/2,y,z+d/2);
      var layers=X.layers[i],active=layers&&skill>=0&&layers.includes(skill);
      if(layers&&p<1){
        var step=(h-base)/layers.length;
        t.top=base;
        layers.forEach(function(l,j){
          var height=(step-.006)*ramp(p,j*.70/layers.length,(j+1)*.70/layers.length);
          if(height>0)t.top=base+j*step+height;
          solid(x,base+j*step+height/2,z,w,height,w,X.colors[l]);
        });
        return;
      }
      if(skill>=0&&layers)co=active?X.colors[skill]:'#444958';
      // A roof texture retains the map colour above the shaded walls.
      var dusk=travel?travel.darkness:+night;
      var wall=t.roof&&skill<0&&dusk?new T.Color(co).multiplyScalar(mix(1,.055,dusk)):co;
      solid(x,y-H/2,z,w,H,d,wall);
      if(i<4)return;
      if(b.small){
        if(H>.005){
          var lamp=lights||c>=3.4&&c<3.99&&b.order===X.projects(c)-1?gold:'#164b40';
          for(var side=-1;side<=1;side+=2){
            solid(x,y-H*.5,z+side*w/2,.012,H*.32,.001,lamp,lamps);
            solid(x+side*w/2,y-H*.5,z,.001,H*.32,.012,lamp,lamps);
          }
        }
        return;
      }
      if(layers&&skill>=0)return;
      t.roof.visible=p>.96;
      t.roof.position.set(x,y+.0006,z);
      var rows=t===doc?5:Math.ceil((h-base)/.046);
      if(H/rows<.002)return;
      for(var l=-1;l<=1;l+=2){
        for(var j=0;j<rows;j++)for(var k=0;k<5;k++){
          var bright=(j*7+k*3+i)%5<3,dy=y-H*(j+.5)/rows,dx=(k-2)*w*.185;
          if(travel)lights=X.lights(b,travel,rows-1-j,rows);
          var win=travel&&lights?'#ffdc55':lit||t===doc && (lights||c<4&&c>0)?gold:lights&&bright?'#ffe590':lights?'#222438':bright?'#253043':co;
          if(win===co)continue;
          solid(x+dx,dy,z+l*d*.5,w*.092,H*.44/rows,.001,win,lamps);
          solid(x+l*w*.5,dy,z+(k-2)*d*.185,.001,H*.44/rows,d*.092,win,lamps);
        }
      }
    }
    // Progress, focus XYZ, orthographic span, azimuth and elevation.
    var path=[
      [3.52,doc.x,.09,doc.z,.59,-.51,.54],
      [3.71,.247,.094,.753,.57,0,1.01],
      [4,.247,.094,.753,.54,0,1.01],
      [4.10,.46,.09,.54,.85,-.32,.66],
      [4.19,.735,.09,.22,.72,-.52,.51],
      [4.31,.75,.135,.19,.62,-.55,.51],
      [4.55,.745,.14,.365,.67,-.56,.49],
      [4.66,.69,.17,.42,.61,-.53,.44],
      [4.74,.65,.16,.42,.62,-.59,.53],
      [4.98,.61,.23,.38,.66,-.72,.48],
      [5.12,.244,.094,.3,.74,-.7,.53],
      [5.44,.245,.315,.383,.49,-.52,.32],
      [5.84,.245,.395,.383,.43,-.26,.29],
      [6,.245,.38,.383,.48,.14,.55],
      [6.23,.74,.185,.68,.78,.61,.74],
      [6.53,.696,.18,.888,.71,-.39,.39],
      [6.85,.824,.214,.888,.68,.43,.41],
      [7.22,.5,.15,.5,1.46,-.51,.761]
    ];
    function fly(){
      var i=1;while(i<path.length-1&&c>path[i][0])i++;
      var a=path[i-1],b=path[i],f=ramp(c,a[0],b[0]);
      look(mix(a[1],b[1],f),mix(a[2],b[2],f),mix(a[3],b[3],f),mix(a[4],b[4],f),mix(a[5],b[5],f)+interaction,mix(a[6],b[6],f));
    }
    var history,interaction,skill,gate,study,travel;
    function extras(){
      if(c>=4.89&&c<5.115&&skill<0){
        var t=tiles[ID.herald],open=Math.max(gate,ramp(c,4.96,4.985)),d=1-ramp(c,5.02,5.12);
        var z=t.z-.061;
        for(var j=-1;j<=1;j+=2)solid(t.x+j*.029,t.top+.022*d,z,.009,.044*d,.009,gold);
        solid(t.x,t.top+(.018+.032*open)*d,z+.008,.069,.008*d,.006,red);
      }
      // The top of Record is the common landing point for incoming entries.
      if(c>5 && c<6.27){
        var rec=tiles[ID.record],fade=1-ramp(c,6,6.27);
        for(var i=0;i<history.items.length;i++){
          var start=tiles[7+i%7],f=history.broken>=0?1:ramp(c,5.12+i*.123,5.39+i*.123);
          if(f<.03||fade<.08)continue;
          var y=mix(start.top,rec.top+(.016+.033*i)*fade,f)+.22*Math.sin(Math.PI*f);
          if(f<1){
            var agent=people[i],packet=people[i+10];
            agent.set(start.x,start.top+.009,start.z);
            packet.set(mix(start.x,rec.x,f),y,mix(start.z,rec.z,f));
            wire.color.set(night?white:ink);wire.opacity=.8;
            link(agent,packet,1);
            solid(agent.x,agent.y,agent.z,.032,.032,.032,red,heads);
          }
          var broken=history.broken>=0&&i>=history.broken,xx=mix(start.x,rec.x,f)+(broken?.064:0),zz=mix(start.z,rec.z,f);
          solid(xx,y,zz,.116*f,.029*fade,.102*f,broken?red:i%2?mint:gold);
          var hash=history.items[i].hash;
          for(var j=0;j<8;j++)solid(xx+(j-3.5)*.012*f,y,zz+.051*f+.0011,.006*f,(parseInt(hash[j],16)+2)*.0013*fade,.002,ink);
        }
      }
    }
    function anchor(index){
      var t=tiles[index];
      return v.set(t.x,t.top,t.z).project(camera);
    }
    var snap,bytes,pixels;
    // Offscreen GL implementations without a native canvas image source.
    if(gl.getExtension('STACKGL_resize_drawingbuffer')){
      snap=document.createElement('canvas');snap.width=snap.height=side;
      pixels=snap.getContext('2d').createImageData(side,side);bytes=new Uint8Array(side*side*4);
    }
    var ray=new T.Raycaster(),mouse=new T.Vector2();
    function pick(x,y){
      mouse.set(2*x-1,1-2*y);ray.setFromCamera(mouse,camera);
      var best=Infinity,name=-1;
      for(var i=4;i<tiles.length;i++){
        var t=tiles[i];
        if(ray.ray.intersectBox(t.box,v)){
          var distance=v.distanceTo(camera.position);
          if(distance<best){best=distance;name=i;}
        }
      }
      return name;
    }
    function draw(s,dark,view){
      if(lost)return null;
      history=s.log;study=s.study;travel=s.travel;gate=s.gate||0;skill=s.id==="alchemy"?s.skill:-1;medals.forEach(function(m){m.coin.visible=m.shadow.visible=false;});interaction=s.angle;night=dark;c=s.career;tilt=s.city;
      lamps.count=cubes.count=heads.count=count=0;ring.visible=false;
      for(var j=4;j<tiles.length;j++)if(tiles[j].roof)tiles[j].roof.visible=false;
      if(c>=0 && c<3.52)office(s.people);
      if(c<0 || c>=3.26){
        if(c<0 || c>=3.52){
          if(c>=0&&c<7.22)fly();else{
          var orbit=c<0?0:ramp(c,7.22,7.72),az=-.51+.31*Math.sin(orbit*6.283)+s.angle;
          var width=mix(1,1.46,tilt);
          look(.5,.15*tilt,.5,width,az*tilt,Math.PI/2-.81*tilt);}
        }
        for(var i=0;i<tiles.length;i++)build(tiles[i],i);
        extras();
      }
      cubes.instanceMatrix.needsUpdate=cubes.instanceColor.needsUpdate=true;
      lamps.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true;
      heads.instanceMatrix.needsUpdate=heads.instanceColor.needsUpdate=true;
      lineGeo.setDrawRange(0,count);points.needsUpdate=true;
      // Keep entire left silhouettes inside the frame as the camera turns.
      if(c>=3.52&&c<7.22){
        var right=new V().setFromMatrixColumn(camera.matrixWorld,0);
        var left=0,far=0;
        tiles.forEach(function(t,i){
          if(i<4)return;
          var include=rise(i)>0?1:0;
          if(X.layers[i])include=skill>=0?1:ramp(c,4,4.17);
          if(i>=ID.keystone&&i<=ID.clean)include=ramp(c,6,6.28);
          if(!include)return;
          var u=(t.x-target.x)*right.x+(t.z-target.z)*right.z;
          var half=(t.w*Math.abs(right.x)+t.d*Math.abs(right.z))/2;
          left=Math.min(left,(u-half-.016)*include);
          var keep=X.layers[i]?1-ramp(c,4.63,4.96):t===doc?1-ramp(c,4,4.16):
            i===ID.record?1-ramp(c,6,6.22):i>=ID.keystone&&i<=ID.clean?ramp(c,6,6.28):0;
          if(i===ID.herald||skill>=0&&X.layers[i])keep=1;
          if(X.layers[i]&&skill<0)keep*=1-ramp(c,4.97,5.12);
          far=Math.max(far,(u+half+.025)*keep*include);
        });
        var ratio=view.w/view.span,span=camera.right*2;
        var width=Math.max(span,(far-left)/ratio);
        camera.position.addScaledVector(right,X.clamp(0,far-width*ratio/2,left+width*ratio/2));
        camera.left=camera.bottom=-width/2;camera.top=camera.right=width/2;
        camera.updateMatrixWorld();
      }
      // Render the visible window of the nominal square framing.
      camera.setViewOffset(view.span,view.span,(view.span-view.w)/2,
        (view.span-view.h)/2-view.lift,view.w,view.h);
      // Keep tilted labels on the roof so nearer walls still occlude them.
      // Use the most compressed axis for the minimum readable pixel size.
      var scale=view.span/(camera.right-camera.left)*eye.y/S;
      if(travel)scale*=travel.side/view.w;
      tiles.forEach(function(t){
        if(t.lot.study==null||!t.roof.visible)return;
        var show=t.lot.labelSize*scale>=10&&X.clearRoof(geo.tiles,t.lot,
          tilt*eye.x/eye.y,tilt*eye.z/eye.y);
        if(show===t.hasLabel)return;
        var tex=t.roof.material.map;
        paint(tex.image.getContext('2d'),t.lot,show);
        tex.needsUpdate=true;t.hasLabel=show;
      });
      render.render(scene,camera);
      if(!snap)return cv;
      gl.readPixels(0,0,side,side,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      for(i=0;i<side;i++)pixels.data.set(bytes.subarray(i*side*4,(i+1)*side*4),(side-1-i)*side*4);
      snap.getContext('2d').putImageData(pixels,0,0);return snap;
    }
    function project(x,y,z){
      v.set(x,y,z).project(camera);
      return [(v.x+1)/2,(1-v.y)/2];
    }
    return {project:project,anchor:anchor,draw:draw,pick:pick,resize:function(size){
      side=Math.ceil(size);render.setSize(side,side,false);
      if(snap){snap.width=snap.height=side;pixels=snap.getContext('2d').createImageData(side,side);bytes=new Uint8Array(side*side*4);}
    }};
  };
})();
