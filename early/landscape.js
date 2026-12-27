// Usely's trail fox. Each symbol is a single square in the sprite's grid.
;(() => {
 const colors = {
  k:'#332431', d:'#653036', b:'#ac4327', r:'#d85a21', o:'#fc802c', h:'#ffac4c',
  w:'#fff8de', c:'#edc99b', p:'#ffaaa1', e:'#201d2b', a:'#e33030', s:'#a81831', l:'#ff6750'
 }
 const brush = [
  'kkk',
  'kwwkk',
  'kwwwwkk',
  'kcwwwcwkk',
  '.kcwwohorkk',
  '.kccroooorok',
  '..kbroorrrrok',
  '...kbrrrrrbk',
  '....kbbbbdk',
  '.....kkkkk'
 ]
 const coat = [
  '...kkkkkkk',
  '.kkhhooooork',
  'khooooooooowk',
  'korooooooowwk',
  'krrorrrroowck',
  '.kbrccccccdk',
  '..kddkkkkkk'
 ]
 const mask = [
  '.k........k',
  '.kk......kk',
  '.kdk....kdk',
  '.kppdkkkhok',
  '.kdpoohoorok',
  '.krooohoooook',
  '.krooooooooork',
  'kbrooooohhoook',
  '.kroooooeeorok',
  'kbroohooeeowwwk',
  '.kbrwwwwwwwwwee',
  '..kdccwwwwwwwk',
  '....kkccwwwkk',
  '......kkkkk'
 ]
 const shoes = [
  ['krrk','kbk','kdk','keek'],
  ['krrk','.kbk','.kdk','.keek'],
  ['..krk','.krk','kdk','keek'],
  ['krrbk','.kdkk','..kek'],
  ['..krbk','.kbkk','kekk'],
  ['krrk','.kbk','..kdkk','...kee'],
  ['...krk','..kbk','.kdk','keek']
 ]
 const band = ['.kaaaakk','klallaaak','ksaaassk','.ksskkk']
 // Each pose sets rear and front paw positions relative to the ground line.
 const stride = [
  [[4,-8,-4],[5,1,-5]], [[0,-5,-4],[1,2,-4]],
  [[3,-4,-4],[2,0,-4]], [[6,-8,-5],[3,2,-5]],
  [[6,-8,-5],[5,1,-5]], [[2,-6,-4],[0,2,-4]]
 ]
 window.drawFox=function(ctx,x,y,t,pose,scale=1){
  const tint=window.uselyFrost?{d:'#26335c',b:'#526b96',r:'#87afd5',o:'#ccefff',h:'#ebfaff',w:'#fffef8',c:'#aecee1'}:null
  const run=pose==='run',up=pose==='jump',fall=pose==='fall'
  const f=(Math.floor(t*14)%6+6)%6, beat=Math.sin(t*3.1)
  const breath=run?-[1,0,0,1,1,0][f]:up?-1:fall?0:beat>.55?-1:0
  const blink=!run&&!up&&!fall&&t%3.67>3.54
  const ear=!run&&!up&&!fall&&t%4.6>4.34
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  ctx.scale(scale,scale)
  function dot(x,y,v){
   if(!colors[v])return
   ctx.fillStyle=tint?.[v]||colors[v];ctx.fillRect(x,y,1,1)
  }
  function paint(rows,x,y,offset){
   rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++)
     dot(i+x,j+y+(offset?offset(i):0),row[i])
   })
  }
  const lift=i=>Math.round((1-i/12)*(run?3+1.4*Math.sin(t*13+i*.26):up?4+Math.sin(t*6+i*.2):fall?-3+Math.sin(t*6+i*.2):1.55*Math.sin(t*3+i*.24)))
  paint(brush,-15,-14+breath,lift)
  // Opposite paws are darker, set just behind the belly.
  if(run||up||fall){
   paint(['kdk','kek'],-3,-4+breath)
   paint(['kdk','kek'],1,-4+breath)
  }else paint(['.kdk..kdk','.kek..kek'],-4,-3)
  const legs=run?stride[f]:up?[[6,-8,-5],[3,2,-6]]:fall?[[2,-6,-4],[5,1,-4]]:[[0,-5,-4],[0,2,-4]]
  paint(coat,-6,-10+breath)
  for(const [shape,x,y] of legs)paint(shoes[shape],x,y)
  const headY=-21+breath+(run?1:fall?1:0),headX=-3+(run?1:0)
  paint(mask,headX,headY)
  if(blink){
   paint(['oo','ee'],headX+8,headY+8)
  }else dot(headX+8,headY+8,'w')
  if(ear)paint(['kk','kdk','..kk'],headX-1,headY)
  // Two trailing ends move at slightly different rates.
  const wave=i=>Math.round((7-i)/7*((fall?-4:up?2:run?-1:0)+Math.sin(t*(run?14:5)+.52*i)))
  paint(['.kkk','kalskkk','.kssaaak','...kkkk'],-8,-10+breath,wave)
  paint(band,-2,-9+breath)
  ctx.restore()
 }
})()
;(()=>{
 const el=document.getElementById('summit')
 if(!el||el.dataset.live)return
 el.dataset.live='yes'
 const c=el.getContext('2d',{alpha:false}),back=document.createElement('canvas'),a=back.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const R=Math.round,F=Math.floor,pi=Math.PI,min=Math.min,max=Math.max
 let W,H,X,Y,A,B,M,scale,sunx,suny,seed,flies=[],fall=[],motion,raf,last=-1
 const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const range=(n,m)=>F(n+(m-n)*rand())
 const box=(x,y,w,h,color,context=a)=>{context.fillStyle=color;context.fillRect(R(x),R(y),R(w),R(h))}
 function disc(x,y,rx,ry,color){
  ry=R(ry)
  for(let j=-ry;j<=ry;j++){
   let d=R(Math.sqrt(max(0,1-(j/ry)**2))*rx)
   box(x-d,y+j,d*2+1,1,color)
  }
 }
 function gradient(y,h,colors){
  const g=a.createLinearGradient(0,y,0,y+h)
  colors.forEach(([stop,col])=>g.addColorStop(stop,col));box(0,y,W,h,g)
 }
 function pine(x,y,h,shade,lit=shade){
  const dir=x<sunx?1:-1
  h=R(h);const thick=max(1,R(h/38))
  box(x,y-h,1,h,shade)
  box(x-F(thick/2),y-h*.68,thick,h*.68+2,shade)
  for(let branch=0;branch<8;branch++){
   const apex=y-h+R(h*(branch*.09+.02)),length=R(h*(.06+.019*branch))+1
   const height=max(1,R((.11+.018*branch)*h))
   for(let j=0;j<=height;j++){
    let w=R((j/height)**1.9*length*(.63+.35*rand()))
    box(x-w,apex+j,w*2+1,1,shade)
    if(w>1&&lit!==shade)box(x+(dir>0?w-R(w*.32):-w),apex+j,R(w*.32)+1,1,lit)
    if(w>2)for(let k=0;k<2;k++)box(x+(k?-1:1)*w,apex+j,1,range(1,4),k===(dir<0?1:0)?lit:shade)
   }
  }
 }
 function cloud(x,y,s){
  const fill='#fff5d7',low='#ffdaaf'
  for(let j=0;j<9;j++){
   const u=rand(),h=(.06+rand()*.16)*s*Math.sin(u*pi)
   if(h>1)disc(x+s*u,y-h/3,s*.14,h,low)
  }
  for(let j=0;j<13;j++){
   const u=rand(),h=(.04+rand()*.18)*s*Math.sin(u*pi)
   if(h>1)disc(x+s*u,y-2-h*.56,s*.13,h,fill)
  }
  box(x-s*.08,y-1,s*1.24,2,fill)
  for(let j=0;j<6;j++)box(x+rand()*s,y+range(2,7),range(4,20),1,fill)
 }
 function ridge(points,color,shine,noise,trees=0){
  const heights=[]
  let i=0,d=0
  for(let x=0;x<W;x++){
   const u=x/W
   while(i<points.length-2&&u>points[i+1][0])i++
   const [p,y]=points[i],[q,v]=points[i+1]
   d=d*.86+(rand()-.5)*noise
   const h=R(H*(y+(v-y)*(u-p)/(q-p))+d+Math.sin(x*.23)*noise*.37)
   heights.push(h)
   box(x,h,1,H-h,color)
   if(shine&&((x<sunx&&v>y)||(x>=sunx&&v<y)))box(x,h,1,1+R((Math.sin(x*.21)+1)*2+rand()*3),shine)
  }
  if(trees)for(let x=0;x<W;x+=range(2,5))pine(x,heights[x]+2,range(3,trees+1),color)
  return heights
 }
 function boulder(x,y,s){
  let w=R(s*1.5)
  box(x-w/2,y-s*.6,w,s*.6+1,'#394945');box(x-w*.34,y-s*.9,w*.8,s*.7,'#566451')
  box(x-w*.29,y-s*.9,w*.65,1,'#ffcb78');box(x+w*.32,y-s*.73,w*.2,s*.56,'#a7895e')
 }
 function platform(x0,x1,y){
  const x=R(x0),n=R(x1)-x
  box(x,y,n,H-y,'#173836')
  for(let i=x;i<x+n;){
   const width=min(range(4,14),x+n-i),h=range(6,40)
   box(i,y,width,h,['#2e4940','#495540','#263d34','#445642'][range(0,4)])
   box(i,y,min(2,width),R(.6*h),'#687042')
   if(i+width<x+n)box(i+width-1,y,1,h+range(1,9),'#163430')
   i+=width
  }
  for(let i=x;i<x+n;i++){
   const v=range(1,4)+R(2+2*Math.sin(i*.24))
   box(i,y,1,v+4,'#777330');box(i,y-1,1,v+2,'#bb862b')
   box(i,y-1,1,range(2,4),'#f5b431');box(i,y-2,1,2,'#ffdb6a')
   if(rand()<.75)box(i,y-range(3,7),1,range(1,5),rand()<.33?'#f69826':'#ffdc76')
   if(rand()<.08)box(i,y+range(6,16),1,range(1,6),'#a77c34')
   if(rand()<.22){
    let tall=range(4,10)
    box(i,y-tall,1,tall-1,'#b99b3a')
    if(rand()<.6)box(i-1,y-tall,2,2,rand()<.46?'#fff9c4':'#ff6b33')
   }
  }
  for(let i=0;i<13;i++){
   let u=R(x+rand()*n),depth=range(6,30)
   for(let j=1;j<depth;j++)if(rand()<.79)box(u+R(Math.sin(j*.5)),y+5+j,1,1,rand()<.2?'#888533':'#495d33')
  }
 }
 function scene(){
  const rect=el.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  seed=138313
  M=matchMedia('(max-width:850px)').matches
  scale=M?max(1.75,rect.width/260):min(3.3,max(2.1,rect.width/551))
  W=el.width=back.width=R(rect.width/scale);H=el.height=back.height=R(rect.height/scale)
  sunx=R(W*(M?.67:.809));suny=R(H*(M?.28:.325))
  A=R(W*(M?.394:.664));B=R(W*(M?.646:.807));X=A-(M?18:23);Y=R(H*(M?.72:.735))
  el.closest('.world').style.setProperty('--fox-x',X/W*100+'%')
  el.closest('.world').style.setProperty('--fox-y',(Y-29)/H*100+'%')
  gradient(0,H,[[0,'#fff2d5'],[.2,'#ffe8bd'],[.45,'#ffbf83'],[.67,'#ffa570'],[1,'#fc9560']])
  const radius=R(min(H*.136,W*.093))
  let glow=a.createRadialGradient(sunx,suny,radius*.85,sunx,suny,radius*2.2)
  glow.addColorStop(0,'#fff4ae');glow.addColorStop(1,'#ffc98200')
  box(0,0,W,H,glow)
  disc(sunx,suny,radius,radius,'#fffcde')
  for(let j=0;j<18;j++)box(sunx+range(-54,35),suny+range(3,radius),range(5,35),1,'#fff3cd88')
  const k=M?.85:1
  cloud(sunx-W*.31,H*.238,min(W*.18,H*.34)*k)
  cloud(sunx+W*.066,H*.182,min(W*.14,H*.31)*k)
  cloud(sunx-W*.224,H*.38,min(W*.15,H*.22)*k)
  cloud(sunx-W*.02,H*.44,min(W*.21,H*.45)*k)
  for(let i=0;i<28;i++)box(range(0,W),range(H*.19,H*.55),range(3,25),1,'#fff6d578')
  ridge(M?[[0,.37],[.14,.23],[.36,.48],[.46,.36],[.6,.5],[.74,.42],[.87,.29],[1,.44]]:
   [[0,.57],[.36,.65],[.52,.49],[.57,.34],[.651,.483],[.701,.337],[.765,.473],[.83,.426],[.89,.345],[.927,.412],[.995,.238],[1,.245]],'#e39072','#ffb77b',1.66)
  ridge(M?[[0,.26],[.2,.47],[.33,.42],[.515,.62],[.73,.455],[.83,.563],[1,.316]]:
   [[0,.73],[.38,.68],[.565,.47],[.624,.568],[.692,.459],[.75,.587],[.855,.434],[.914,.47],[1,.352]],'#ae7370','#e59773',1.6)
  gradient(R(H*.475),R(H*.32),[[0,'#ffd09600'],[.51,'#ffd094aa'],[1,'#ffd09400']])
  const ridge3=ridge(M?[[0,.38],[.18,.531],[.3,.495],[.57,.725],[.712,.622],[.78,.553],[1,.437]]:
   [[0,.55],[.3,.85],[.498,.67],[.575,.523],[.68,.67],[.745,.744],[.85,.579],[.945,.485],[1,.53]],'#6e6672',null,1,6)
  const tower=(x,y,h)=>{
   box(x-2,y-h,5,h+3,'#775e64');box(x+2,y-h,2,h,'#bd7a62')
   for(let i=0;i<6;i++)box(x-i,y-h-6+i,1+2*i,2,'#6c5963')
   box(x,y-h-10,1,9,'#6c5963');box(x-3,y-h+1,7,3,'#ffc977');box(x,y-h+1,1,3,'#70434a')
   box(x-5,y-h+5,11,1,'#6c5963')
  }
  const tx=F(W*(M?.788:.874));tower(tx,ridge3[tx],R(H*.075))
  gradient(R(H*.56),R(H*.39),[[0,'#ffa56400'],[.55,'#ffc68f88'],[1,'#ffc68f00']])
  ridge(M?[[0,.46],[.25,.644],[.53,.894],[.82,.649],[1,.48]]:
  [[0,.53],[.36,.79],[.55,.65],[.635,.729],[.747,.896],[.807,.773],[.953,.533],[1,.42]],'#385563',null,1.1,13)
  if(!M){
   let mist=a.createLinearGradient(0,0,W,0)
   mist.addColorStop(0,'#fff2d5');mist.addColorStop(.355,'#fff2d5');mist.addColorStop(.47,'#ffedcdd9');mist.addColorStop(.61,'#ffedc900')
   box(0,0,W,H,mist)
  }
  const hills=ridge(M?[[0,.56],[.23,.739],[.5,.96],[.70,.86],[1,.59]]:
   [[0,.72],[.13,.85],[.27,.91],[.44,.813],[.58,.76],[.72,.955],[.83,.88],[1,.5]],'#264947',null,1.1,13)
  for(let j=0;j<W*.25;j++){
   let x=range(0,W)
   const d=M?Math.abs(x/W-.51):max(.1,(.12-x/W)*3,(x/W-.86)*5)
   if(x>W*.12&&x<W*.45&&!M)continue
   pine(x,hills[x]+12,range(11,17+H*.3*d),'#254944')
  }
  if(M)gradient(0,R(H*.14),[[0,'#fff2d5'],[1,'#fff2d500']])
  fall=[]
  for(let i=-6;i<6;i++){
   const x=R((A+B)*.5)+i,y=R(H*.842)+range(-2,4)
   box(x,y,1,H-y,['#87a499','#d3d6b1','#92c5b1','#588d86'][range(0,4)])
   fall.push([x,y,rand()])
  }
  const l=M?0:R(W*.48)
  if(!M)for(let j=0;j<33;j++){
   const x=range(0,l),far=hills[x]
   if(x>W*.06&&x<W*.455)pine(x,far+6,range(8,24),'#2d5048','#385847')
  }
  platform(l,A,Y+2);platform(B,W,Y+2)
  for(let j=0;j<16;j++){
   let x=range(l,M?X-16:X-20)
   if(x>l+3&&x<X-19)boulder(x,Y,range(3,9))
  }
  for(let i=0;i<12;i++){
   let x=range(B+16,W)
   boulder(x,Y,range(3,8))
  }
  const sign=B+R((W-B)*.31)
  box(sign,Y-22,2,22,'#573e30');box(sign,Y-22,1,22,'#996039')
  for(let j=-4;j<=4;j++)box(sign-6,Y-18+j,16-Math.abs(j),1,j===-4?'#ffb451':j===4?'#593d2e':'#99532e')
  box(sign-4,Y-18,9,1,'#ffe195');for(let i=0;i<3;i++)box(sign+2+i,Y-20+i,1,5-2*i,'#ffe197')
  if(!M){
   for(let i=0;i<12;i++){const x=R(W*(.47+rand()*.09));pine(x,max(Y+range(10,48),hills[x]+8),H*(.10+.085*rand()),'#284641','#42604b')}
   pine(W*.536,Y,H*.255,'#173e39','#396048')
  }
  for(let i=0;i<8;i++)pine(range(R(W*.92),W+4),Y+range(-2,25),H*(.22+rand()*.31),'#183d39','#295344')
  pine(W*.986,Y,H*.625,'#102e2c','#234435')
  pine(W*(M?.024:.017),H*(M?.8:1),H*(M?.52:.31),'#173a34','#285248')
  for(let i=0;i<W;i+=3){
   let lip=R(H*(M?.953:.945)-H*(Math.cos(i/W*pi*4)*.023)-range(0,5))
   if(!M&&i<l+9)lip=R(H*(.826+.041*Math.sin(i*.023))-range(0,9))
   if(i>A+2&&i<B-3)lip=H-1
   box(i,lip,3,H-lip,'#102e2c')
   if(rand()<.22&&lip<H-2)pine(i,lip+5,range(6,23),'#102e2c')
  }
  gradient(R(H*.911),H-R(H*.911),[[0,'#102e2c00'],[1,'#102e2c']])
  flies=Array.from({length:31},()=>[rand()*W,H*(.63+rand()*.33),rand()*pi*2])
  if(window.uselyNight){
   const data=a.getImageData(0,0,W,H),p=data.data
   for(let i=0;i<p.length;i+=4){
    const v=(p[i]+p[i+1]+p[i+2])/765
    p[i]=6+p[i]*.13;p[i+1]=20+p[i+1]*.18;p[i+2]=38+v*48+p[i+2]*.185
   }
   a.putImageData(data,0,0)
   for(let j=0;j<132;j++){
    const x=range(0,W),y=range(0,H*.45)
    if(Math.hypot(x-sunx,y-suny)<radius+4)continue
    box(x,y,1,1,'#f5ebc6c4')
    if(j%11===0){box(x-1,y,3,1,'#fffad299');box(x,y-1,1,3,'#fffad299')}
   }
   disc(sunx,suny,radius,radius,'#fff8d2')
   disc(sunx-radius*.27,suny-radius*.22,radius*.85,radius*.85,'#293d70')
   for(let i=0;i<fall.length;i++)box(fall[i][0],fall[i][1],1,H-fall[i][1],'#7bcfff77')
   gradient(R(H*.91),H-R(H*.91),[[0,'#102e2c00'],[1,'#102e2c']])
  }
  motion=null;el.closest('.world').classList.remove('playing');render(0)
 }
 function render(t){
  c.drawImage(back,0,0)
  for(const [x,y,u] of fall)box(x,y+((t*44+u*H)%(H-y)),1,3,'#c4ead599',c)
  for(const [x,y,u] of flies)if(Math.cos(t+u)>.13)box(x+4*Math.sin(t*.83+u),y+3*Math.cos(t+u),1,1,'#ffdf76',c)
  for(let i=0;i<4;i++){
   const bx=sunx-(M?21:52)-i*8+Math.sin(.31*t)*7,by=H*(M?.17:.221)+i*3+2*Math.sin(i+.55*t)
   box(bx,by,2,1,'#774941',c)
   for(let j=-1;j<=1;j+=2)box(bx+(j<0?-2:2),by+(Math.sin(t*5+i)>0?-1:0),2,1,'#774941',c)
  }
  let x=X,y=Y,pose='idle',landed=0
  if(motion){
   const {start,kind,after}=motion,dt=max(0,(performance.now()-start)/1000)
   const takeoff=.44,late=kind===0,miss=late&&!after,small=kind===1&&after,launch=takeoff+(late?.06:0),air=small?.64:.91
   const dash=kind===3&&after
   const apex=min(51,H*.21)*(small?.49:1),travel=B-A+9
   let u=(dt-launch)/air
   if(dt<takeoff){x=X+(A-X)*(dt/takeoff);pose='run'}
   else if(miss||dt<launch){const z=dt-takeoff;x=A+min(travel*.65,z*travel/.95);y=Y+H*1.32*z*z;pose='fall'}
   else if(u<1){
    const q=dash?u<.37?u*.6:u<.55?.222+(u-.37)*2.8:.726+(u-.55)*(.274/.45):(dt-takeoff)/air
    x=A+travel*q;y=Y-4*apex*u*(1-u);pose=u<.5?'jump':'fall'
    if(dash&&u>.37&&u<.67){
     for(let j=0;j<7;j++)box(x-20-(j%3)*6,y-3-j*2,12+(j%4)*3,1,j%2?'#fffad8':'#91fffe',c)
    }
   }
   else{
    landed=dt-launch-air
    x=B+9+travel*(launch-takeoff)/air
    if(kind===2&&after&&landed<.34){
     let v=landed/.34
     for(let i=0;i<12;i++)box(x+(i%2?1:-1)*(6+(7+i)*v),Y-2-(i%4+1)*9*v*(1-v),R(3*(1-v)),R(3*(1-v)),i%3?'#ffe294':'#eca348',c)
    }
   }
   if(dt>(miss?1.19:launch+air+.72)){
    motion=null;el.closest('.world').classList.remove('playing');x=X;y=Y;pose='idle'
   }
  }
  if(y<=Y+1)box(x-9,Y,18,1,'#6b3926',c)
  window.drawFox(c,R(x),R(y),t,pose,1)
 }
 let visible=true
 function frame(now){
  if(!visible||document.hidden){raf=null;return}
  if((!reduced.matches||motion)&&now-last>1000/36){last=now;render(now/1000)}
  if(!reduced.matches||motion)raf=requestAnimationFrame(frame)
  else raf=null
 }
 function startFrames(){if(!raf)raf=requestAnimationFrame(frame)}
 window.uselyLeap=(kind,after)=>{
  motion={kind,after,start:performance.now()}
  el.closest('.world').classList.add('playing');startFrames()
 }
 window.uselyClothes=()=>{el.closest('.world').classList.toggle('night',!!window.uselyNight);scene();startFrames()}
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)startFrames()}).observe(el)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)startFrames()})
 scene();startFrames()
 let resize
 window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(scene,110)})
 reduced.addEventListener('change',startFrames)
})()
