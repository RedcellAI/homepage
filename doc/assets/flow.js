/* RedcellAI public site. All points are generated in this browser for illustration. */
(function () {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const english = document.documentElement.lang === 'en';
  const txt = (ko, en) => english ? en : ko;
  const menu = $('#menu'), nav = $('#nav');
  function showMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', e => {
    const open = !nav.classList.contains('open');
    showMenu(open);
    if (open && e.detail === 0) nav.querySelector('a').focus();
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) showMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      showMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('header')) showMenu(false);
  });
  const language = $('#language'), target = language.getAttribute('href');
  const legacy = {
    '#product-intro':'#analysis', '#vision':'#roadmap', '#request-demo':'#contact',
    '#pricing':'#contact', '#team':'#about', '#bulletin':'#about',
    '#ai-summary':'#analysis', '#blog':'#about'
  };
  function fragment() {
    const alias = legacy[location.hash];
    if (alias) {
      history.replaceState(null, '', alias);
      $(alias).scrollIntoView();
    }
    language.href = target + location.hash;
  }
  fragment();
  window.addEventListener('hashchange',fragment);
  const sections = all('main section[id], #faq');
  let last = '';
  function currentSection() {
    const current = sections.filter(s => s.getBoundingClientRect().top <= 160).pop();
    const atBottom = window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 2;
    const id = atBottom ? 'contact' : current ? (current.id === 'faq' ? 'about' : current.id) : '';
    if (id === last) return;
    last = id;
    all('nav a').forEach(a => {
      if (a.hash === '#' + id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    // Keep the chosen anchor stable during scrolling and keyboard focus changes.
    if (!location.hash) language.href = target + (id ? '#' + id : '');
  }
  window.addEventListener('scroll', currentSection, {passive:true});
  const copy = $('#copy'), copyLabel = $('#copy span'), initialLabel = copyLabel.textContent;
  let copyTimer;
  copy.addEventListener('click', async () => {
    const mail = 'info@redcell-ai.com';
    try {
      await navigator.clipboard.writeText(mail);
      copyLabel.textContent = txt('이메일을 복사했습니다','Email copied');
    } catch (_) {
      const selection = window.getSelection(), range = document.createRange();
      range.selectNodeContents($('.email'));
      selection.removeAllRanges();
      selection.addRange(range);
      copyLabel.textContent = txt('선택한 주소를 복사해 주세요','Copy the selected address');
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {copyLabel.textContent = initialLabel;},3000);
  });

  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  // Seeded distributions keep the illustrative views consistent across redraws.
  function generator(seed) {
    return function () {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return (seed + 0.5) / 4294967296;
    };
  }
  const rand = generator(1031);
  function normal() {
    return Math.sqrt(-2*Math.log(rand())) * Math.cos(2*Math.PI*rand());
  }
  function context(canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const scale = Math.min(2,window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w*scale) || canvas.height !== Math.round(h*scale)) {
      canvas.width = Math.round(w*scale);
      canvas.height = Math.round(h*scale);
    }
    const g = canvas.getContext('2d');
    g.setTransform(scale,0,0,scale,0,0);
    g.clearRect(0,0,w,h);
    return [g,w,h];
  }
  function line(g,a,b,color,width) {
    g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]);
    g.lineWidth=width||1; g.strokeStyle=color; g.stroke();
  }
  function circle(g,x,y,r,fill,stroke,width) {
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2);
    if (fill) {g.fillStyle=fill;g.fill();}
    if (stroke) {g.lineWidth=width||1;g.strokeStyle=stroke;g.stroke();}
  }
  const plot=$('#cloud'), callout=$('#callout'), hint=$('#plot-hint span');
  const red=['#b90c37','#f12645','#ef1631','#fc4153','#fb7153'];
  const blue=['#233dad','#2453d3','#417bfb','#2884ef','#75adff'];
  const green=['#007e94','#049d9d','#1aacaf','#2fb9bd','#69cece'];
  const points=[];
  function population(n,fn,colors,size) {
    for(let i=0;i<n;i++){
      const u=normal(),v=normal(),q=normal(),p=fn(u,v,q);
      if (p.some(x=>Math.abs(x)>0.98)) continue;
      const core= Math.sqrt(u*u+v*v+q*q);
      const color=colors[clamp(Math.floor(core*1.1+rand()*1.8-.7),0,4)];
      points.push({pos:p,color,r:size*(.65+rand()*.85),alpha:clamp(1.08-core*.19+rand()*.09,.22,.96)});
    }
  }
  population(3600,(u,v,q)=>[-.59+.18*u+.07*v,-.21+.15*v+.04*q,-.04+.24*v+.07*u+.15*q+.045*u*u],blue,1.72);
  population(4400,(u,v,q)=>[-.06+.16*u+.045*q,.24+.18*v+.08*u,.32+.24*u+.20*v+.15*q-.055*u*u],red,1.75);
  population(2400,(u,v,q)=>[.43+.17*u,-.44+.18*v+.08*u,-.43+.10*u+.12*q+.035*v*v],green,1.7);
  const rare=[.65,.47,.40];
  population(102,(u,v,q)=>[rare[0]+u*.045,rare[1]+v*.045,rare[2]+q*.061],red,2.15);
  for(let i=0;i<460;i++){
    points.push({pos:[rand()*1.94-.97,rand()*1.94-.97,rand()*1.94-.97],color:'#7c94b7',r:.7+rand()*.7,alpha:.29});
  }
  let yaw=.62, tilt=.395, dim=3, drag=null, frame=0;
  const start=[.62,.395];
  function render() {
    frame=0;
    const [g,w,h]=context(plot);
    if(!w||!h) return;
    const small=w<490;
    const s=Math.max(.67,w/670);
    const cos=Math.cos(yaw),sin=Math.sin(yaw);
    const flat=dim===2;
    const map=flat ? (x,y,z)=>[w*(.50+x*.395),h*(.50-z*.39)] :
      (x,y,z)=>[w*(.50+.303*(x*cos+y*sin)),h*(.493+.285*((x*sin-y*cos)*Math.sin(tilt)-z*Math.cos(tilt)))];
    const backY=cos>=0?1:-1, backX=sin>=0?-1:1;
    const grid='#d8e0eb',wall='#c7d2e1';
    const segment=(a,b,strong)=>line(g,map(...a),map(...b),strong?wall:grid,strong?1:.68);
    for(let i=0;i<=8;i++) {
      const f=i/4-1,edge=i===0||i===8;
      segment([f,backY,-1],[f,backY,1],edge);
      segment([-1,backY,f],[1,backY,f],edge);
      if(!flat){
        segment([backX,f,-1],[backX,f,1],edge);
        segment([backX,-1,f],[backX,1,f],edge);
        segment([-1,f,-1],[1,f,-1],edge);
        segment([f,-1,-1],[f,1,-1],edge);
      }
    }
    if(!flat) {
      g.setLineDash([3,5]);
      segment([-backX,-backY,-1],[-backX,-backY,1],false);
      segment([-backX,-1,1],[-backX,1,1],false);
      segment([-1,-backY,1],[1,-backY,1],false);
      g.setLineDash([]);
    }
    g.font='600 '+(small?10:12)+'px Arial,sans-serif';
    g.fillStyle='#586a81'; g.textAlign='center';g.textBaseline='middle';
    function axis(str,anchor,dx,dy) {
      g.fillText(str,clamp(anchor[0]+dx,19,w-19),clamp(anchor[1]+dy,10,h-9));
    }
    const left=flat?map(-1,0,0):map(cos>=0?-1:1,sin>=0?-1:1,0);
    axis('SFL',left,small?-16:-24,0);
    axis('FSC',map(0,-backY,-1),0,small?13:19);
    if(!flat) axis('SSC',map(-backX,0,-1),0,small?13:19);
    // A shared plot with a synthetic candidate marked for discussion.
    for(const pt of points) {
      const m=map(...pt.pos);
      g.globalAlpha=pt.alpha;
      circle(g,m[0],m[1],s*pt.r,pt.color);
    }
    g.globalAlpha=1;
    const [x,y]=map(...rare);
    const radius=flat?w*.058:w*.049;
    circle(g,x,y,radius+4,'rgba(232,27,62,.035)','#ec9daa',.6);
    circle(g,x,y,radius,null,'#d3193d',1.3);
    const labelW=callout.offsetWidth, labelH=callout.offsetHeight;
    const lx=clamp(x+w*.061,6,w-labelW-5);
    const ly=clamp(y-h*.146,labelH+3,h-labelH);
    callout.style.left=lx+'px';callout.style.top=ly+'px';
    const dx=lx-x,dy=ly-y,d=Math.max(.1,Math.hypot(dx,dy));
    line(g,[x+dx*radius/d,y+dy*radius/d],[lx,ly],'#d81939',1);
  }
  function redraw(){if(!frame) frame=requestAnimationFrame(render);}
  function view(mode){
    dim=mode;
    drag=null;
    plot.parentElement.classList.toggle('flat',dim===2);
    hint.textContent=dim===3?txt('드래그하여 회전','Drag to rotate'):txt('FSC와 SFL 분포','FSC and SFL');
    plot.setAttribute('aria-label',dim===3?txt('합성 세포 분포 산점도. 방향키로 회전할 수 있습니다.','Synthetic cell scatter plot. Rotate with arrow keys.'):txt('FSC와 SFL로 본 합성 세포 분포','Synthetic population distribution by FSC and SFL'));
    plot.tabIndex=dim===3?0:-1;
    all('[data-dim]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.dim)===mode)));
    redraw();
  }
  function reset(){[yaw,tilt]=start;view(3);}
  $('.reset').addEventListener('click',reset);
  all('[data-dim]').forEach(b=>b.addEventListener('click',()=>view(Number(b.dataset.dim))));
  plot.addEventListener('pointerdown',e=>{
    if(dim!==3||e.button!==0||!e.isPrimary) return;
    plot.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,a:yaw,b:tilt,id:e.pointerId};
  });
  plot.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    yaw=drag.a+(e.clientX-drag.x)*4/plot.clientWidth;
    tilt=clamp(drag.b+(e.clientY-drag.y)/plot.clientHeight,.1,.58);
    redraw();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>plot.addEventListener(type,()=>{drag=null;}));
  plot.addEventListener('keydown',e=>{
    if(dim!==3)return;
    if(e.key==='ArrowLeft')yaw-=.1;
    else if(e.key==='ArrowRight')yaw+=.1;
    else if(e.key==='ArrowDown')tilt=Math.min(.58,tilt+.04);
    else if(e.key==='ArrowUp')tilt=Math.max(.1,tilt-.04);
    else if(e.key==='Home')reset();
    else return;
    e.preventDefault();redraw();
  });

  // The two artificial samples have known, intentionally different group sizes.
  // Compute the displayed fractions from the dots inside the same ellipse.
  const detail=$('#detail'), stepButtons=all('.step');
  const gate={x:.765,y:.71,rx:.112,ry:.148};
  const inside=p=>Math.pow((p.x-gate.x)/gate.rx,2)+Math.pow((p.y-gate.y)/gate.ry,2)<=1;
  function sample(extra) {
    const dots=[];
    while(dots.length<1200){
      const a=normal(),b=normal(),i=dots.length;
      const p=i<extra ? {x:.77+.032*a,y:.71+.043*b} :
        i<700 ? {x:.275+.084*a,y:.31+.098*b+.045*a} :
        {x:.505+.072*a,y:.54+.121*b+.060*a};
      if(p.x<.025||p.x>.975||p.y<.035||p.y>.965)continue;
      p.alt=i>=700;
      dots.push(p);
    }
    return dots;
  }
  const samples=[sample(20),sample(57)];
  let step=0;
  const fmt=p=> (100*p.filter(inside).length/p.length).toFixed(1)+'%';
  function drawExample(){
    const [g,w,h]=context(detail);
    if(!w||!h)return;
    const count=step===2?2:1;
    const gap=w<420?12:28;
    const slice=(w-(count-1)*gap)/count;
    const narrow=slice<245;
    const top=count===2?38:15, btm=h-27;
    g.font=(narrow?'11':'12')+'px Arial,sans-serif';
    g.textBaseline='middle';
    for(let i=0;i<count;i++) {
      const left=(slice+gap)*i+(narrow?12:37),right=(slice+gap)*i+slice-9;
      const X=v=>left+(right-left)*v, Y=v=>btm-(btm-top)*v;
      for(let k=0;k<=5;k++) {
        const u=k/5;
        line(g,[left,Y(u)],[right,Y(u)],k?'#e5eaf2':'#a4b3c6',.9);
        line(g,[X(u),btm],[X(u),top],k?'#e5eaf2':'#a4b3c6',.9);
      }
      const data=samples[i];
      g.fillStyle='#586a80';
      g.textAlign='center';
      g.fillText('FSC',X(.5),h-8);
      g.save();g.translate(narrow?left-6:left-20,Y(.5));g.rotate(-Math.PI/2);
      g.fillText('SFL',0,0);g.restore();
      for(const p of data){
        const selected=step>0&&inside(p);
        const ink=selected?'#d3163b':p.alt?'#1b9ca7':'#3769dc';
        g.globalAlpha=selected ? .91 : .58;
        circle(g,X(p.x),Y(p.y),narrow?1.15:1.85,ink);
      }
      g.globalAlpha=1;
      if(step>0){
        g.beginPath();
        g.ellipse(X(gate.x),Y(gate.y),(right-left)*gate.rx,(btm-top)*gate.ry,0,0,Math.PI*2);
        g.strokeStyle='#d81939';g.lineWidth=1.5;g.stroke();
        g.fillStyle='#cb1336';
        g.fillText(fmt(data),X(gate.x),Y(.925));
      }
      if(count===2){
        g.fillStyle='#19283e';
        g.fillText(txt('검체 ','Sample ')+(i?'B':'A'),X(.5),14);
      }
    }
  }
  function changeStep(index) {
    step=index;
    stepButtons.forEach((button,i)=>button.setAttribute('aria-pressed', String(i===index)));
    $('.fig-title').textContent=[txt('검체 A · 전체 분포','Sample A · Distribution'),txt('검체 A · 후보 영역','Sample A · Candidate region'),txt('동일한 영역으로 비교','Same region in both samples')][step];
    const sampleA=fmt(samples[0]), sampleB=fmt(samples[1]);
    const selected=samples[0].filter(inside).length;
    $('#reading').textContent=[
      txt('각 점은 하나의 이벤트입니다. 두 축은 장비의 서로 다른 측정 항목입니다.','Each dot represents an event. Each axis shows a different instrument channel.'),
      txt('검체 A의 점 1,200개 중 '+selected+'개('+sampleA+')가 빨간색 영역에 있습니다.',selected+' of 1,200 events in sample A ('+sampleA+') fall inside the red outline.'),
      txt('예시 영역에 포함된 비율은 검체 A에서 '+sampleA+', 검체 B에서 '+sampleB+'입니다.', 'The marked region contains '+sampleA+' of sample A and '+sampleB+' of sample B.')
    ][step];
    drawExample();
  }
  stepButtons.forEach((button,i)=>button.addEventListener('click',()=>changeStep(i)));
  function resize(){
    if(window.innerWidth>800)showMenu(false);
    redraw();
    drawExample();
    currentSection();
  }
  window.addEventListener('resize',resize);
  if('ResizeObserver' in window){
    const observer=new ResizeObserver(()=>{redraw();drawExample();});
    observer.observe(plot);observer.observe(detail);
  }
  if(document.fonts)document.fonts.ready.then(redraw);
  render();changeStep(0);currentSection();
})();
