const RAW=JSON.parse(window.__physlabRawParts.join(''));
'use strict';
const $=id=>document.getElementById(id),T=THREE,PI=Math.PI,g=9.81,rad=PI/180,{sin,cos,sqrt,abs,min,max}=Math,clamp=(n,a,b)=>max(a,min(b,n)),smooth=t=>t*t*(3-2*t),num=(n,k=2)=>(abs(n)<.000001?0:n).toFixed(k).replace('.',',')
const paths={help:'M12 17v.1 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',full:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',mouse:'M5 10V8a7 7 0 1 1 14 0v8a7 7 0 1 1-14 0Z M12 6v4',plus:'M5 12h14M12 5v14',minus:'M5 12h14',center:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',restart:'M3 11a9 9 0 1 1 2 7M3 4v7h7',back:'M21 12H3m7-7-7 7 7 7',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',play:'M6 4v16l13-8Z',pause:'M7 5h3v14H7zM14 5h3v14h-3z',go:'M6 18 18 6M6 6h12v12'}
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)))
const settings=[
['Маятник','Математический маятник','Период малых колебаний',[['Длина маятника','м',.8,4,.05,2],['Начальный угол','°',-70,70,1,-25],['Масса груза','кг',.5,5,.1,1]],['Первый период','Текущий угол','Скорость','Сила натяжения','Сила тяжести mg','Сопротивление'],'Сопротивление замедляет движение. В таблице показано время первого полного колебания. Формула даёт оценку для малых углов.'],
['Пружина','Пружина с грузом','Закон Гука',[['Масса груза','кг',.5,5,.05,1],['Жёсткость','Н/м',20,150,1,32],['Отклонение от равновесия','см',-364,364,1,16]],['Период','Деформация пружины','Сила упругости','Сила тяжести','Скорость','Сопротивление','Отклонение от равновесия','ΣF вверх'],'Бирюзовая линия — естественная длина, пунктир — равновесие. Минимальная длина витков 58 см. Отрицательное отклонение задаёт старт выше него. При сжатии пружины сила упругости направлена вниз. Затухание β = 0,4 с⁻¹. Сила сопротивления направлена против скорости.'],
['Рычаг','Момент силы рычага','Момент силы тяжести',[['Масса слева','кг',.4,4,.01,.8],['Слева по балке','м',.8,2.4,.01,1.5],['Масса справа','кг',.4,4,.01,1.2],['Справа по балке','м',.8,2.4,.01,1]],['Момент слева','Момент справа','Наклон','Сумма сил тяжести','Плечо слева','Плечо справа','Момент шарнира','Сила слева','Сила справа'],'Синяя линия показывает плечо силы. Деление балки — 0,1 м. Упругий шарнир имеет жёсткость 23 Н·м/рад. Предел наклона 16°. Грузы закреплены на балке. Плечо d = r cos θ. Положительный момент направлен по часовой стрелке. Демонстрация показывает последовательность равновесных положений. При отпускании учитывается инерция грузов, масса балки не учитывается.'],
['Горка','Движение по горке','Сила трения на горке',[['Угол наклона','°',0,51,1,22],['Масса тела','кг',.5,5,.1,1],['Путь до финиша','м',0,6,.05,3.75],['Коэффициент трения μ','',0,1.2,.01,.25]],['Ускорение','Скорость','Высота','Потенциальная энергия','Кинетическая энергия','Теплота от трения','Реакция опоры N','Сила трения Fтр','Потери при остановке','Пройденный путь','Сила тяжести','Сила упора'],'Деление горки — 0,1 м. При μ = 0 трения нет. Чем больше μ, тем медленнее спуск. Коэффициенты трения покоя и скольжения приняты равными. На финише упор останавливает груз без отскока и удерживает его. Для повторного спуска нажмите ▶.'],
['Сосуды','Сообщающиеся сосуды','Давление столба жидкости',[['Уровень слева','м',.4,4,.05,2.55],['Уровень справа','м',.4,4,.05,.65],['Плотность','кг/м³',700,2000,10,1000],['Темп модели выравнивания','с⁻¹',.5,5,.05,1.65],['Вместимость слева','м³',1,6,.1,2],['Вместимость справа','м³',1,6,.1,2]],['Высота слева','Высота справа','Давление слева','Давление справа','Общий уровень','Объём слева','Объём справа','Разность давлений','Сила слева','Сила справа'],'Высота каждого сосуда 4 м. Вместимость меняет ширину при заданных начальных уровнях. Объёмы воды указаны без соединительного канала.']]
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
const dimensionY=2.7,dimensionZ=.263
const rigs=RAW.map((d,i)=>{
 let map={},base=group(scene),stage=group(base),mesh=unpack(d,map);base.add(mesh)
 if(i===4){
  ;[-1,1].map(sign=>add(mesh,new T.Mesh(new T.SphereGeometry(.055,16,12),paint(0xffdf83,true)),sign*1.35,.62,.48))
  map.flow=group(mesh,0,.98,.53)
  box(map.flow,-.06,0,0,.55,.033,.035,0x68f6dc,true)
  const tip=add(map.flow,new T.Mesh(new T.ConeGeometry(.081,.16,18),paint(0x68f6dc,true)),.27,0,0);tip.rotation.z=-PI/2
  map['Верхний слой']=map['Столб воды'].clone()
  map['Поверхность масла']=map['Зеркало воды'].clone()
  map['Верхний слой.001']=map['Верхний слой'].clone()
  map['Поверхность масла.001']=map['Поверхность масла'].clone()
  mesh.add(map['Верхний слой'],map['Поверхность масла'],map['Верхний слой.001'],map['Поверхность масла.001'])
  for(const [name,o] of Object.entries(map)){
   if(name.startsWith('Деление')&&o.position.y>2.4&&o.position.y<3.36){
    const tick=o.clone();tick.position.y+=1;mesh.add(tick);map[name+' верх']=tick
   }
  }
  for(const [name,o] of Object.entries(map))if(/^(Дно|Задняя стенка|Столб воды|Зеркало воды|Кромка|Стенка в разрезе|Деление)/.test(name)){
   o.userData.origX=o.position.x
  }
 }
 if(i===0){
  map.Рукоятка=add(map.Ось,new T.Mesh(new T.SphereGeometry(.089,24,16),paint(0x4afad7,true)))
 }
 if(i===2||i===3){
  for(const [name,o] of Object.entries(map))if(name.startsWith(i===2?'Шкала':'Штрих'))o.visible=false
  const rail=i===2?map.Коромысло:map.Направляющая
  const edge=i===2?26:30
  for(let j=-edge;j<=edge;j++){
   const tick=box(rail,0,i===2?.055:-.044,i===2?.19:.397,.012,j%5===0?.066:.032,.01,0x102234)
   tick.userData.mark=j/10
  }
  if(i===2){
   map['F • R'].visible=false
   map.centerGuide=group(mesh)
   for(let j=0;j<7;j++)box(map.centerGuide,0,dimensionY-.11-j*.091,dimensionZ,.012,.049,.012,0x68bbef,true)
   for(let j=-1;j<=1;j++)map['Отметка'+j]=box(mesh,0,dimensionY,dimensionZ,.024,.114,.024,0x65ceff,true)
  }
 }
 if(i<2||i===3){
  const arrow=map[i===3?'F • Fтр':'F • Fсопр']=group(mesh)
  const mat=paint(0xdb82ff,true)
  add(arrow,new T.Mesh(new T.CylinderGeometry(.017,.017,1,16),mat))
  add(arrow,new T.Mesh(new T.ConeGeometry(1,1,24),mat))
 }
 if(i===1){
  map.natural=box(mesh,0,0,.32,1.96,.012,.014,0x55dcca,true)
  const net=map['F • ΣF']=map['F • Fсопр'].clone();mesh.add(net);for(const o of net.children)o.material=paint(0xffcd61,true)
 }
 if(i===3)map.Упор=box(mesh,0,0,0,.115,.32,.78,0x44637b)
 if(i===3){const stop=map['F • Fупор']=map['F • Fтр'].clone();mesh.add(stop);for(const o of stop.children)o.material=paint(0x67ffce,true)}
 const el=document.createElement('button');el.className='tag';el.innerHTML='<span>0'+(i+1)+'</span>'+settings[i][0]+icon('go')
 el.onclick=()=>openLab(i);$('labels').append(el)
 const scale=[.82,.82,1,.91,.85][i];podium(stage,[4.1,4.1,5.8,5.8,5.25][i])
 return {base,stage,mesh,map,scale,el,i,values:settings[i][3].map(p=>p[5]),t:i*.23,auto:true,marks:[],vectors:Object.keys(map).filter(k=>k.startsWith('F •')).map(k=>map[k])}
})
RAW.length=0
let active=-1,playing=true,yaw=0,pitch=0,zoom=1,W,H,worldWidth,focusY,compact,drag=null,over=-1
const lab=()=>rigs[active],sideName=j=>j?'.001':''
const coilMin=.58,coilRest=1.3434375
function stroke(a,b){return coilRest-coilMin+a*g/b}
function bounds(i,v){
 const [a,b,c,d,l,h]=v
 if(i===0){
  const lift=centimeters?max(-1.3,a-2.25):1.65,width=3.15+2*max(0,a*abs(sin(b*rad))-.72)
  return [5.95+lift,max(4.1,width+.65),2.05+lift/2,min(.82,3.98/width,3.8/(4.35+lift)),lift]
 }
 if(i===1){
  const lift=max(0,stroke(a,b)+a*g/b+.525*Math.cbrt(a)-2.15)
  return [5.95+lift,4.2,2.05+lift/2,3.56/(4.35+lift),lift]
 }
 if(i===2){
  const reach=max(1.6,b,d)
  return [4.85,2*reach+3.1,1.37,min(1,2.4/(reach+.3)),0]
 }
 if(i===3){
  const top=1.13+6*sin(a*rad)+min(.94,.65*b)*cos(a*rad)
  return [max(5.5,top*1.42+.5),8.05,max(1.8,top*.49),min(.68,3.25/top),0]
 }
 const width=max(5.32,2.75+2*max(l,h)/(4*.73))
 return [6.45,width+.84,2.15,min(.73,5.1/width),0]
}
function layout(){
 W=$('view').clientWidth;H=$('view').clientHeight;compact=W/H<.93
 renderer.setSize(W,H,false)
 const hall=active<0
 room.visible=hall
 rigs.forEach(({base,stage,mesh,scale,i,el})=>{
 base.visible=hall||i===active;stage.visible=hall
 let [x,z]= (compact?[[-3.05,-6.8],[3.05,-6.8],[-3.05,0],[3.05,0],[0,8.15]]:[[-6,-3.85],[6,-3.85],[-3.55,4.8],[3.55,4.8],[0,-3.85]])[i]
 base.position.set(hall?x:0,0,hall?z:0)
 base.rotation.y=hall?(i===0?.14:i===1?-.14:i===2?.07:i===3?-.07:0):0;mesh.position.y=hall?1.1:0;mesh.scale.setScalar(hall?bounds(i,rigs[i].values)[3]:1)
 el.hidden=!hall;el.classList.remove('hot')
 })
 updateCamera()
}
function updateCamera(){
 let hall=active<0,angle=(hall?(compact?.69:.535):.09)+pitch
 const fit=hall?null:bounds(active,lab().values)
 let hh=hall?(compact?max(20,13*H/W):max(11.65,18.95*H/W)):max(fit[0],fit[1]*H/W)
 hh/=zoom;worldWidth=hh*W/H
 focusY=hall?(compact?2.15:2.65):fit[2]
 camera.left=-worldWidth/2;camera.right=worldWidth/2;camera.top=hh/2;camera.bottom=-hh/2
 camera.position.set(sin(yaw)*cos(angle)*35,focusY+sin(angle)*35,cos(yaw)*cos(angle)*35)
 camera.lookAt(0,focusY,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 if(hall)for(let r of rigs)place(r.el,V(r.base.position.x,.57,r.base.position.z+1.23))
}
function place(el,pos,dx=0,dy=0){
 pos.project(camera);el.style.left=((pos.x+1)*W/2+dx)+'px';el.style.top=((1-pos.y)*H/2+dy)+'px'
}

let tankScale=1,centimeters=false
try{centimeters=localStorage.getItem('physLab.length')==='cm'}catch{}
function sizeUnit(){return centimeters?.1:1}
function vol(v){return num(v,3)+(tankScale<1?' л':' м³')}
function dist(v){return plain(v*(centimeters?100:1))+(centimeters?' см':' м')}
function rate(v,acc=false){return num(v*(centimeters?100:1),acc&&v>0&&v<.01?4:2)+(centimeters?' см/с':' м/с')+(acc?'²':'')}
const liquids={
 800:['Керосин',0xe0514a,0xffab8b],1000:['Вода',0x128feb,0x52ecff],1030:['Морская вода',0x008f9e,0x51ffe0],
 1260:['Глицерин',0xa94fa5,0xffaffa],920:['Подсолнечное масло',0xf3a318,0xffe682]
}
function hydro(v,oil){
 const [a,b,rho,k,L,R,h=0,t=0]=v
 const heads=oil?[oil[0]*h/rho,oil[1]*t/rho]:[0,0],head=heads[0]-heads[1]
 const left=(a*L+b*R-head*R)/(L+R),right=left+head
 return {left,right,head,heads,layers:[h,t],ok:a+h<=4.000001&&b+t<=4.000001&&left>=.399999&&right>=.399999&&left+h<=4.000001&&right+t<=4.000001}
}
function extendFrame(r,lift){
 if(r.lift===lift)return
 r.lift=lift
 for(const [name,o] of Object.entries(r.map)){
  const y=o.userData.originalY??=o.position.y
  if(/^Рама .*?(вертикальная стойка|лицевая синяя направляющая)/.test(name)){
   o.position.y=y+lift/2;o.scale.y=1+lift/(name.includes('стойка')?3.95:3.65)
  }else if(y>3.5&&/^(Рама|Кронштейн|Ось|Муфта|Пружина)/.test(name))o.position.y=y+lift
 }
}
function pendulum(r,L,ang){
 const length=L*sizeUnit(),key=L+':'+length+':'+ang
 if(key===r.pkey)return
 r.pkey=key
 // Linear angular damping. Integrate the nonlinear pendulum from rest.
 const beta=.24,w2=g/length,acc=(q,v)=>-w2*sin(q)-2*beta*v
 const small=2*PI/sqrt(w2-beta*beta)
 r.end=ang===0?0:max(2*small,Math.log(abs(ang)/(.01*rad))/beta)
 const count=max(1,Math.ceil(r.end*256/small)),h=r.end/count
 r.qs=new Float64Array(count+1);r.vs=new Float64Array(count+1)
 let q=ang,v=0
 r.P=ang?0:small
 for(let i=0;i<count;i++){
  r.qs[i]=q;r.vs[i]=v
  const k=acc(q,v),u=v+k*h/2,c=acc(q+h*v/2,u),w=v+c*h/2,d=acc(q+h*u/2,w),z=v+d*h,e=acc(q+h*w,z)
  q+=h*(v+2*u+2*w+z)/6
  const next=v+h*(k+2*c+2*d+e)/6
  if(!r.P&&v*ang>0&&next*ang<=0)r.P=(i+v/(v-next))*h
  v=next
 }
 let width=max(0,L*abs(sin(ang))-.72)
 for(let [name,o] of Object.entries(r.map)){
  if(name.startsWith('Рама |')||name.startsWith('Основание |')){
   let x=o.userData.start??=o.position.x
   if(abs(x)>.01)o.position.x=x+Math.sign(x)*width
   else o.scale.x=1+width/(name.startsWith("Основание")?1.575:1.26)
  }
  if(name.startsWith('След')){
   let n=Number(name.split('.')[1]||0),q=ang*(n-12)/12
   o.position.set(L*sin(q),3.83+bounds(0,r.values)[4]-L*cos(q),-.24)
  }
 }
}
function incline([angle,m,s,mu]){
 const q=angle*rad,S=sin(q),C=cos(q),N=m*g*C
 const stuck=S<=mu*C+1e-10,F=stuck?m*g*S:mu*N,A=stuck?0:g*(S-mu*C)
 return {q,S,C,N,F,A,stuck,time:stuck?0:sqrt(2*s*sizeUnit()/A)}
}
function setText(id,value){const el=$(id);if(el&&el.textContent!==value)el.textContent=value}
function setPanel(value){const el=$('comparison');if(el&&el._prev!==value){el.innerHTML=value;el._prev=value}}
function ghost(r,source){
 const copy=source.clone()
 copy.traverse(o=>{if(o.isMesh){o.material=new T.MeshBasicMaterial({color:0x79ceff,transparent:true,opacity:.43,depthWrite:false});o.renderOrder=3}})
 r.mesh.add(copy);return copy
}
function compareRig(r){
 if(r.i===0){
  if(!r.shadowBob){r.shadowBob=ghost(r,r.map['Груз маятника']);r.shadowThread=ghost(r,r.map['Нить маятника'])}
 }else if(!r.shadowSled){
  r.shadowSled=ghost(r,r.map.Ползун)
  r.shadowRail=box(r.mesh,0,0,-1.55,7.1,.12,.8,0x457b9f)
  r.shadowStop=box(r.mesh,0,0,-1.55,.115,.32,.78,0x5683a8)
 }
}
function hideGhost(r){
 for(const obj of [r.shadowBob,r.shadowThread,r.shadowSled,r.shadowRail,r.shadowStop])if(obj)obj.visible=false
}
function remember(r){
 compareRig(r)
 r.saved={values:r.values.slice(),P:r.P,qs:r.qs,vs:r.vs,end:r.end}
 r.t=0;playing=false
 if(r.i===3){pitch=.43;updateCamera()}
 $('forget').hidden=false;setText('remember','Обновить запуск А')
 updateButtons();simulate(r,0)
}
function forget(r){
 r.saved=null;hideGhost(r)
 if(active===r.i&&$('forget')){$('forget').hidden=true;setText('remember','Запомнить запуск');setPanel('')}
}
function rampCompare(r,t){
 const v=r.saved.values,[a,b,c,d]=v,{q,C,S,stuck,time,A,F}=incline(v)
 const size=Math.cbrt(b),L=3-c*(stuck||!time?1:1-min(1,t/time)**2),y=1.13+3*S
 const bumper=3+.28*size+.0575
 for(const o of [r.shadowSled,r.shadowRail,r.shadowStop]){o.visible=true;o.rotation.z=-q}
 r.shadowRail.position.set(-.06*S,y-.06*C,-1.55)
 r.shadowStop.position.set(bumper*C+.16*S,y-bumper*S+.16*C,-1.55)
 r.shadowSled.position.set(L*C+.16*size*S,y-L*S+.16*size*C,-1.55);r.shadowSled.scale.setScalar(size)
 const row=(k,v)=>{const u=incline(v);return '<div><em>'+k+' · '+plain(v[1])+' кг</em><span>'+(u.stuck?'Покой':num(u.time,3)+' с')+' · '+num(u.F)+' Н · '+num(v[1]*u.A*v[2]*sizeUnit())+' Дж</span></div>'}
 
 setPanel('А — голубой, Б — жёлтый. Время · трение · энергия перед упором'+row('А',v)+row('Б',r.values)+(a===r.values[0]&&c===r.values[2]&&d===r.values[3]?(stuck?'Оба груза удерживает трение.':b===r.values[1]?'Измените массу и нажмите ▶.':'<b>Одинаковое время спуска</b> при разных массах.'):'Условия отличаются. Для проверки влияния массы меняйте только её.') )
}
function pendCompare(r,t,lift){
 const ref=r.saved,[L,ang,mass]=ref.values
 const u=ref.end?min(1,t/ref.end):1,n=u*(ref.qs.length-1),k=Math.floor(n),q=ref.qs[k]+((ref.qs[k+1]??0)-ref.qs[k])*(n-k)
 r.shadowThread.visible=r.shadowBob.visible=true
 r.shadowThread.position.set(-L*sin(q)/2,3.83+lift-L*cos(q)/2,-.08);r.shadowThread.rotation.z=-q;r.shadowThread.scale.y=L
 r.shadowBob.position.set(-L*sin(q),3.83+lift-L*cos(q),-.08);r.shadowBob.scale.setScalar(Math.cbrt(mass)*min(1,L*.94))
 const row=(k,s)=>{let [len,angle]=s.values,small=2*PI*sqrt(len*sizeUnit()/g)
 return '<div><em>'+k+' · '+num(angle,1)+'° · '+dist(len*sizeUnit())+'</em><span>'+(angle?num(s.P,3)+' с · '+num(100*(s.P/small-1))+' %':'покой')+'</span></div>'}
 setPanel('А — голубой, Б — жёлтый. Первый период и разница с 2π√(L/g)'+row('А',ref)+row('Б',r)+(ang===r.values[1]&&L===r.values[0]?'<b>Измените угол и нажмите ▶.</b>':''))
}
function timeStep(sign){
 const r=lab();playing=false;r.t=clamp(r.t+sign*.05,0,cycle(r));updateButtons();simulate(r,0)
}
$('prevStep').onclick=()=>timeStep(-1)
$('nextStep').onclick=()=>timeStep(1)

const priority=[[1,2,0],[1,6,2],[0,1,2],[0,1,9],[2,3,7]]
const forceIds=[{3:'T',4:'mg',5:'Fсопр'},{2:'Fупр',3:'mg',5:'Fсопр',7:'ΣF'},{7:'F1',8:'F2'},{6:'N',7:'Fтр',10:'mg',11:'Fупор'},{8:'F1',9:'F2'}]
function measureUI(r,names){
 const i=r.i,main=priority[i]
 r.pick=-1;r.names=names
 const row=j=>'<button class="row metric" id="metric'+j+'" data-id="'+j+'"><span>'+names[j]+'</span><b id="value'+j+'"></b></button>'+((i===2&&j<2||i===3&&j>=3&&j<6)?'<div class="track"><div id="bar'+(i===2?j:j-3)+'"></div></div>':'')
 $('measures').innerHTML=main.map(row).join('')+'<div class="analysisText" id="analysis" hidden></div><details id="more"><summary>Все показания и силы</summary>'+names.map((_,j)=>main.includes(j)?'':row(j)).join('')+'</details>'
 $('measures').onclick=e=>{
  const btn=e.target.closest('button[data-id]');if(!btn)return
  const j=+btn.dataset.id
  r.pick=r.pick===j?-1:j;playing=false
  if(forceIds[i][r.pick])$('forces').checked=true
  updateButtons();simulate(r,0)
  ;(r.pick>=0?btn:$('metric'+main[2])).after($('analysis'))
  $('analysis').scrollIntoView({block:'nearest'})
 }
}
function controls(r){
 const i=r.i
 $('experiments').innerHTML=(i===3?'<div id="threshold"></div><div class="angleBar" id="angleBar"></div><button id="critical">Установить порог</button>':'')+
 ([0,3].includes(i)?'<button id="remember" class="active">'+(r.saved?'Обновить запуск А':'Запомнить запуск')+'</button><button id="forget" '+(r.saved?'':'hidden')+'>Убрать А</button>':'')+
 (i===2?'<button id="elastic">Упругий шарнир</button><button id="loose">Свободная ось</button><br><button id="sideView">Вид сбоку</button><button id="axisView">Ось крупно</button>':'')+
 (i===4?'<label>Размер установки <select id="tankSize"><option value="1">4 м</option><option value="0.1">40 см</option></select></label>':'')+'<div id="comparison"></div>'
 if($('remember')){
  $('remember').onclick=()=>remember(r)
  $('forget').onclick=()=>{forget(r);resetView();simulate(r,0)}
 }
 if(i===3)$('critical').onclick=()=>{
  r.values[0]=Math.atan(r.values[3])/rad;r.t=0;showValues();simulate(r,0)
 }
 if(i===2){
  const hinge=loose=>{
   r.loose=loose;r.auto=false;r.free=true;r.startTilt=-r.map.Коромысло.rotation.z;r.t=0;playing=true;updateButtons();simulate(r,0)
  }
  $('loose').onclick=()=>hinge(true);$('elastic').onclick=()=>hinge(false)
  $('sideView').onclick=()=>{yaw=0;pitch=-.09;zoom=1;updateCamera()}
  $('axisView').onclick=()=>{yaw=.18;pitch=.03;zoom=1.85;updateCamera()}
 }
 if(i===4){
  $('tankSize').value=String(tankScale)
  $('tankSize').onchange=e=>{tankScale=+e.target.value;r.t=0;playing=true;updateButtons();refreshUnits()}
 }
}
function analyse(r,out){
 const j=playing?-1:r.pick,id=forceIds[r.i][j],box=$('analysis')
 if(playing&&r.pick>=0)r.pick=-1
 if(r.lastPick!==j||!box.dataset.ready){
  for(const btn of $('measures').querySelectorAll('button'))btn.classList.toggle('picked',+btn.dataset.id===j)
  for(const [key,o] of Object.entries(r.map))if(key.startsWith('F • ')){
   const faded=id&&key!=='F • '+id
   o.traverse(child=>{if(child.isMesh){
    if(!child.userData.ownMat){child.material=child.material.clone();child.userData.ownMat=true}
    if(child.material.color){
     const col=child.userData.baseTint??=child.material.color.clone()
     child.material.color.copy(col)
     if(id&&!faded)child.material.color.lerp(new T.Color(0xffef86),.55)
    }
    child.material.transparent=!!faded;child.material.opacity=faded?.14:1;child.material.needsUpdate=true
   }})
  }
  box.dataset.ready=1;r.lastPick=j
 }
 box.hidden=playing
 if(!playing)setText('analysis',j<0?'Выберите показание для разбора. Шаг времени 0,05 с.':r.names[j]+'  ·  '+out[j]+'\n'+(r.calc?.[j]||''))
}

function leverRun(r){
 const [a,b,c,d]=r.values,u=sizeUnit(),start=r.startTilt||0
 const key=[a,b,c,d,u,start,r.loose].join('/')
 if(key===r.run?.key)return r.run
 const I=(a*b*b+c*d*d)*u*u,K=r.loose?0:23*u,torque=g*u*(c*d-a*b),damping=1.3*sqrt(K*I),limit=16*rad
 const angles=[start],h=1/120
 let q=start,v=0
 const acc=(q,v)=>(torque*cos(q)-K*q-damping*v)/I
 for(let n=0;n<120*90;n++){
  const dv=acc(q,v)
  q+=h*(v+dv*h/2);v+=h*acc(q-v*h/2,v+dv*h/2)
  if(abs(q)>=limit){q=clamp(q,-limit,limit);v=0}
  angles.push(q)
  if(abs(v)<1e-5&&(abs(q)>=limit-1e-10&&q*acc(q,v)>=0||abs(acc(q,v))<.00005))break
 }
 return r.run={key,angles,duration:(angles.length-1)/120}
}

function cycle(r){
 let [a,b,c,k]=r.values
 if(r.i===0){pendulum(r,a,-b*rad);return max(r.end,r.saved?.end||0)||1}
 if(r.i===1)return c?max(2,Math.log(abs(c)/.005)/.4):1
 if(r.i===2&&r.free)return leverRun(r).duration
 if(r.i===3)return max(r.values[2]?incline(r.values).time:0,active===3&&r.saved?incline(r.saved.values).time:0)+(active===3||r.free?0:1.3)||1
 return r.i===4?7/k+(r.free||active===4?0:1.4):11
}
const stages=[[.8,1.5,1.2,1],[1.2,1.5,1.2,1],[1.2,1,1.2,1],[1.2,1,1.2,1.5],[1.2,1,.8,1.5],[.8,1.5,1.2,1]]
function simulate(r,dt){
 let {i,map:m}=r,selected=active===i,manual=i===2&&!r.auto&&!r.free,p=cycle(r)
 const unit=i===4?tankScale:sizeUnit(),distance=n=>dist(n*unit)
 const fit=bounds(i,r.values),lift=fit[4]
 if(i<2)extendFrame(r,lift)
 if(selected&&!r.held&&r.fit!==fit.join()){
  r.fit=fit.join();updateCamera()
 }
 const once=r.free||selected&&i!==2
 if(selected&&i<2&&!r.held&&!r.values[i+1]&&!r.saved)r.t=p
 else if(!manual&&!r.held&&dt>0)r.t=once?min(p,r.t+dt):(r.t+dt)%p
 if(selected&&once&&!r.held&&r.t>=p&&playing){playing=false;updateButtons()}
 let t=r.t,example='',[a,b,c,d]=r.values,out=[],status='',labels=0
 const annotate=(text,x,y,color,z=.37)=>{
 if(!selected)return
 let el=$('vectors').children[labels++]
 if(!el){el=document.createElement('span');el.className='vlabel';$('vectors').append(el)}
 el.hidden=false;el.style.opacity=1;el.style.fontSize='';el.textContent=text;el.style.color=color;place(el,V(x,y,z))
 }
 const force=(id,x,y,theta,len,z=.39)=>{
  const o=m['F • '+id]
  o.position.set(x,y,z);o.rotation.z=theta;o.scale.y=max(.00001,len)
  if(id==='Fтр'||id==='Fсопр'||id==='Fупор'||id==='ΣF'){
   const [shaft,tip]=o.children,h=min(.097,len*.48),radius=min(.061,len*.34)
   o.scale.y=1;shaft.position.y=(len-h)/2;shaft.scale.set(min(1,len*9),max(.00001,len-h),min(1,len*9))
   tip.scale.set(radius,h,radius);tip.position.y=len-h/2
  }
  o.visible=selected&&$('forces').checked&&len>(id==='Fтр'?0:.012)
  if(!o.visible)return
  let el=$('vectors').children[labels++]
  if(!el){el=document.createElement('span');el.className='vlabel';$('vectors').append(el)}
  el.hidden=false;const picked=!playing&&forceIds[i][r.pick];el.style.opacity=picked&&picked!==id?.22:1;el.style.fontSize='';el.textContent=id==='T'?'Fнат':id;el.style.color=id==='ΣF'?'#ffcd61':id==='Fтр'||id==='Fсопр'?'#edb6ff':id==='mg'||i===2&&id!=='R'?'#ff8b79':i===4&&id==='F1'?'#ffcf68':'#67ffce'
  place(el,V(x-len*sin(theta),y+len*cos(theta),z),id==='Fсопр'?(i===0?-Math.sign(sin(theta))*38:8):id==='Fупор'||id==='Fтр'?-30:i===4?(id==='F1'?-12:12):id==='F1'?-19:id==='Fупр'?32:21,id==='Fсопр'?(i===0?-14:Math.sign(cos(theta))*-29):i===4?-21:id==='Fтр'?-18:0)
 }
 const mark=(txt,x,y,z=.42)=>{
  if(!selected)return
  annotate(txt,x,y,'#d7eaff')
  let el=$('vectors').children[labels-1];el.style.fontSize=W<550?'10px':'12px';place(el,V(x,y,z))
 }
 if(i===0){
  const count=r.qs.length-1
  let j=min(1,t/(r.end||1))*count,k=min(count-1,Math.floor(j)),q=r.qs[k]+(r.qs[k+1]-r.qs[k])*(j-k)
  let v=r.vs[k]+(r.vs[k+1]-r.vs[k])*(j-k)
  if(selected&&r.saved)pendCompare(r,t,lift);else hideGhost(r)
  const length=a*unit
  let x=-a*sin(q),y=3.83+lift-a*cos(q),v2=(length*v)**2,F=c*(g*cos(q)+v2/length)
  m.Рукоятка.position.set(0,-a*.5,.48)
  m.Рукоятка.scale.setScalar(min(1,a*1.35))
  mark(distance(a),x*.5-.46,3.83+lift-a*cos(q)*.5)
  m['Ось'].rotation.z=-q;m['Груз маятника'].position.y=-a;m['Груз маятника'].scale.setScalar(Math.cbrt(c)*min(1,a*.94))
  m['Нить маятника'].position.y=-a/2;m['Нить маятника'].scale.y=a
  let scale=min(.055,1/(c*g),.8*a/(c*g*(3-2*cos(b*rad))))
  force('mg',x,y,PI,c*g*scale);force('T',x,y,-q,F*scale)
  const dragForce=.48*c*length*abs(v)
  force('Fсопр',x,y,-Math.sign(v)*PI/2-q,dragForce*scale,.52)
  example='T ≈ 2π · √('+plain(length)+' / 9,81) ≈ '+num(2*PI*sqrt(length/g))+' с'
  out=[b?num(r.P)+' с':'—',num(-q/rad,1)+'°',rate(sqrt(v2)),num(F)+' Н',num(c*g)+' Н',num(dragForce,3)+' Н']
  r.calc=[example+' (малый угол). Первый период рассчитан с затуханием.', 'θ₀ = '+plain(b)+'°, t = '+num(t,2)+' с. Угол вычислен по уравнению движения.', 'v = L|ω| = '+plain(length)+' · '+plain(abs(v))+' м/с','Fнат = '+plain(c)+' · (9,81 · cos '+num(q/rad,1)+'° + '+plain(v2)+' / '+plain(length)+') Н','mg = '+plain(c)+' · 9,81 Н','Fсопр = 0,48 · '+plain(c)+' · '+plain(sqrt(v2))+' Н']
 }else if(i===1){
  const size=Math.cbrt(a),rest=2.2815625+lift-.285*(size-1),eq=a*g/b,w=sqrt(b/a),beta=.4,wd=sqrt(w*w-beta*beta)
  const amp=t>=p?0:c/100*Math.exp(-beta*t),x=eq+amp*(cos(wd*t)+beta/wd*sin(wd*t)),y=rest-x,F=x*b
  const vy=amp*w*w/wd*sin(wd*t),speed=abs(vy)
  force('Fсопр',.35*size,y,vy>0?PI:0,.8*a*speed*min(.058,1.05/(a*g+b*abs(c)/100),.67/(a*g)),.56)
  m['Груз | центр массы (COM)'].scale.setScalar(size);m['Груз | центр массы (COM)'].position.y=y;m['Пружина'].scale.y=(3.91+lift-y-.285*size)/1.65
  for(let n in m)if(n.startsWith('Уровень'))m[n].position.y=rest-eq
  m.natural.position.y=rest
  annotate('Без нагрузки',-1.11,rest+.11,'#70f6df')
  annotate('Равновесие',-1.11,rest-eq-.12,'#cee4ff')
  mark('Δy '+dist(x-eq),1.08,y)
  const net=F-a*g-.8*a*vy
  force('ΣF',-.58*size,y,net<0?PI:0,selected&&!playing?min(1.05,abs(net)*.11):0,.6)
  let factor=min(.058,1.05/(a*g+b*abs(c)/100),.67/(a*g))
  force('mg',F<0?-.2:0,y,PI,a*g*factor,.55);force('Fупр',F<0?.2:0,y,F<0?PI:0,abs(F)*factor,.55)
  example='Fупр ≈ '+b+' · '+num(abs(x),4)+' ≈ '+num(abs(F))+' Н'
  out=[num(2*PI/wd)+' с',dist(x),num(abs(F))+' Н',num(a*g)+' Н',rate(speed),num(.8*a*speed,3)+' Н',dist(x-eq),num(net,3)+' Н']
  r.calc=['T = 2π / √('+b+' / '+a+' − 0,4²) с','x = mg/k + Δy = '+plain(eq)+' + ('+plain(x-eq)+') м',example,'mg = '+plain(a)+' · 9,81 Н','v = |'+plain(vy)+'| м/с. Производная координаты груза.','Fсопр = 0,8 · '+plain(a)+' · '+plain(speed)+' Н','Δy = x − mg/k = '+plain(x)+' − '+plain(eq)+' м','ΣF = kx − mg − 0,8mv = '+num(F,3)+' − '+num(a*g,3)+' − ('+num(.8*a*vy,3)+') Н. Положительное направление вверх.']
 }else if(i===2){
  if(r.auto){
   let j=min(4,Math.floor(t/2.2)),u=smooth(clamp((t-j*2.2-.7)/1.4,0,1))
   r.values=stages[j].map((x,k)=>x+u*(stages[j+1][k]-x))
   if(j===4){r.values[0]=1.2/r.values[1];r.values[2]=1.2/r.values[3]}
   ;[a,b,c,d]=r.values
   if(selected)showValues()
  }
  const K=r.loose?0:23*unit,torque=g*unit*(c*d-a*b)
  let target=K?0:abs(torque)<1e-10?(r.startTilt||0):Math.sign(torque)*16*rad
  if(K)for(let n=0;n<9;n++)target=clamp(torque*cos(target)/K,-16*rad,16*rad)
  let q=target
  if(r.free){
   const run=leverRun(r),j=clamp(t*120,0,run.angles.length-1),k=Math.floor(j)
   q=run.angles[k]+((run.angles[k+1]??run.angles[k])-run.angles[k])*(j-k)
  }
  const leftArm=b*cos(q),rightArm=d*cos(q),M=a*g*leftArm*unit,N=c*g*rightArm*unit
  if(selected){
   $('loose').classList.toggle('active',!!r.loose);$('elastic').classList.toggle('active',!r.loose)
   setPanel('d = r cos θ · <b>'+distance(leftArm)+' / '+distance(rightArm)+'</b><br>Момент шарнира '+num(-K*q,3)+' Н·м')
  }
  const reach=max(1.6,b,d),factor=min(.265,.87/(a+c),.32/max(a,c))
  const px=abs(cos(yaw))*W/worldWidth
  const edgeOn=selected&&abs(cos(yaw))<.22
  const joinDistances=selected&&(edgeOn||px*(b+d)/2<(centimeters?70:60))
  const joinMasses=selected&&(edgeOn||px*(b+d+1.32)<86)
  m.centerGuide.visible=m['Отметка0'].visible=!edgeOn
  if(joinDistances)annotate('d₁ = '+distance(leftArm)+'   ·   d₂ = '+distance(rightArm),0,dimensionY+.16,'#72ceff',0)
  if(joinMasses)annotate('m₁ = '+num(a)+' кг   ·   m₂ = '+num(c)+' кг',0,2.38,'#ffcb71',0)
  m['Коромысло'].rotation.z=-q
  m['Коромысло'].scale.x=(reach+.3)/1.9
  m['Основание | монолитный чёрный корпус'].scale.x=max(1,(reach+.52)/2.425)
  for(let j=0;j<2;j++){
   let suffix=sideName(j),x=j?rightArm:-leftArm,mass=j?c:a,y=1.78-x*Math.tan(q)
   m['Подвес'+suffix].position.set(x,y,0);m['Груз'+suffix].scale.setScalar(Math.cbrt(mass))
   const l=m['Плечо'+suffix],mark=m['Проекция'+suffix]
   l.position.set(x/2,dimensionY,dimensionZ);l.scale.x=abs(x)
   mark.position.set(x,(y+dimensionY)/2,dimensionZ);mark.scale.y=dimensionY-y
   m['Отметка'+(j?1:-1)].position.x=x
   l.visible=mark.visible=m['Отметка'+(j?1:-1)].visible=!edgeOn
   if(!joinDistances)annotate(distance(abs(x)),x/2,dimensionY+.16,'#72ceff',dimensionZ)
   if(!joinMasses)annotate(num(mass)+' кг',x+(j?.66:-.66),y-.33,'#ffcb71')
   force('F'+(j+1),x,y-.36,PI,factor*mass)
  }
  const rail=m.Коромысло
  for(const o of rail.children)if(o.userData.mark!=null){o.position.x=o.userData.mark/rail.scale.x;o.visible=abs(o.userData.mark)<reach+.29}
  for(let n=-2;n<=2;n++)if(!edgeOn&&px*cos(q)>(centimeters?58:42)&&abs(n)<reach+.27)mark(distance(abs(n)),n*cos(q),1.78-n*sin(q)+.19,dimensionZ)
  status=abs(q)>=16*rad-1e-6?'Упор 16°':r.free&&abs(q-target)>.002?'Отклонение балки':abs(M-N)<.005?'Равновесие':M>N?'Перевес слева':'Перевес справа'
  example='M₁ ≈ '+num(a)+' · 9,81 · '+plain(leftArm*unit)+' ≈ '+num(M)+' Н·м\nM₂ ≈ '+num(c)+' · 9,81 · '+plain(rightArm*unit)+' ≈ '+num(N)+' Н·м'
  out=[num(M)+' Н·м',num(N)+' Н·м',num(q/rad,1)+'°',num(g*(a+c))+' Н',distance(leftArm),distance(rightArm),num(-K*q,3)+' Н·м',num(a*g)+' Н',num(c*g)+' Н']
  r.calc=[...example.split('\n'),'θ = '+num(q/rad,2)+'°. Положительный угол по часовой стрелке.','('+plain(a)+' + '+plain(c)+') · 9,81 Н',...[b,d].map(u=>'d = '+plain(u*unit)+' · cos '+num(q/rad,2)+'° м'),'Mш = −'+plain(K)+' · ('+plain(q)+') Н·м',...[a,c].map(u=>'mg = '+plain(u)+' · 9,81 Н')]
 }else if(i===3){
  const {q,S,C,N,F,A,stuck,time}=incline(r.values),height=1.13+3*S
  if((stuck||!c)&&!r.saved){t=r.t=0;if(selected&&playing&&!r.held){playing=false;updateButtons()}}
  if(selected){
   const critical=Math.atan(d)/rad
   setText('threshold','0°   ·   Порог '+num(critical,2)+'°   ·   α = '+num(a,2)+'°   ·   51°')
   $('angleBar').style.setProperty('--crit',critical/51*100+'%')
   $('angleBar').style.setProperty('--now',a/51*100+'%')
   if(r.saved)rampCompare(r,t)
  }else hideGhost(r)
  if(selected)$('playbar').hidden=false
  const finished=!c||!stuck&&t>=time,returning=!selected&&!r.free&&t>time+.3,u=stuck||!time?0:returning?1-smooth(clamp((t-time-.3)/1,0,1)):min(1,(t/time)**2)
  let size=Math.cbrt(b),L=3-c*(1-u),x=L*C+.16*size*S,y=height-L*S+.16*size*C
  const bumper=3+.28*size+.0575
  m.Упор.position.set(bumper*C+.16*S,height-bumper*S+.16*C,0)
  m.Упор.rotation.z=-q
  m['Ползун'].scale.setScalar(size)
  const rail=m['Направляющая'];rail.rotation.z=-q;rail.position.y=height;rail.scale.x=7.1/4.62
  for(const o of rail.children)if(o.userData.mark!=null)o.position.x=o.userData.mark/rail.scale.x
  for(let n=0;n<=6;n++)if(W>570||n%2===0)mark(distance(n),(n-3)*C-.32*S,height-(n-3)*S-.32*C,.45)
  const baseWidth=max(5.38,7.1*C+.55);m['Подиум'].scale.x=m['Синяя вставка'].scale.x=baseWidth/5.38
  for(let j=0;j<4;j++){
   let suffix=j?'.00'+j:'',support=m['Опора'+suffix],trim=m['Вставка'+suffix],sx=[-2.87,-1,1,2.87][j]*C
   support.position.x=trim.position.x=m['Лапа'+suffix].position.x=sx
   let orig=.89+1.875*sin(22*rad)-[-1.88,-.75,.65,1.88][j]*Math.tan(22*rad)-.46
   let h=height-sx*S/C-.46
   support.position.y=trim.position.y=.32+h/2;support.scale.y=trim.scale.y=h/orig
  }
  m['Ползун'].position.set(x,y,0);m['Ползун'].rotation.z=-q
  if(!returning){
   let scale=min(.72*b,.96)
   force('mg',x,y,PI,scale,.55);force('N',x,y,-q,C*scale,.55)
   force('Fтр',L*C,height-L*S,PI/2-q,(finished?0:F)/(b*g)*scale,.56)
   status=finished?'Финиш · упор':stuck?'Трение покоя':d===0?'Без трения':'Трение скольжения'
  }else{m['F • mg'].visible=m['F • N'].visible=m['F • Fтр'].visible=false;status='Возврат к началу'}
  if(finished&&!returning)force('Fупор',x,y,PI/2-q,S*min(.72*b,.96),.58)
  else m['F • Fупор'].visible=false
  if(selected){
   const eq=$('formula').querySelector('.eq'),formula=finished?'F<sub>упор</sub> = mg · sin α':stuck?'F<sub>тр</sub> = mg · sin α ≤ μN':'F<sub>тр</sub> = μ · N'
   if(eq.innerHTML!==formula)eq.innerHTML=formula
  }
  example=returning?'Подготовка следующего спуска':finished?'Fупор ≈ '+num(b*g*S)+' Н,  Fтр = 0 Н':stuck?'Fтр ≈ '+num(F)+' Н ≤ '+num(d*N)+' Н,  a = 0':'Fтр ≈ '+num(d)+' · '+num(N)+' ≈ '+num(F)+' Н'
  out=returning?Array(9).fill('—'):[rate(finished?0:A,true),rate(finished?0:min(t,time)*A),distance(c*(1-u)*S),num(b*g*c*S*(1-u)*unit)+' Дж',num(finished?0:b*A*c*u*unit)+' Дж',num(F*c*u*unit)+' Дж',num(N)+' Н',num(finished?0:F)+' Н',num(finished?b*A*c*unit:0)+' Дж',distance(c*u),num(b*g)+' Н',num(finished?b*g*S:0)+' Н']
  if(selected){
   const s=c*u*unit,v=finished?0:min(time,t)*A,h=c*(1-u)*S*unit
   r.calc=[finished?'Груз удерживает упор.':stuck?'Трение покоя компенсирует mg sin α.':'a = 9,81 · (sin '+plain(a)+'° − '+plain(d)+' · cos '+plain(a)+'°)',
   finished?'После остановки v = 0.':'v = a · t = '+num(A,3)+' · '+num(t,3)+' м/с',
   'h = ('+plain(c*unit)+' − '+plain(s)+') · sin '+plain(a)+'°','Eп = '+plain(b)+' · 9,81 · '+plain(h)+' Дж',
   'Eк = '+plain(b)+' · '+plain(v)+'² / 2 Дж','Q = '+plain(F)+' · '+plain(s)+' Дж',
   'N = '+plain(b)+' · 9,81 · cos '+plain(a)+'°',example,finished?'ΔE = '+plain(b)+' · '+plain(A)+' · '+plain(c*unit)+' Дж':'До упора нет потерь от остановки.',
   finished?'Пройден весь путь '+dist(s):'s = '+plain(A)+' · '+num(t,3)+'² / 2 м','mg = '+plain(b)+' · 9,81 Н',finished?'F = '+plain(b)+' · 9,81 · sin '+plain(a)+'°':'Груз не касается упора.']
  }
 }else{
  const [,,,,capL,capR]=r.values,sum=capL+capR,{left,right,head,heads,layers}=hydro(r.values,r.oil)
  const base=liquids[c]||['Раствор',0x2d98c4,0x9feaff]
  for(let key of ['Столб воды','Столб воды.001','Проток'])m[key].material=paint(base[1])
  for(let key of ['Зеркало воды','Зеркало воды.001'])m[key].material=paint(base[2],true)
  const end=7/d,returning=!r.free&&!selected&&t>end
  const diff=(a-b+head)*(returning?smooth(clamp((t-end-.3)/1.1,0,1)):(Math.exp(-t*d)-Math.exp(-7))/(1-Math.exp(-7)))
  const levels=r.levels=[left+diff*capR/sum,right-diff*capL/sum],pressures=levels.map((h,j)=>c*g*unit*(h-.17+heads[j]))
  const areaSensor=.01*unit**2,deltaP=pressures[0]-pressures[1]
  m.flow.visible=selected&&abs(deltaP)>.05&&!returning
  m.flow.rotation.z=deltaP>0?0:PI
  if(r.sizes!==capL+':'+capR){
   r.sizes=capL+':'+capR
   for(const [name,o] of Object.entries(m)){
    if(name.startsWith('Кромка'))o.position.y=4.52
    if(name.startsWith('Задняя стенка')){o.position.y=2.46;o.scale.y=4.04/3.04}
    if(name.startsWith('Стенка в разрезе')){
     const inner=abs(o.position.x)<1.6
     o.position.y=inner?2.65:2.48;o.scale.y=1+1/(inner?2.72:3.06)
    }
    const x=o.userData.origX
    if(x===undefined)continue
    const width=(x<0?capL:capR)/(4*.73),shift=width-.92
    if(/^(Дно|Задняя стенка|Столб воды|Зеркало воды)/.test(name)){
     o.position.x=x+Math.sign(x)*shift/2
     o.scale.x=1+shift/(/^(Дно|Задняя стенка)/.test(name)?1.03:.92)
    }else if(abs(x)>1.7)o.position.x=x+Math.sign(x)*shift
   }
   for(const o of [m['Подиум'],m['Синяя вставка']])o.scale.x=max(1,(2.75+2*max(capL,capR)/(4*.73))/5.32)
  }
  for(let j=0;j<2;j++){
   let h=levels[j],suffix=sideName(j),water=m['Столб воды'+suffix]
   water.position.y=.45+h/2;water.scale.y=h;m['Зеркало воды'+suffix].position.y=.45+h
   force('F'+(j+1),j?1.1:-1.1,.62,j?PI/2:-PI/2,pressures[j]*.99/max(...pressures),.51)
  }
  if(selected){
   const delta=pressures[0]-pressures[1]
   status=abs(delta)<=.05?'Давления равны':delta>0?'Слева давление выше':'Справа давление выше'
   const side=delta>0?0:1
   for(let j=0;j<2;j++){
    const x=m['Столб воды'+sideName(j)].position.x
    annotate(num(pressures[j]/1000,3)+' кПа',j?1.38:-1.38,.29,'#ffe096',.55)
    const thickness=1+1.25*max(0,(pressures[j]-pressures[1-j])/max(...pressures))
    m['F • F'+(j+1)].scale.x=thickness
    for(let n=0;n<=4;n++)mark(distance(n),2*x+(j?-1:1)*1.19+(j?.19:-.19),.45+n)
    if($('forces').checked)annotate(num(pressures[j]*areaSensor,unit<1?3:1)+' Н',j?.76:-.76,1.14,abs(delta)<=.05||side===j?'#75ffe0':'#dedff2')
   }
  }
  for(let j=0;j<2;j++){
   const suffix=sideName(j),water=m['Столб воды'+suffix],top=m['Верхний слой'+suffix],surface=m['Поверхность масла'+suffix],layer=layers[j]
   top.visible=surface.visible=!!layer
   if(!layer)continue
   const fluid=liquids[r.oil[j]]
   top.position.set(water.position.x,.45+levels[j]+layer/2,0)
   top.scale.set(water.scale.x,layer,1)
   top.material=paint(fluid[1])
   surface.position.set(water.position.x,.45+levels[j]+layer,0)
   surface.scale.x=water.scale.x;surface.material=paint(fluid[2],true)
   if(selected){
    annotate(r.oil[j]===920?'Масло':fluid[0],water.position.x,.45+levels[j]+layer/2,'#fff0c8')
    annotate(base[0],water.position.x,.45+levels[j]/2,'#e1faff')
   }
  }
  for(let n in m)if(n.startsWith('Уровень'))m[n].position.y=.45+right+layers[1]
  if(returning){status='Возврат к началу';m['F • F1'].visible=m['F • F2'].visible=false;labels=0}
  example='p₁ ≈ '+c+' · 9,81 · '+num((levels[0]-.17)*unit,4)+' ≈ '+num(pressures[0],0)+' Па'
  out=[...levels.map(distance),...pressures.map(P=>num(P/1000)+' кПа'),distance(right),vol(levels[0]*capL/4),vol(levels[1]*capR/4)]
  out.push(num(deltaP,2)+' Па',...pressures.map(P=>num(P*areaSensor,3)+' Н'))
  if(r.oil){
   example='p₁ ≈ '+num(pressures[0]/1000)+' кПа   ·   p₂ ≈ '+num(pressures[1]/1000)+' кПа'
   out[4]=distance(abs(layers[0]-layers[1]-head))
   for(let j=0;j<2;j++){
    const total=levels[j]+layers[j],area=(j?capR:capL)/4
    out[j]=distance(total);out[5+j]=vol(total*area);out.push(vol(layers[j]*area))
   }
  }
  const depths=levels.map((h,j)=>(h-.17+heads[j])*unit)
  r.calc=[0,1].map(j=>'h = '+dist(levels[j]*unit)+' + '+dist(layers[j]*unit))
  r.calc.push(...depths.map((h,j)=>'p = '+c+' · 9,81 · '+num(h,5)+' Па'+(r.oil?' (эквивалентная глубина)':'')),r.oil?'Δh = |h₁ − h₂ − Δpверх / (ρg)| = '+out[4]:'h = ('+plain(a*unit)+' · '+capL+' + '+plain(b*unit)+' · '+capR+') / '+sum+' м',
  ...[0,1].map(j=>'V = '+plain(levels[j]+layers[j])+' / 4 · '+(j?capR:capL)+' '+(unit<1?'л':'м³')),
  'Δp = '+num(pressures[0])+' − '+num(pressures[1])+' Па',...pressures.map(P=>'F = '+num(P)+' · '+num(areaSensor,4)+' Н'),...[0,1].map(j=>'V = '+plain(layers[j])+' / 4 · '+(j?capR:capL)+' '+(unit<1?'л':'м³')))
 }
 if(!selected)return
 if(i<2)status=t>=p||!(i?c:b)?'Равновесие':'Затухание'
 if($('example').textContent!==example)$('example').textContent=example
 if(i===2||i===3){
  let j=i===2?0:3
  const v=out.slice(j,i===2?2:6).map(s=>parseFloat(s.replace(',','.'))||0),base=i===2?max(...v):v[0]+v[1]+v[2]+(parseFloat(out[8].replace(',','.'))||0)
  v.forEach((v,n)=>$('bar'+n).style.width=(base>0?v/base*100:0)+'%')
 }
 for(let k=labels;k<$('vectors').children.length;k++)$('vectors').children[k].hidden=true
 out.forEach((v,j)=>{if($('value'+j).textContent!==v)$('value'+j).textContent=v})
 analyse(r,out)
 $('status').textContent=r.held?'Удержание':r.free&&t>=p&&i<2?'Равновесие':status;$('clock').textContent=num(t,2)+' с';$('progress').value=t/p*1000
}

const equations=[
 ['<math><mi>T</mi><mo>≈</mo><mn>2</mn><mi>π</mi><msqrt><mfrac><mi>L</mi><mi>g</mi></mfrac></msqrt></math>',
 'T — время одного полного колебания в секундах. L — расстояние от оси до центра груза в метрах. π ≈ 3,14. Формула точнее при малых углах. Расчёт учитывает sin θ и сопротивление, пропорциональное угловой скорости. Коэффициент затухания β = 0,24 с⁻¹. Для малых углов амплитуда убывает примерно как e⁻ᵝᵗ. Сила тяжести Fтяж = m · g, где m — масса в кг.'],
 ['F<sub>упр</sub> = k · |x|',
 'Fупр — модуль силы упругости в ньютонах. k — жёсткость пружины в Н/м. |x| — изменение длины пружины в метрах без учёта знака. Для подстановки делим сантиметры на 100. В равновесии k · x = m · g. Период с затуханием T = 2π / √(k / m − β²), где m — масса в кг.'],
 ['M = F · d = m · g · d',
 'M — момент силы в Н·м. F — сила тяжести в ньютонах, m — масса в кг. Плечо d — расстояние от оси до линии действия силы по перпендикуляру, в метрах. Индекс 1 обозначает левый груз, 2 — правый. На свободной оси равные моменты сохраняют текущий наклон неподвижной балки. Для шарнира Mш = −κθ.'],
 ['F<sub>тр</sub> = μ · N',
 'μ — коэффициент трения без единиц измерения. N = mg · cos α — сила реакции опоры в ньютонах. m — масса в кг, α — угол горки. При скольжении a = g · (sin α − μ · cos α). Если mg · sin α ≤ μN, трение покоя удерживает ползун на старте. При спуске начальная энергия mgh переходит в энергию движения mv² / 2 и теплоту Q = Fтр · s, где s — пройденный путь в метрах.'],
 ['p = ρ · g · h',
 'p — давление жидкости в паскалях без учёта атмосферы. ρ — плотность в кг/м³. h — глубина точки измерения в метрах. Для левого сосуда h = высота воды слева − 0,17 м. 1 кПа = 1000 Па. Сила давления F = p · S. Для стрелок S = 0,01 м². Площади сосудов S₁ и S₂ равны их вместимостям, делённым на высоту. Общий уровень h = (S₁h₁ + S₂h₂) / (S₁ + S₂), где h₁ и h₂ — начальные высоты воды.']
]
function liquidUI(r){
 const dual=!!r.oil,area=$('liquid')
 function choice(id,label,value,filter){
  return '<label>'+label+'<select id="'+id+'">'+Object.entries(liquids).filter(([k])=>filter(+k)).map(([k,v])=>'<option value="'+k+'" '+(+k===value?'selected':'')+'>'+v[0]+' · '+k+' кг/м³</option>').join('')+'</select></label>'
 }
 area.innerHTML='<div class="row"><button id="one">Один слой</button><button id="two">Два слоя</button></div>'+choice('baseFluid',dual?'Общая нижняя жидкость':'Жидкость',r.values[2],k=>!dual||k>920)
 $(dual?'two':'one').className='active'
 const warn=document.createElement('div')
 warn.className='oil'
 function refresh(){
  r.free=false;r.t=0;playing=true;updateButtons();simulate(r,0);warn.textContent=''
 }
 $('baseFluid').onchange=e=>{
  const v=r.values.slice();v[2]=+e.target.value
  if(dual&&!hydro(v,r.oil).ok){e.target.value=r.values[2];warn.textContent='Измените высоты слоёв, чтобы жидкость не перелилась.';return}
  r.values[2]=v[2];showValues();refresh()
 }
 $('one').onclick=()=>{r.oil=null;r.values.length=6;openLab(4)}
 $('two').onclick=()=>{
  if(dual)return
  r.oil=[920,800]
  if(r.values[2]<=920){r.oil[0]=r.values[2];r.values[2]=1000}
  r.values[6]=1.25;r.values[7]=.65
  if(!hydro(r.values,r.oil).ok)r.values[0]=r.values[1]=1.65
  openLab(4)
 }
 $('param2').parentElement.hidden=true
 $('dragTip').innerHTML=icon('mouse')+'Перетащите жидкость вверх или вниз'
 $('note').textContent='Стрелки показывают силы давления на одинаковые площадки по 100 см². Деление — 0,1 м. Цвета условные. Выравнивание приближённо экспоненциальное, без волн и инерции потока.'
 if(dual){
  for(let j=0;j<2;j++){
   const id='upper'+j
   area.insertAdjacentHTML('beforeend',choice(id,j?'Сверху справа':'Сверху слева',r.oil[j],k=>k<=920))
   const field=$('param'+(6+j)).parentElement
   area.append(field)
   $(id).onchange=e=>{
    const next=r.oil.slice();next[j]=+e.target.value
    if(!hydro(r.values,next).ok){e.target.value=r.oil[j];warn.textContent='Измените высоты слоёв, чтобы жидкость не перелилась.';return}
    r.oil=next;refresh()
   }
  }
  $('formula').querySelector('.eq').innerHTML='p = ρ₁gh₁ + ρ₂gh₂'
  $('formula').querySelector('details p').textContent='В каждом сосуде складываются давления двух слоёв. Нижняя жидкость общая и перетекает через канал. Верхние слои не смешиваются с нижним и сохраняют свой объём. В равновесии давления на одной высоте равны. Пунктир показывает конечный уровень справа.'
  $('dragTip').innerHTML=icon('mouse')+'Потяните один из слоёв'
 }
 area.append(warn)
}
const tips=['Шар — угол · Бирюзовая точка — длина','Потяните груз вверх или вниз','Грузы — плечи · Балка — наклон','Ползун — путь · Доска — угол','Потяните воду вверх или вниз']
const plain=v=>String(+v.toFixed(3)).replace('.',',')
function factor(unit){return unit==='м'?(active===4?tankScale*(centimeters?100:1):centimeters?10:1):unit==='см'?(centimeters?1:.01):1}
const display=(v,u)=>String(+(v*factor(u)).toFixed(6)).replace('.',',')
function limits(j,lo,hi){
 return active===0&&j===0&&centimeters?[.5,5]:[lo,hi]
}
function refreshUnits(){
 $('globalM').setAttribute('aria-pressed',String(!centimeters))
 $('globalCm').setAttribute('aria-pressed',String(centimeters))
 if(active<0)return
 $('meters').setAttribute('aria-pressed',String(!centimeters));$('cm').setAttribute('aria-pressed',String(centimeters))
 const r=lab()
 r.fields.forEach(([name,unit,lo,hi],i)=>{
  let el=$('param'+i)
  if(unit==='м³'){el.nextElementSibling.textContent=tankScale<1?'л':'м³';el.title='От 1 до 6 '+el.nextElementSibling.textContent;return}
  ;[lo,hi]=limits(i,lo,hi)
  if(unit!=='м'&&unit!=='см')return
  if(r.i===1&&i===2){hi=stroke(...r.values)*100;lo=-hi}
  const u=centimeters?'см':'м'
  el.nextElementSibling.textContent=u
  el.title='От '+display(lo,unit)+' до '+display(hi,unit)+' '+u
 })
 $('unitHelp').hidden=!centimeters
 $('unitHelp').textContent=['Малый маятник · 5–50 см. В формуле длина в метрах.','1 см = 0,01 м. Жёсткость указана в Н/м.','Расстояния по балке от 8 до 24 см. Деление — 1 см.','Путь от 0 до 60 см. Деление — 1 см.','Высота 40 см. Вместимость указана в литрах.'][active]
 $('formula').querySelector('details p').textContent=r.explanation.replace('0,17 м',centimeters?'1,7 см':'0,17 м')
 $('note').textContent=r.unitNote.replaceAll('0,1 м',''+dist(.1*sizeUnit())).replaceAll('4 м.',dist(4*sizeUnit())+'.')
 if(active===4){
  $('formula').querySelector('details p').textContent=r.explanation.replace('0,17 м',dist(.17*tankScale)).replace('0,01 м²',tankScale<1?'0,0001 м²':'0,01 м²')
  $('note').textContent='Жёлтые датчики на высоте '+dist(.17*tankScale)+'. Площадь каждого '+(tankScale<1?'1':'100')+' см². Бирюзовая стрелка показывает направление потока. Темп модели задаётся отдельно от геометрии канала.'
  $('unitHelp').hidden=false;$('unitHelp').textContent='Высота '+dist(4*tankScale)+'. Кнопки м и см меняют только единицы.'
 }
 if(centimeters&&active===2)$('note').textContent=$('note').textContent.replace('23 Н·м','2,3 Н·м')
 showValues();simulate(r,0)
}
function setUnits(cm){
 if(cm!==centimeters){
  forget(rigs[0]);forget(rigs[3])
  const pend=rigs[0]
  pend[centimeters?'smallLength':'largeLength']=pend.values[0]
  pend.values[0]=pend[cm?'smallLength':'largeLength']??2
  for(const r of rigs)if(r.i!==1&&r.i!==4)r.t=0
 }
 centimeters=cm
 try{localStorage.setItem('physLab.length',cm?'cm':'m')}catch{}
 refreshUnits()
}
$('globalM').onclick=$('meters').onclick=()=>setUnits(false)
$('globalCm').onclick=$('cm').onclick=()=>setUnits(true)
function showValues(){
 lab().values.forEach((v,j)=>{
  let input=$('param'+j)
  if(document.activeElement!==input){input.value=display(v,lab().fields[j][1]);input.removeAttribute('aria-invalid')}
 })
}
function numeric(params,r){
 $('params').innerHTML=params.map(([name,unit,lo,hi],j)=>'<label class="param"><span>'+name+'</span><input id="param'+j+'" aria-label="'+name+'" type="text" inputmode="decimal" autocomplete="off" title="От '+plain(lo)+' до '+plain(hi)+'" aria-describedby="rangeNote"><small>'+unit+'</small></label>').join('')+'<div id="rangeNote"></div>'
 const note=$('rangeNote'),normal='Введите число и нажмите Enter'
 note.textContent=normal
 params.forEach(([name,unit,lo,hi,step],j)=>{
  let el=$('param'+j)
  let initialValue=r.values[j]
  const oldLo=lo,oldHi=hi,hint=()=>el.title
  function apply(){
   ;[lo,hi]=limits(j,oldLo,oldHi)
   let s=el.value.trim().replace(',','.'),v=Number(s)/factor(unit)
   if(r.i===1&&j===2){hi=stroke(...r.values)*100;lo=-hi;el.title='От '+display(lo,unit)+' до '+display(hi,unit)+' '+el.nextElementSibling.textContent}
   if(Math.abs(v-hi)<1e-6)v=hi;if(Math.abs(v-lo)<1e-6)v=lo
   const ok=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&v>=lo&&v<=hi
   el.setAttribute('aria-invalid',!ok);note.classList.toggle('warn',!ok)
   note.textContent=ok?hint():'Введите число. '+hint()
   if(!ok)return false
   if(r.i===4&&r.oil){
    const test=r.values.slice();test[j]=v
    if(!hydro(test,r.oil).ok){note.textContent='Слой выходит за пределы сосуда. Измените уровни.';note.classList.add('warn');el.setAttribute('aria-invalid',true);return false}
   }
   if(display(r.values[j],unit)!==display(v,unit)){
    const f=r.t/cycle(r),keep=!r.free&&(!playing||r.i===0&&j===2||r.i===3&&j===1)
    if((r.free||r.i!==2)&&r.t>=cycle(r)||r.i===3&&!r.saved&&(incline(r.values).stuck||!r.values[2]))playing=true
    r.free=r.i===2;r.values[j]=v;if(r.i===2){r.auto=false;r.t=0;playing=true;updateButtons()}if(r.saved){r.t=0;playing=false;updateButtons()}if(r.i===1&&j<2){const lim=stroke(...r.values)*100;r.values[2]=clamp(r.values[2],-lim,lim);showValues()}r.t=keep&&!r.saved&&r.i>2?f*cycle(r):0
    updateButtons();simulate(r,0)
   }
   return true
  }
  el.onfocus=()=>{
   if(r.i===2){r.startTilt=-r.map.Коромысло.rotation.z;r.auto=false;r.free=true;r.t=0;playing=false;updateButtons()}
   initialValue=r.values[j];el.select();note.textContent=hint();note.classList.remove('warn')
  }
  el.oninput=apply
  el.onblur=()=>{
   if(active!==r.i)return
   const ok=apply()
   if(!ok){r.values[j]=initialValue;r.t=0;simulate(r,0)}
   el.value=display(r.values[j],unit);el.removeAttribute('aria-invalid')
   note.textContent=ok?normal:'Сохранено прежнее значение. '+hint()
  }
  el.onkeydown=e=>{
   if(e.key==='Enter'){e.preventDefault();if(apply())el.blur();else el.select()}
   if(e.key==='Escape'){e.stopPropagation();el.value=display(initialValue,unit);el.blur()}
   if(e.key==='ArrowUp'||e.key==='ArrowDown'){
    e.preventDefault();;[lo,hi]=limits(j,oldLo,oldHi);const inc=centimeters&&unit==='м'?.01:step;el.value=display(clamp(r.values[j]+(e.key==='ArrowUp'?inc:-inc),lo,hi),unit);apply()
   }
  }
 })
 showValues()
}
function updateButtons(){
 const r=lab(),manual=active===2&&!r.auto&&!r.free
 $('playbar').hidden=active<0||manual
 $('play').title=playing?'Пауза':'Продолжить';$('play').innerHTML=icon(playing?'pause':'play')
 if(active===2){$('auto').classList.toggle('active',r.auto);$('manual').classList.toggle('active',!r.auto)}
}
function openLab(i){
 if(active>=0){hideGhost(lab());lab().held=false;lab().free=false;lab().t=0}
 drag=null;active=i;over=-1;yaw=pitch=0;zoom=1;playing=true
 const hall=i<0
 document.body.classList.toggle('focus',!hall)
 for(let name of ['intro','labels','hint'])$(name).hidden=!hall
 for(let name of ['sidebar','vectors','home','dragTip'])$(name).hidden=hall
 $('status').textContent='';$('vectors').replaceChildren()
 $('crumb').textContent=hall?'Виртуальная лаборатория':settings[i][0]
 if(!hall){
  let [,title,formula,params,metrics,note]=settings[i]
  if(i===4&&lab().oil){params=params.map(v=>v.slice());params[0][0]='Нижний слой слева';params[1][0]='Нижний слой справа';params.push(['Толщина слева','м',.1,2.5,.1,1.25],['Толщина справа','м',.1,2.5,.1,.65]);metrics=metrics.slice();metrics[4]='Разница в равновесии';metrics.push('Верхний слой слева','Верхний слой справа')}
  $('sidebar').scrollTop=0;$('name').textContent=title;$('formula').innerHTML='<div class="law">'+formula+'</div><div class="eq">'+equations[i][0]+'</div><div id="example"></div><details><summary>Обозначения и единицы</summary><p>'+equations[i][1]+'</p><p>g = 9,81 м/с² — ускорение свободного падения. Значения на экране округлены.</p></details>';$('counter').textContent='ОПЫТ  0'+(i+1)+' / 05';$('note').textContent=note
  $('dragTip').innerHTML=icon('mouse')+tips[i];$('dragTip').classList.remove('held')
  measureUI(lab(),metrics);controls(lab())
  $('preset').innerHTML=i===2?'<button id="manual">Вручную</button><button id="auto">Демонстрация</button><button id="balance">Баланс</button>':''
  const r=lab();r.t=0;r.fields=params;if(i===3&&r.saved)pitch=.43
  $('formula').insertAdjacentHTML('beforeend','<div id="unitHelp">В формулах 100 см = 1 м. Расчёты выполняются в СИ.</div>')
  if(i===2){
   $('manual').onclick=()=>{r.auto=false;r.free=false;updateButtons()}
   $('auto').onclick=()=>{r.loose=false;r.auto=true;r.free=false;r.t=0;playing=true;updateButtons()}
   $('balance').onclick=()=>{r.auto=false;r.free=false;r.startTilt=0;r.values=stages[0].slice();showValues();updateButtons()}
  }
  $('liquid').replaceChildren();numeric(params,r)
  $('liquid').hidden=i!==4;if(i===4)liquidUI(r);else $('liquid').replaceChildren()
  r.unitNote=$('note').textContent;r.explanation=$('formula').querySelector('details p').textContent;refreshUnits()
 }
 updateButtons();layout();if(!hall)simulate(lab(),0)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('canvas').animate([{opacity:.5,transform:'scale('+(hall?1.12:.84)+')'},{opacity:1,transform:'scale(1)'}],{duration:390,easing:'ease-out'})
}
$('logo').onclick=$('home').onclick=()=>openLab(-1)
$('next').onclick=()=>openLab((active+1)%5);$('prev').onclick=()=>openLab((active+4)%5)
$('play').onclick=()=>{if((active!==2||lab().free)&&lab().t>=cycle(lab()))lab().t=0;playing=!playing;updateButtons()}
$('reset').onclick=()=>{let r=lab();forget(r);if(active===4){tankScale=1;r.oil=0;r.values=settings[4][3].map(p=>p[5]);r.free=false;openLab(4);return}r.values=settings[active][3].map(p=>p[5]);r.loose=false;r.startTilt=0;r.auto=true;r.free=false;r.held=false;playing=true;r.t=0;$('rangeNote').textContent='Введите число и нажмите Enter';$('rangeNote').classList.remove('warn');showValues();updateButtons();resetView()}
$('restart').onclick=()=>{lab().t=0;playing=true;updateButtons()}
$('progress').oninput=e=>{playing=false;lab().t=cycle(lab())*min(.999999,+e.target.value/1000);updateButtons()}
$('help').onclick=()=>$('guide').showModal()
$('ok').onclick=$('close').onclick=()=>$('guide').close()
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{$('full').title=document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'}
window.addEventListener('keydown',e=>{
 if($('guide').open||e.target.matches('#params input'))return
 if(e.key==='Escape'){openLab(-1);return}
 if(e.target.matches('select'))return
 if(!e.target.matches('input')&&e.key>='1'&&e.key<='5'&&e.key.length===1)openLab(+e.key-1)
 if(active>=0&&!$('playbar').hidden&&!e.target.matches('input,button')&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();timeStep(e.code==='ArrowRight'?1:-1);return}
 if(e.code==='Space'&&!e.target.matches('button')&&active>=0&&!$('playbar').hidden){e.preventDefault();$('play').click()}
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
const targets=[['Груз маятника','Рукоятка'],['Груз | центр массы (COM)'],['Груз','Груз.001','Коромысло'],['Ползун','Направляющая'],['Столб воды','Столб воды.001','Зеркало воды','Зеркало воды.001','Верхний слой','Верхний слой.001','Поверхность масла','Поверхность масла.001']]
function hitObject(e){
 if(active<0)return null
 const b=canvas.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-b.left)/W-1,y:1-2*(e.clientY-b.top)/H},camera)
 const r=lab(),objects=targets[active].map(name=>r.map[name])
 const hit=ray.intersectObjects(objects,true).find(h=>h.object.visible)
 if(!hit)return null
 let obj=hit.object
 while(obj&&!objects.includes(obj))obj=obj.parent
 if(!obj)return null
 const index=objects.indexOf(obj)
 return {initialLift:r.lift,cameraY:camera.position.y,index,obj,hit:hit.point.clone(),center:obj.getWorldPosition(V()),phase:r.t/cycle(r),tilt:r.i===0?r.map.Ось.rotation.z:0,initial:r.values.slice(),levels:r.levels?.slice(),q:active===2?-r.map['Коромысло'].rotation.z:0}
}
function moveObject(e){
 const r=lab(),{index,initial,levels,q,center,hit}=drag.part
 const dx=(e.clientX-drag.x)*worldWidth/W,dy=-(e.clientY-drag.y)*worldWidth/W
 const right=V(1,0,0).applyQuaternion(camera.quaternion),up=V(0,1,0).applyQuaternion(camera.quaternion)
 const delta=right.clone().multiplyScalar(dx).addScaledVector(up,dy)
 const dir=camera.getWorldDirection(V())
 if(abs(dir.z)>.15)delta.addScaledVector(dir,-delta.z/dir.z)
 const x=center.x+delta.x,y=center.y+delta.y
 const [a,b,c,k,l,h]=initial
 r.t=0;r.free=active>1
 if(active===0){
  if(index===1){
   const angle=drag.part.tilt
   r.values[0]=clamp(a+2*(delta.x*sin(angle)-delta.y*cos(angle)),...limits(0,.8,4))
   r.t=drag.part.phase>=1?0:drag.part.phase*cycle(r)
   camera.position.y=drag.part.cameraY+bounds(0,r.values)[4]-drag.part.initialLift;camera.updateMatrixWorld();r.fit=null
  }else r.values[1]=clamp(Math.atan2(x,3.83+r.lift-y)/rad,-70,70)
 }else if(active===1){
  r.values[2]=clamp(100*(2.2815625+r.lift-.285*(Math.cbrt(a)-1)-a*g/b-y),-100*stroke(a,b),100*stroke(a,b))
 }else if(active===2){
  r.auto=false
  if(index===2){
   drag.vertical=true
   const arm=Math.sign(hit.x||1)*max(.42,abs(hit.x))
   r.startTilt=clamp(Math.atan(Math.tan(q)-delta.y/arm),-16*rad,16*rad)
  }else{
   drag.vertical=false
   r.values[index?3:1]=clamp((index?x:-x)/cos(q),.8,2.4)
   
   r.startTilt=q
  }
 }else if(active===3){
  const angle=a*rad
  if(index===1)r.values[0]=clamp(a+delta.y*12,0,51)
  else r.values[2]=clamp(3-x*cos(angle)+(y-1.13-3*sin(angle))*sin(angle),0,6)
 }else{
  const side=index%2,other=1-side,ratio=side?h/l:l/h
  const ceiling=[4-(initial[6]||0),4-(initial[7]||0)]
  const change=clamp(delta.y,max(.4-levels[side],(levels[other]-ceiling[other])/ratio),min(ceiling[side]-levels[side],(levels[other]-.4)/ratio))
  r.values[side]=clamp(levels[side]+change,.4,4)
  r.values[other]=clamp(levels[other]-change*ratio,.4,4)
 }
 showValues();updateButtons();simulate(r,0)
}
canvas.onpointerdown=e=>{
 if(drag||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 const part=hitObject(e)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false,part}
 if(part){
  lab().held=true;canvas.style.cursor='grabbing'
  $('dragTip').classList.add('held')
  moveObject(e)
 }
}
canvas.onpointermove=e=>{
 if(!drag){
  const next=pick(e)
  if(next!==over){over=next;rigs.forEach(r=>r.el.classList.toggle('hot',over===r.i))}
  const hit=hitObject(e)
  canvas.style.cursor=over>=0?'pointer':hit?'grab':active>=0?'move':'grab'
  $('dragTip').classList.toggle('held',!!hit)
  return
 }
 if(drag.id!==e.pointerId)return
 if(drag.part){moveObject(e);return}
 let x=e.clientX-drag.x,y=e.clientY-drag.y,h=active<0
 if(abs(x)+abs(y)>4)drag.moved=true
 if(drag.moved){yaw=clamp(drag.yaw-x*.006,h?-.32:-PI*4,h?.32:PI*4);pitch=clamp(drag.pitch+y*.005,h?-.13:-.5,h?.2:1.16);updateCamera()}
}
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 if(drag.part){
  if(e.type==='pointerup')moveObject(e)
  const r=lab();r.held=false;playing=true
  
  $('dragTip').classList.remove('held');canvas.style.cursor='grab'
  updateButtons();simulate(r,0)
 }else if(!drag.moved&&e.type==='pointerup'){
  let i=pick(e);if(i>=0)openLab(i)
 }
 drag=null
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
canvas.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.001))}
canvas.ondblclick=resetView
new ResizeObserver(layout).observe($('view'))
openLab(-1)
refreshUnits()
let prev=0
function frame(now){
 const dt=prev&&playing&&!$('guide').open?clamp((now-prev)/1000,0,.2)*+$('speed').value:0
 prev=now
 for(let r of rigs)if(r.base.visible)simulate(r,dt)
 renderer.render(scene,camera)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
