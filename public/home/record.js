(function(){
  'use strict';
  // SHA-256 vectors (UTF-8, hexadecimal)
  // ""    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
  // "abc" ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
  var K=[],initial=[];
  for(var p=2;K.length<64;p++){
    var j=2;
    while(j*j<=p && p%j)j++;
    if(j*j<=p)continue;
    if(initial.length<8)initial.push(Math.sqrt(p)*4294967296|0);
    K.push(Math.cbrt(p)*4294967296|0);
  }
  function rot(x,n){return x>>>n|x<<(32-n);}
  function sha(text){
    var bytes=unescape(encodeURIComponent(text)),len=bytes.length,N=Math.ceil((len+9)/64)*64;
    var data=new DataView(new ArrayBuffer(N)),w=new Int32Array(64),H=initial.slice(),i;
    for(i=0;i<len;i++)data.setUint8(i,bytes.charCodeAt(i));
    data.setUint8(len,128);data.setUint32(N-4,len*8);data.setUint32(N-8,Math.floor(len/536870912));
    for(var off=0;off<N;off+=64){
      var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
      for(i=0;i<64;i++){
        if(i<16)w[i]=data.getInt32(off+i*4);
        else{
          var x=w[i-15],y=w[i-2];
          w[i]=w[i-16]+(rot(x,7)^rot(x,18)^x>>>3)+w[i-7]+(rot(y,17)^rot(y,19)^y>>>10);
        }
        var t=h+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+K[i]+w[i];
        var u=(rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c));
        h=g;g=f;f=e;e=d+t|0;d=c;c=b;b=a;a=t+u|0;
      }
      var state=[a,b,c,d,e,f,g,h];
      for(i=0;i<8;i++)H[i]=H[i]+state[i]|0;
    }
    return H.map(function(x){return (x>>>0).toString(16).padStart(8,'0');}).join('');
  }
  window.sha256=sha;
  window.makeLog=function(wake){
    var list=document.getElementById('entries'),items=[],previous='',version=0;
    var log={items:items,broken:-1,add:add};
    function digest(item){return sha(JSON.stringify([item.previous,item.time,item.text]));}
    function add(text){
      var item={previous:previous,time:new Date().toISOString(),text:text,original:text};
      previous=item.hash=digest(item);
      items.push(item);
      if(items.length>5)items.shift();
      update();
    }
    function update(){
      var bad=items.findIndex(function(e){return e.hash!==digest(e);});
      log.broken=bad;log.version=++version;
      items.forEach(function(entry,i){
        var li=list.children[i];
        if(!li){
          li=document.createElement('li');li.innerHTML='<span></span><code></code><button type="button">Change it</button>';list.appendChild(li);
          li.lastChild.onclick=function(){items[i].text='Changed entry';update();};
        }
        li.firstChild.textContent=(i+1)+'. '+entry.text;
        li.children[1].textContent=new Date(entry.time).toTimeString().slice(0,8)+'   '+entry.hash.slice(0,8);
        li.classList.toggle('dv-broken',bad>=0&&i>=bad);
      });
      document.getElementById('integrity').textContent=bad<0?'The hashes match.':'Entry '+(bad+1)+' was changed. Its hash no longer matches, so everything after it is broken too.';
      document.getElementById('repair').hidden=bad<0;
      wake();
    }
    document.getElementById('repair').onclick=function(){items.forEach(function(e){e.text=e.original;});update();};
    add('Opened the page');
    return log;
  };
})();
