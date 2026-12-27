const RAW=JSON.parse(window.__physlabRawParts.join(''));
'use strict';
const $=id=>document.getElementById(id),T=THREE,PI=Math.PI,g=9.81,rad=PI/180,{sin,cos,sqrt,abs,min,max}=Math,clamp=(n,a,b)=>max(a,min(b,n)),smooth=t=>t*t*(3-2*t),num=(n,k=2)=>(abs(n)<.000001?0:n).toFixed(k).replace('.',',')
const paths={help:'M12 17v.1 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',full:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',mouse:'M5 10V8a7 7 0 1 1 14 0v8a7 7 0 1 1-14 0Z M12 6v4',plus:'M5 12h14M12 5v14',minus:'M5 12h14',center:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',restart:'M3 11a9 9 0 1 1 2 7M3 4v7h7',back:'M21 12H3m7-7-7 7 7 7',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',play:'M6 4v16l13-8Z',pause:'M7 5h3v14H7zM14 5h3v14h-3z',go:'M6 18 18 6M6 6h12v12'}
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)))
const settings=[
['Маятник','Математический маятник','Период малых колебаний',[['Длина маятника','м',.8,2.4,.05,2],['Начальный угол','°',5,45,1,25],['Масса груза','кг',.5,2,.1,1]],['Период','Текущий угол','Скорость','Сила натяжения','Сила тяжести mg'],'При большом угле период больше, чем даёт формула для малых углов. Масса груза на период не влияет.'],
['Пружина','Пружина с грузом','Закон Гука',[['Масса груза','кг',.5,1.8,.05,1],['Жёсткость','Н/м',20,60,1,32],['Амплитуда','см',0,25,1,16]],['Период','Деформация x','Сила упругости','Сила тяжести'],'Пунктир отмечает равновесие. При сжатии пружины сила упругости направлена вниз. Сопротивлением воздуха пренебрегаем.'],
['Рычаг','Момент силы рычага','Момент силы тяжести',[['Масса слева','кг',.4,1.6,.01,.8],['Левое плечо','м',.8,1.6,.01,1.5],['Масса справа','кг',.4,1.6,.01,1.2],['Правое плечо','м',.8,1.6,.01,1]],['Момент слева','Момент справа','Наклон','Реакция опоры'],'Синяя линия показывает плечо силы. Упругий шарнир имеет жёсткость 23 Н·м/рад. Предел наклона 16°. Инерция балки не учитывается.'],
['Горка','Движение по горке','Сила трения на горке',[['Угол наклона','°',8,36,1,22],['Масса тела','кг',.5,2,.1,1],['Путь до финиша','м',1,3.75,.05,3.75],['Коэффициент трения μ','',0,.8,.01,.25]],['Ускорение','Скорость','Высота','Потенциальная энергия','Кинетическая энергия','Выделилось теплоты','Реакция опоры N','Сила трения Fтр'],'При μ = 0 трения нет. Чем больше μ, тем медленнее спуск. Для трения покоя и скольжения принят один коэффициент.'],
['Сосуды','Сообщающиеся сосуды','Давление столба жидкости',[['Уровень слева','м',.5,2.8,.05,2.55],['Уровень справа','м',.5,2.8,.05,.65],['Плотность','кг/м³',700,1300,10,1000],['Скорость выравнивания','с⁻¹',.5,2.5,.05,1.65]],['Высота слева','Высота справа','Давление слева','Давление справа','Общий уровень'],'Одна жидкость, одинаковые сечения. Избыточное давление измеряется на 17 см выше дна. Разность уровней убывает экспоненциально.']]
let renderer
try{renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){
 $('intro').innerHTML='<h1>Для зала нужен WebGL</h1><div>Откройте файл в Edge или Chrome с аппаратным ускорением.</div>';throw e
}
renderer.setPixelRatio(min(devicePixelRatio,1.8))
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,120),V=(...v)=>new T.Vector3(...v)
const add=(pa,o,x=0,y=0,z=0)=>{pa.add(o);o.position.set(x,y,z);return o},group=(p,...v)=>add(p,new T.Group(),...v)
const lamp=(x,y,z,c,i)=>add(scene,new T.DirectionalLight(c,i),x,y,z)
scene.add(new T.HemisphereLight(0xe4f6ff,0x8097cb,1.65))
lamp(5,9,6,0xfff3e2,1.75);lamp(-6,4,0,0x92d9ff,1.05);lamp(1,6,-5,0x8fc7ff,1.5)
const mats={},paint=(color,flat=false)=>mats[color+flat]??=(flat?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,specular:0x344456,shininess:38}))
const palette={'Графит':0x294461,'Титан':0xb1cce3,'Лазурь':0x26baff,'Фарфор':0xd9e6f4,'Латунь':0xffab2a,'Вода':0x128feb,'Поверхность':0x52ecff,'Тяжесть':0xff594c,'Реакция':0x42ffbd}
function buf([k,str],n){
 const raw=Uint8Array.from(atob(str),ch=>ch.charCodeAt(0)),C=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array})[k]
 return new T.BufferAttribute(new C(raw.buffer),n)
}
function unpack(data,map){
 const {geo,p,r,s,n,c}=data;let o
 if(geo){
 const [pos,nrm,ix,m]=geo,g=new T.BufferGeometry()
 g.setAttribute('position',buf(pos,3));g.setAttribute('normal',buf(nrm,3));g.setIndex(buf(ix,1))
 o=new T.Mesh(g,paint(palette[m]||0x8199ab,['Реакция','Тяжесть','Лазурь','Поверхность'].includes(m)))
 }else o=new T.Group()
 if(p)o.position.fromArray(p);if(r)o.quaternion.fromArray(r);if(s)o.scale.fromArray(s)
 if(c)c.forEach(child=>o.add(unpack(child,map)))
 o.name=n;map[n]=o;return o
}
const room=group(scene),cube=new T.BoxGeometry()
function box(p,x,y,z,w,h,d,c,lit=false){
 const o=add(p,new T.Mesh(cube,paint(c,lit)),x,y,z);o.scale.set(w,h,d);return o
}
function line(p,pts,color,alpha=1){
 const geo=new T.BufferGeometry().setFromPoints(pts.map(v=>V(...v)))
 return add(p,new T.Line(geo,new T.LineBasicMaterial({color,transparent:true,opacity:alpha})))
}
function texture(draw,w=256,h=256){
 let can=document.createElement('canvas');can.width=w;can.height=h;draw(can.getContext('2d'),w,h)
 let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;return tex
}
const blur=texture((c,w)=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'white');g.addColorStop(.4,'#ffffff70');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,w)})
function panel(p,x,y,z,w,h,tex,color=0xffffff,opacity=1,ground=false){
 let o=add(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,color,transparent:true,opacity,depthWrite:false})),x,y,z)
 if(ground)o.rotation.x=-PI/2;return o
}
const floor=box(room,0,-.08,0,80,.15,80,0x102032)
panel(room,0,.005,1,30,24,blur,0x236182,.32,true)
const grid=new T.GridHelper(60,48,0x355572,0x355572);grid.material.transparent=true;grid.material.opacity=.44;room.add(grid)
box(room,0,10,-7.8,60,20,.5,0x101f33)
for(let x=-25;x<=25;x+=2.5){
 box(room,x,9.2,-7.49,2.47,18.35,.1,0x152840)
 box(room,x,1.65,-7.4,2.46,.03,.04,0x385578)
}
for(let x of [-11,-8.6,-4.25,4.25,8.6,11]){
 box(room,x,4,-7.27,.27,8,.35,0x233d57)
 box(room,x,3.25,-7.07,.049,5.5,.035,0x72d9ff,true)
 panel(room,x,3.2,-7.04,1.3,9,blur,0x2acfff,.32)
}
for(let y of [.22,.42])box(room,0,y,-7.25,55,.035,.04,0x428db7,true)
for(let s of [-1,1]){
 for(let x of [8.8,9.12])box(room,s*x,.009,1,.026,.008,20,0x4d95af,true)
 for(let z=-6;z<12;z+=.55)box(room,s*8.46,.01,z,.21,.01,.025,0x4c7796,true)
}
for(let k=0;k<2;k++)line(room,Array.from({length:360},(_,i)=>{let x=(i-180)/9;return [x,2.84+sin(x*1.6+k*2)*.7*cos(.5*x),-7.35]}),0x51b2db,.25)
const podium=(p,w)=>{
 panel(p,0,.015,0,w*1.75,4.6,blur,0x00050e,.94,true)
 box(p,0,.13,0,w-.2,.24,2.13,0x0b1626)
 box(p,0,.25,0,w-.22,.035,2.14,0x3aaec1,true)
 box(p,0,.62,0,w-.16,.72,2.22,0x253d55)
 box(p,0,.65,1.115,w-.4,.51,.02,0x14283d)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)box(p,s*(w/2-.38-i*.092),.63,1.136,.045,.23,.012,0x344e65)
 }
 box(p,0,1.02,0,w,.14,2.38,0x50687c)
 box(p,0,.931,1.195,w-.03,.025,.02,0x54f0dc,true)
 panel(p,0,.93,1.215,w*1.15,.42,blur,0x23ffe4,.54)
 panel(p,0,1.095,0,w,2.3,blur,0x030711,.85,true)
}
const rigs=RAW.map((d,i)=>{
 let map={},base=group(scene),stage=group(base),mesh=unpack(d,map);base.add(mesh)
 if(i===3){
  const arrow=map['F • Fтр']=group(mesh)
  const mat=paint(0xdb82ff,true)
  add(arrow,new T.Mesh(new T.CylinderGeometry(.017,.017,1,16),mat))
  add(arrow,new T.Mesh(new T.ConeGeometry(1,1,24),mat))
 }
 const el=document.createElement('button');el.className='tag';el.innerHTML='<span>0'+(i+1)+'</span>'+settings[i][0]+icon('go')
 el.onclick=()=>openLab(i);$('labels').append(el)
 const scale=[.82,.82,1,.91,.85][i];podium(stage,[4.1,4.1,5.8,5.8,5.25][i])
 return {base,stage,mesh,map,scale,el,i,values:settings[i][3].map(p=>p[5]),t:i*.23,auto:true,marks:[],vectors:Object.keys(map).filter(k=>k.startsWith('F •')).map(k=>map[k])}
})
RAW.length=0
let active=-1,playing=true,yaw=0,pitch=0,zoom=1,W,H,worldWidth,focusY,compact,drag=null,over=-1
const lab=()=>rigs[active],sideName=j=>j?'.001':''
function layout(){
 W=$('view').clientWidth;H=$('view').clientHeight;compact=W/H<.93
 renderer.setSize(W,H,false)
 const hall=active<0
 room.visible=hall
 rigs.forEach(({base,stage,mesh,scale,i,el})=>{
 base.visible=hall||i===active;stage.visible=hall
 let [x,z]= (compact?[[-3.05,-6.8],[3.05,-6.8],[-3.05,0],[3.05,0],[0,8.15]]:[[-6,-3.85],[6,-3.85],[-3.55,4.8],[3.55,4.8],[0,-3.85]])[i]
 base.position.set(hall?x:0,0,hall?z:0)
 base.rotation.y=hall?(i===0?.14:i===1?-.14:i===2?.07:i===3?-.07:0):0;mesh.position.y=hall?1.1:0;mesh.scale.setScalar(hall?scale:1)
 el.hidden=!hall;el.classList.remove('hot')
 })
 updateCamera()
}
function updateCamera(){
 let hall=active<0,angle=(hall?(compact?.69:.535):.09)+pitch
 let hh=hall?(compact?max(20,13*H/W):max(11.65,18.95*H/W)):max([5.95,5.95,4.68,5.68,5.08][active],[5.46,4.2,6.05,6.22,6.16][active]*H/W)
 hh/=zoom;worldWidth=hh*W/H
 focusY=hall?(compact?2.15:2.65):[2.05,2.05,1.32,1.85,1.65][active]
 camera.left=-worldWidth/2;camera.right=worldWidth/2;camera.top=hh/2;camera.bottom=-hh/2
 camera.position.set(sin(yaw)*cos(angle)*35,focusY+sin(angle)*35,cos(yaw)*cos(angle)*35)
 camera.lookAt(0,focusY,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 if(hall)for(let r of rigs)place(r.el,V(r.base.position.x,.57,r.base.position.z+1.23))
}
function place(el,pos,dx=0,dy=0){
 pos.project(camera);el.style.left=((pos.x+1)*W/2+dx)+'px';el.style.top=((1-pos.y)*H/2+dy)+'px'
}
function pendulum(r,L,ang){
 let key=L+':'+ang
 if(key===r.pkey)return
 r.pkey=key
 let a=1,b=cos(ang/2)
 for(let i=0;i<6;i++)[a,b]=[(a+b)/2,sqrt(a*b)]
 const P=2*PI*sqrt(L/g)/a,h=P/2048,acc=q=>-g/L*sin(q)
 r.P=P;r.qs=[]
 let q=ang,v=0
 for(let i=0;i<=2048;i++){
  r.qs.push(q)
  const k=acc(q),u=v+k*h/2,c=acc(q+h*v/2),w=v+c*h/2,d=acc(q+h*u/2),e=acc(q+h*w)
  q+=h*(2*v+2*u+2*w+h*d)/6;v+=h*(k+2*c+2*d+e)/6
 }
 let width=max(0,L*sin(ang)-.84)
 for(let [name,o] of Object.entries(r.map)){
  if(name.startsWith('Рама |')||name.startsWith('Основание |')){
   let x=o.userData.start??=o.position.x
   if(abs(x)>.01)o.position.x=x+Math.sign(x)*width
   else o.scale.x=1+width/1.26
  }
  if(name.startsWith('След')){
   let n=Number(name.split('.')[1]||0),q=ang*(n-12)/12
   o.position.set(L*sin(q),3.83-L*cos(q),-.24)
  }
 }
}
function incline([angle,m,s,mu]){
 const q=angle*rad,S=sin(q),C=cos(q),N=m*g*C
 const stuck=S<=mu*C,F=stuck?m*g*S:mu*N,A=stuck?0:g*(S-mu*C)
 return {q,S,C,N,F,A,stuck,time:stuck?0:sqrt(2*s/A)}
}
function cycle(r){
 let [a,b,c,k]=r.values
 if(r.i===0){pendulum(r,a,b*rad);return r.P}
 if(r.i===3)return incline(r.values).time+1.3
 return [0,2*PI*sqrt(a/b),11,0,7/k+1.4][r.i]
}
const stages=[[.8,1.5,1.2,1],[1.2,1.5,1.2,1],[1.2,1,1.2,1],[1.2,1,1.2,1.5],[1.2,1,.8,1.5],[.8,1.5,1.2,1]]
function simulate(r,dt){
 let {i,map:m}=r,selected=active===i,manual=i===2&&!r.auto,p=cycle(r)
 if(!manual)r.t=(r.t+dt)%p
 let t=r.t,example='',[a,b,c,d]=r.values,out=[],status='',labels=0
 const annotate=(text,x,y,color)=>{
 if(!selected)return
 let el=$('vectors').children[labels++]
 if(!el){el=document.createElement('span');el.className='vlabel';$('vectors').append(el)}
 el.hidden=false;el.textContent=text;el.style.color=color;place(el,V(x,y,.37))
 }
 const force=(id,x,y,theta,len,z=.39)=>{
  const o=m['F • '+id]
  o.position.set(x,y,z);o.rotation.z=theta;o.scale.y=max(.00001,len)
  if(id==='Fтр'){
   const [shaft,tip]=o.children,h=min(.097,len*.48),radius=min(.061,len*.34)
   o.scale.y=1;shaft.position.y=(len-h)/2;shaft.scale.set(min(1,len*9),max(.00001,len-h),min(1,len*9))
   tip.scale.set(radius,h,radius);tip.position.y=len-h/2
  }
  o.visible=selected&&$('forces').checked&&len>(id==='Fтр'?0:.012)
  if(!o.visible)return
  let el=$('vectors').children[labels++]
  if(!el){el=document.createElement('span');el.className='vlabel';$('vectors').append(el)}
  el.hidden=false;el.textContent=id==='T'?'Fнат':id;el.style.color=id==='Fтр'?'#edb6ff':id==='mg'||i===2&&id!=='R'?'#ff8b79':i===4&&id==='F1'?'#ffcf68':'#67ffce'
  place(el,V(x-len*sin(theta),y+len*cos(theta),z),id==='Fтр'?-25:i===4?0:id==='F1'?-19:id==='Fупр'?32:21,i===4?-18:0)
 }
 if(i===0){
  let j=t/p*2048,k=Math.floor(j),q=r.qs[k]+(r.qs[k+1]-r.qs[k])*(j-k)
  let x=-a*sin(q),y=3.83-a*cos(q),v2=max(0,2*g*a*(cos(q)-cos(b*rad))),F=c*(g*cos(q)+v2/a)
  m['Ось'].rotation.z=-q;m['Груз маятника'].position.y=-a;m['Груз маятника'].scale.setScalar(Math.cbrt(c))
  m['Нить маятника'].position.y=-a/2;m['Нить маятника'].scale.y=a
  let scale=min(.055,.8*a/(c*g*(3-2*cos(b*rad))))
  force('mg',x,y,PI,c*g*scale);force('T',x,y,-q,F*scale)
  example='T ≈ 2π · √('+num(a)+' / 9,81) ≈ '+num(2*PI*sqrt(a/g))+' с'
  out=[num(p)+' с',num(-q/rad,1)+'°',num(sqrt(v2))+' м/с',num(F)+' Н',num(c*g)+' Н']
 }else if(i===1){
  const size=Math.cbrt(a),rest=2.2815625-.285*(size-1),eq=a*g/b,x=eq+c/100*cos(2*PI*t/p),y=rest-x,F=x*b
  m['Груз | центр массы (COM)'].scale.setScalar(size);m['Груз | центр массы (COM)'].position.y=y;m['Пружина'].scale.y=(3.91-y-.285*size)/1.65
  for(let n in m)if(n.startsWith('Уровень'))m[n].position.y=rest-eq
  let factor=min(.058,1.05/(a*g+b*c/100),.74/(a*g))
  force('mg',F<0?-.2:0,y,PI,a*g*factor);force('Fупр',F<0?.2:0,y,F<0?PI:0,abs(F)*factor)
  example='Fупр ≈ '+b+' · '+num(abs(x),4)+' ≈ '+num(abs(F))+' Н'
  out=[num(p)+' с',num(100*x,1)+' см',num(abs(F))+' Н',num(a*g)+' Н']
 }else if(i===2){
  if(r.auto){
   let j=min(4,Math.floor(t/2.2)),u=smooth(clamp((t-j*2.2-.7)/1.4,0,1))
   r.values=stages[j].map((x,k)=>x+u*(stages[j+1][k]-x))
   if(j===4){r.values[0]=1.2/r.values[1];r.values[2]=1.2/r.values[3]}
   ;[a,b,c,d]=r.values
   if(selected)showValues()
  }
  const M=a*g*b,N=c*g*d,q=clamp((N-M)/23,-16*rad,16*rad)
  m['Коромысло'].rotation.z=-q
  for(let j=0;j<2;j++){
   let suffix=sideName(j),x=j?d:-b,mass=j?c:a,y=1.78-x*Math.tan(q)
   m['Подвес'+suffix].position.set(x,y,0);m['Груз'+suffix].scale.setScalar(Math.cbrt(mass))
   const l=m['Плечо'+suffix],mark=m['Проекция'+suffix]
   l.position.x=x/2;l.scale.x=abs(x);mark.position.set(x,(y+2.7)/2,.26);mark.scale.y=2.7-y;l.position.y=2.7
   annotate(num(abs(x))+' м',x/2,2.86,'#72ceff')
   annotate(num(mass)+' кг',x+(j?.66:-.66),y-.33,'#ffcb71')
   force('F'+(j+1),x,y-.36,PI,.265*mass)
  }
  force('R',0,1.78,0,.265*(a+c),.56)
  status=abs(M-N)<.005?'Равновесие':M>N?'Перевес слева':'Перевес справа'
  example='M₁ ≈ '+num(a)+' · 9,81 · '+num(b)+' ≈ '+num(M)+' Н·м\nM₂ ≈ '+num(c)+' · 9,81 · '+num(d)+' ≈ '+num(N)+' Н·м'
  out=[num(M)+' Н·м',num(N)+' Н·м',num(abs(q/rad),1)+'°',num(g*(a+c))+' Н']
 }else if(i===3){
  const {q,S,C,N,F,A,stuck,time}=incline(r.values),height=.89+1.875*S
  if(stuck)t=r.t=0
  if(selected)$('playbar').hidden=stuck
  const returning=t>time,u=stuck?0:returning?1-smooth(clamp((t-time-.3)/1,0,1)):(t/time)**2
  let size=Math.cbrt(b),L=1.875-c*(1-u),x=L*C+.16*size*S,y=height-L*S+.16*size*C
  m['Ползун'].scale.setScalar(size)
  const rail=m['Направляющая'];rail.rotation.z=-q;rail.position.y=height
  for(let j=0;j<4;j++){
   let suffix=j?'.00'+j:'',support=m['Опора'+suffix],trim=m['Вставка'+suffix],sx=support.position.x
   let orig=.89+1.875*sin(22*rad)-sx*Math.tan(22*rad)-.46
   let h=height-sx*S/C-.46
   support.position.y=trim.position.y=.32+h/2;support.scale.y=trim.scale.y=h/orig
  }
  m['Ползун'].position.set(x,y,0);m['Ползун'].rotation.z=-q
  if(!returning){
   let scale=min(.72*b,.96)
   force('mg',x,y,PI,scale,.46);force('N',x,y,-q,C*scale,.46)
   force('Fтр',L*C,height-L*S,PI/2-q,F/(b*g)*scale,.51)
   status=stuck?'Трение покоя':d===0?'Без трения':'Трение скольжения'
  }else{m['F • mg'].visible=m['F • N'].visible=m['F • Fтр'].visible=false;status='Возврат к началу'}
  if(selected){
   const eq=$('formula').querySelector('.eq'),formula=stuck?'F<sub>тр</sub> = mg · sin α ≤ μN':'F<sub>тр</sub> = μ · N'
   if(eq.innerHTML!==formula)eq.innerHTML=formula
  }
  example=stuck?'Fтр ≈ '+num(F)+' Н ≤ '+num(d*N)+' Н,  a = 0':'Fтр ≈ '+num(d)+' · '+num(N)+' ≈ '+num(F)+' Н'
  out=returning?Array(8).fill('—'):[num(A,A>0&&A<.01?4:2)+' м/с²',num(A*t)+' м/с',num(c*(1-u)*S)+' м',num(b*g*c*S*(1-u))+' Дж',num(b*A*c*u)+' Дж',num(F*c*u)+' Дж',num(N)+' Н',num(F)+' Н']
 }else{
  const avg=(a+b)/2,returning=t>p-1.4,delta=(a-b)/2*(returning?smooth(clamp((t-p+1.1)/1.1,0,1)):(Math.exp(-t*d)-Math.exp(-7))/(1-Math.exp(-7)))
  let levels=[avg+delta,avg-delta],pressures=levels.map(h=>c*g*(h-.17))
  for(let j=0;j<2;j++){
   let h=levels[j],suffix=sideName(j),water=m['Столб воды'+suffix]
   water.position.y=.45+h/2;water.scale.y=h;m['Зеркало воды'+suffix].position.y=.45+h
   force('F'+(j+1),j?1.1:-1.1,.62,j?PI/2:-PI/2,pressures[j]*.00003,.51)
  }
  for(let n in m)if(n.startsWith('Уровень'))m[n].position.y=.45+avg
  if(returning)status='Возврат к началу'
  example='p₁ ≈ '+c+' · 9,81 · '+num(levels[0]-.17,3)+' ≈ '+num(pressures[0],0)+' Па'
  out=[...levels.map(h=>num(h)+' м'),...pressures.map(P=>num(P/1000)+' кПа'),num(avg)+' м']
 }
 if(!selected)return
 if($('example').textContent!==example)$('example').textContent=example
 if(i===2||i===3){
  let j=i===2?0:3
  const v=out.slice(j,i===2?2:6).map(s=>parseFloat(s.replace(',','.'))||0),base=i===2?max(...v):v[0]+v[1]+v[2]
  v.forEach((v,n)=>$('bar'+n).style.width=(base>0?v/base*100:0)+'%')
 }
 for(let k=labels;k<$('vectors').children.length;k++)$('vectors').children[k].hidden=true
 out.forEach((v,j)=>{if($('value'+j).textContent!==v)$('value'+j).textContent=v})
 $('status').textContent=status;$('clock').textContent=num(t,1)+' с';$('progress').value=t/p*1000
}
const equations=[
 ['<math><mi>T</mi><mo>≈</mo><mn>2</mn><mi>π</mi><msqrt><mfrac><mi>L</mi><mi>g</mi></mfrac></msqrt></math>',
 'T — время одного полного колебания в секундах. L — расстояние от оси до центра груза в метрах. π ≈ 3,14. Формула точнее при малых углах. В модели период рассчитан с учётом амплитуды. Сила тяжести Fтяж = m · g, где m — масса в кг.'],
 ['F<sub>упр</sub> = k · |x|',
 'Fупр — модуль силы упругости в ньютонах. k — жёсткость пружины в Н/м. |x| — изменение длины пружины в метрах без учёта знака. Для подстановки делим сантиметры на 100. В равновесии k · x = m · g. Период колебаний T = 2π√(m / k), где m — масса в кг.'],
 ['M = F · d = m · g · d',
 'M — момент силы в Н·м. F — сила тяжести в ньютонах, m — масса в кг. Плечо d — расстояние от оси до линии действия силы по перпендикуляру, в метрах. Индекс 1 обозначает левый груз, 2 — правый. При M₁ = M₂ балка горизонтальна.'],
 ['F<sub>тр</sub> = μ · N',
 'μ — коэффициент трения без единиц измерения. N = mg · cos α — сила реакции опоры в ньютонах. m — масса в кг, α — угол горки. При скольжении a = g · (sin α − μ · cos α). Если mg · sin α ≤ μN, трение покоя удерживает ползун на старте. При спуске начальная энергия mgh переходит в энергию движения mv² / 2 и теплоту Q = Fтр · s, где s — пройденный путь в метрах.'],
 ['p = ρ · g · h',
 'p — давление жидкости в паскалях без учёта атмосферы. ρ — плотность в кг/м³. h — глубина точки измерения в метрах. Для левого сосуда h = высота воды слева − 0,17 м. 1 кПа = 1000 Па. На площадку площадью S в м² действует сила F = p · S.']
]
function showValues(){
 settings[active][3].forEach(([,unit,,,step],j)=>{
 const v=lab().values[j];$('param'+j).value=v;$('out'+j).textContent=num(v,step>=1?0:step===.1?1:2)+' '+unit
 })
}
function updateButtons(){
 const r=lab(),manual=active===2&&!r.auto
 $('playbar').hidden=active<0||manual
 $('play').title=playing?'Пауза':'Продолжить';$('play').innerHTML=icon(playing?'pause':'play')
 if(active===2){$('auto').classList.toggle('active',r.auto);$('manual').classList.toggle('active',!r.auto)}
}
function openLab(i){
 active=i;over=-1;yaw=pitch=0;zoom=1;playing=true
 const hall=i<0
 document.body.classList.toggle('focus',!hall)
 for(let name of ['intro','labels','hint'])$(name).hidden=!hall
 for(let name of ['sidebar','vectors','home'])$(name).hidden=hall
 $('status').textContent='';$('vectors').replaceChildren()
 $('crumb').textContent=hall?'Виртуальная лаборатория':settings[i][0]
 if(!hall){
  const [,title,formula,params,metrics,note]=settings[i]
  $('sidebar').scrollTop=0;$('name').textContent=title;$('formula').innerHTML='<div class="law">'+formula+'</div><div class="eq">'+equations[i][0]+'</div><div id="example"></div><details><summary>Обозначения и единицы</summary><p>'+equations[i][1]+'</p><p>g = 9,81 м/с² — ускорение свободного падения. Значения на экране округлены.</p></details>';$('counter').textContent='ОПЫТ  0'+(i+1)+' / 05';$('note').textContent=note
  $('params').innerHTML=params.map(([name,unit,min,max,step],j)=>'<label><div>'+name+'<output id="out'+j+'"></output></div><input aria-label="'+name+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" id="param'+j+'"></label>').join('')
  $('measures').innerHTML=metrics.map((name,j)=>'<div class="row metric">'+name+'<b id="value'+j+'"></b></div>'+((i===2&&j<2||i===3&&j>=3&&j<6)?'<div class="track"><div id="bar'+(i===2?j:j-3)+'"></div></div>':'')).join('')
  $('preset').innerHTML=i===2?'<button id="manual">Вручную</button><button id="auto">Демонстрация</button><button id="balance">Баланс</button>':''
  const r=lab();r.t=0
  if(i===2){
   $('manual').onclick=()=>{r.auto=false;updateButtons()}
   $('auto').onclick=()=>{r.auto=true;r.t=0;playing=true;updateButtons()}
   $('balance').onclick=()=>{r.auto=false;r.values=stages[0].slice();showValues();updateButtons()}
  }
  showValues()
  params.forEach((v,j)=>$('param'+j).oninput=e=>{
   if(i===2){r.auto=false;r.values=r.values.map(x=>+x.toFixed(2));updateButtons()}
   let fraction=r.t/cycle(r);r.values[j]=+e.target.value
   r.t=((!playing||i===0&&j===2||i===3&&j===1)&&i!==2)?fraction*cycle(r):0;showValues();if(i===3)simulate(r,0)
  })
 }
 updateButtons();layout();if(!hall)simulate(lab(),0)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('canvas').animate([{opacity:.5,transform:'scale('+(hall?1.12:.84)+')'},{opacity:1,transform:'scale(1)'}],{duration:390,easing:'ease-out'})
}
$('logo').onclick=$('home').onclick=()=>openLab(-1)
$('next').onclick=()=>openLab((active+1)%5);$('prev').onclick=()=>openLab((active+4)%5)
$('play').onclick=()=>{playing=!playing;updateButtons()}
$('reset').onclick=()=>{let r=lab();r.values=settings[active][3].map(p=>p[5]);r.auto=true;playing=true;r.t=0;showValues();updateButtons();resetView()}
$('restart').onclick=()=>{lab().t=0}
$('progress').oninput=e=>{playing=false;lab().t=cycle(lab())*min(.999999,+e.target.value/1000);updateButtons()}
$('help').onclick=()=>$('guide').showModal()
$('ok').onclick=$('close').onclick=()=>$('guide').close()
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{$('full').title=document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'}
window.addEventListener('keydown',e=>{
 if($('guide').open)return
 if(e.key==='Escape'){openLab(-1);return}
 if(e.target.matches('select'))return
 if(!e.target.matches('input')&&e.key>='1'&&e.key<='5'&&e.key.length===1)openLab(+e.key-1)
 if(e.code==='Space'&&active>=0&&!$('playbar').hidden){e.preventDefault();$('play').click()}
})
function resetView(){yaw=pitch=0;zoom=1;updateCamera()}
function zoomBy(f){zoom=clamp(zoom*f,.68,active<0?1.55:2.6);updateCamera()}
$('plus').onclick=()=>zoomBy(1.13);$('minus').onclick=()=>zoomBy(1/1.13);$('center').onclick=resetView
const canvas=$('canvas'),ray=new T.Raycaster()
function pick(e){
 if(active>=0)return -1
 let b=canvas.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-b.left)/W-1,y:1-2*(e.clientY-b.top)/H},camera)
 for(const r of rigs)if(ray.intersectObject(r.base,true).some(hit=>hit.object.visible&&hit.object.geometry!==undefined))return r.i
 return -1
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch,moved:false}}
canvas.onpointermove=e=>{
 if(!drag){let next=pick(e);if(next!==over){over=next;rigs.forEach(r=>r.el.classList.toggle('hot',over===r.i))}canvas.style.cursor=over>=0?'pointer':'grab';return}
 let x=e.clientX-drag.x,y=e.clientY-drag.y,h=active<0
 if(abs(x)+abs(y)>4)drag.moved=true
 if(drag.moved){yaw=clamp(drag.yaw-x*.006,h?-.32:-PI*4,h?.32:PI*4);pitch=clamp(drag.pitch+y*.005,h?-.13:-.5,h?.2:1.16);updateCamera()}
}
canvas.onpointerup=e=>{if(drag&&!drag.moved){let i=pick(e);if(i>=0)openLab(i)}drag=null}
canvas.onpointercancel=()=>drag=null
canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.001))}
canvas.ondblclick=resetView
new ResizeObserver(layout).observe($('view'))
openLab(-1)
let prev=0
function frame(now){
 const dt=prev&&playing&&!$('guide').open?clamp((now-prev)/1000,0,.2)*+$('speed').value:0
 prev=now
 for(let r of rigs)if(r.base.visible)simulate(r,dt)
 renderer.render(scene,camera)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

