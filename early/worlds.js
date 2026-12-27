;window.uselyCave=function(ctx,W,H,mobile){
 const back=document.createElement('canvas'),a=back.getContext('2d')
 back.width=W;back.height=H
 const {round:R,sin,cos,abs,max,min}=Math,S=R(W*(mobile?1:.586)),C=R(W-S*.5)
 const Y=R(H*.64),P=R(H*.797),X=C-R(S*.157),T=X+19,L=T+8,B=C+R(S*.271),F=Y-24
 let seed=70224,g=a,wasBonus
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const n=(lo,hi)=>Math.floor(lo+rnd()*(hi-lo))
 const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(R(x),R(y),R(w),R(h))}
 function glow(x,y,r,col){
  const v=g.createRadialGradient(x,y,0,x,y,r)
  v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,v)
 }
 // Stepped calcite spires and fractured walls.
 function fang(x,y,w,h,color,lit){
  for(let i=-w;i<=w;i++){
   const len=R(h*(1-abs(i/w))**2)
   box(x+i,y,1,len,color)
   if(lit&&i>0&&i<w*.6)box(x+i,y,1,len,lit)
  }
 }
 const ice=['#105174','#158fb3','#36d4d8','#99fff0','#edffff']
 const rose=['#51216b','#973cbc','#ea75e0','#ffcaec','#fffdeb']
 function gem(x,y,h,tilt,c=ice){
  h=R(h)
  for(let j=0;j<h;j++){
   const u=j/h,d=x+R(tilt*u),w=max(1,R(h*min(.123,(1-u)*.54)))
   box(d-w,y-j,2*w,1,c[u>.77?2:0])
   box(d-w,y-j,w,1,c[u>.77?3:u>.3?2:1]);box(d-w,y-j,1,1,c[u>.68?4:3])
   if(u>.46&&u<.84)box(d,y-j,1,1,c[3])
  }
 }
 function cluster(x,y,h,bonus=false){
  const c=bonus?rose:ice
  glow(x,y-h*.6,h*1.5,c[2]+'88')
  gem(x-h*.09,y,h*.72,-h*.38,c);gem(x+h*.06,y,h*.72,h*.29,c)
  gem(x,y,h,-h*.06,c);gem(x+h*.12,y,h*.42,h*.36,c)
 }
 function scene(bonus){
  seed=70224;g=a;wasBonus=bonus
  const q=C+R(S*.13)
  box(0,0,W,H,'#091329')
  glow(q,Y*.64,S*.6,'#178990');glow(q,Y*.78,Y*.65,'#60e3d3')
  for(let i=0;i<W;i+=n(2,8)){
   fang(i,0,n(6,27),n(Y*.19,Y*.86),'#0d3c5c66')
   fang(i,P,n(5,19),-n(4,Y*.46),'#112d4c55')
  }
  // Receding galleries, broken mineral columns, and the far waterfall.
  for(let layer=0;layer<3;layer++){
   const col=['#15516a','#113653','#0c2040'][layer],rim=['#17627b','#13435e','#102d4e'][layer]
   let slope=0
   for(let i=0;i<W;i++){
    const u=abs((i-q)/S)
    slope=slope*.935+(rnd()-.5)*2.8
    let cap=Y*(.18-.09*layer+max(0,u-.095*layer)*1.86)+slope
    if(u>.16+.073*layer)cap+=Y*min(1,(u-.16-.073*layer)*9)
    box(i,0,1,cap+4,rim);box(i,0,1,cap,col)
    if(rnd()<.075)fang(i,cap-9,n(3,14),n(12,H*.29),col,rim)
    const bottom=P-Y*min(.7,(.04+u*.69)*(1-layer*.21))-slope
    box(i,bottom,1,P-bottom,col)
    if(rnd()<.13)fang(i,bottom+3,n(3,17),-n(8,26),col,rim)
   }
   if(layer===0){
    glow(q,Y*.7,Y*.59,'#70e8e5ab')
    for(let j=0;j<28;j++){
     const x=q+n(-.081*S,.081*S),top=n(.36*Y,.48*Y)
     box(x,top,n(1,5),P-top,'#abffef27')
     box(x,top,n(2,7),1,'#aafff36f')
    }
   }
  }
  // Basalt flutes behind the near wall catch the torchlight.
  const wall=C-R(S*.177)
  for(let x=C-R(.48*S);x<wall;){
   const w=n(4,14),y=Y*(.08+.38*abs(sin(x*.08)))+n(-15,9)
   box(x,y,w-1,Y-y,'#0e2241')
   box(x+w-3,y,2,Y-y,'#123754')
   const h=n(7,Y*.33)
   box(x+w-2,Y-h,1,h,'#1b5774')
   for(let k=0;k<4;k++)box(x+w-1,n(y,Y),1,n(1,5),'#23758c')
   x+=w
  }
  for(let i=0;i<32;i++){
   const x=q+n(-.28*S,.28*S),h=n(3,17)
   gem(x,n(P-8,P+2),h,n(-6,7))
  }
  // Black upper lip, hanging roots, wet ledges.
  for(let x=0;x<W;){
   const u=(x-C)/S,w=n(3,13)
   const y=Y*(.04+.53*u*u+.055*cos(x/11))+n(-3,5)
   box(x,0,w,y,'#070e21')
   fang(x,y-8,n(3,11),n(10,Y*.27),'#070e21','#0a1831')
   if(rnd()<.5){
    const h=n(9,Y*.36)
    box(x,y-3,1,h,'#0b263c')
    for(let j=4;j<h-4;j+=n(3,7))box(x+(rnd()<.5?1:-1),y+j,1,2,'#186071')
    box(x,y+h-3,1,2,'#46babd')
   }
   x+=w
  }
  const cliff=(l,r)=>{
   box(l,Y,r-l,P-Y,'#080f22')
   for(let i=l;i<r;){
    const w=min(n(5,16),r-i)
    box(i,Y,w-1,n(9,P-Y+3),'#112a43')
    box(i,Y,w-2,n(6,19),'#1d4253')
    box(i,Y+1,w,n(1,5),'#206475')
    box(i,Y,w,1,'#45b3a8')
    box(i,Y+4,1,n(3,21),'#398891')
    i+=w
   }
  }
  cliff(0,L);cliff(B,W)
  cluster(X-24,Y-1,min(H*.21,S*.14))
  cluster(B+(W-B)*.58,Y-1,min(H*.31,S*.17))
  for(let i=0;i<W;i++)if((i<X-18||i>B+18)&&rnd()<.46){
   const h=n(1,7)
   box(i,Y-h,1,h,'#126474');box(i,Y-h,1,1,'#41c5b6')
  }
  if(bonus){
   cluster(B+11,Y-1,min(34,H*.22),true)
   cluster(X-42,Y-2,min(H*.31,S*.216),true)
   const m=B+10
   glow(m,Y-7,25,'#ff8b36bb')
   box(m-9,Y-12,18,12,'#371a25');box(m-8,Y-14,16,4,'#b24e21')
   box(m-8,Y-8,16,7,'#9a3925');box(m-8,Y-9,16,1,'#ffb933')
   for(const i of [-7,5])box(m+i,Y-13,2,12,'#ffb634')
   box(m-2,Y-10,4,4,'#ffff95');box(m,Y-9,1,2,'#4d2336')
  }
  // Clusters of bioluminescent shelf fungi.
  for(const anchor of [X-48,X-55,B+(W-B)*.9]){
   for(let j=0;j<3;j++){
    const x=anchor+j*4,h=n(4,12),y=Y-h,r=n(2,5)
    box(x,y,1,h,'#4c909c')
    box(x-r,y,r*2,1,'#b5ffcd');box(x-r+1,y-2,r*2-2,2,'#27c5b4')
    box(x-r+2,y-2,1,1,'#d9ffef')
   }
  }
  for(let i=L-1;i<=B;i++){
   const u=(i-L)/(B-L),j=sin(Math.PI*u)
   box(i,Y-12+8*j,1,2,'#472639');box(i,Y-13+8*j,1,1,'#cb8656')
   if(i%12===0)box(i,Y-12+8*j,1,13-6*j,'#513540')
   box(i,Y+2*j,1,n(4,6),'#331e30')
   if(i%6!==0){box(i,Y+2*j,1,3,'#805044');box(i,Y+2*j,1,1,'#d49665')}
  }
  for(const x of [L-3,B-1]){
   box(x,Y-17,4,P-Y+17,'#291c2b');box(x,Y-17,2,19,'#915648')
   box(x,Y-17,4,1,'#eca05d');box(x-1,Y-14,6,2,'#b78152')
  }
  box(T-1,F+3,3,22,'#3b2130');box(T-2,F+3,5,7,'#95543d');box(T-3,F+5,7,2,'#432638')
  for(let j=0;j<H-P;j++){
   const dx=R(sin(j*2)*1.5+sin(j*.88)*2)
   a.drawImage(back,0,P-1-j,W,1,dx,P+j,W,1)
  }
  box(0,P,W,H-P,'#08264a83')
  for(let j=0;j<125;j++)box(n(0,W),n(P,H),n(2,18),1,'#64f6f238')
  for(let i=0;i<W;i++){
   const y=H-H*max(0,(abs(i-C)/S-.28)*.48)-n(0,4)
   box(i,y,1,H-y,'#060e20')
   if(rnd()<.12)fang(i,y+3,n(4,11),-n(4,19),'#060e20','#091931')
  }
  if(bonus)cluster(C+S*.33,H+2,min(H*.25,S*.18),true)
  g=ctx
 }
 return function(t,after,phase,bonus){
  if(wasBonus!==!!bonus)scene(!!bonus)
  g.drawImage(back,0,0)
  // Cold spray trails descend behind the crossing.
  for(let i=0;i<19;i++){
   const x=C+S*(.13+.068*cos(i*7.4)),y=Y*(.48+((t*.75+.057*i)%.4))
   box(x,y,1,2+sin(i*3.5),'#affffd66')
  }
  for(let i=0;i<35;i++){
   const x=C+S*(.13+.17*cos(i*3.1)),y=P+((i*17+sin(t+i))%(H-P-4))
   box(x+3*sin(t+i),y,3+cos(t+i)*3,1,'#a0ffed80')
  }
  const flare=after&&phase<.9?sin(Math.PI*phase/.9):0
  const flicker=1+sin(t*9)*.037+sin(t*14)*.022+.34*flare
  if(after){
   const r=min(H*.47,S*.39)*flicker
   glow(T,F,r,'#fa4d168e');glow(T,F,r*.55,'#ff902aa8')
   glow(T,F,r*.23,'#ffe76ddc')
   for(let i=-30;i<28;i++){
    if(i===5||i===6||i%6===0)continue
    box(T+i,Y+(i>9?1:0),1,1,'#ffba4f')
    if(i%7===0)box(T+i,Y+2,1,6,'#e8732b')
   }
   // Occlusion behind the fox and bright wet edges by the post.
   for(let j=0;j<8;j++)box(X-25+j*2,Y+j,27-2*j,1,'#27142877')
   for(let j=0;j<13;j++){
    const x=T-1-j,y=Y+3+j%4
    box(x,y,1,3+3*sin(j*10),'#ff79333b')
   }
   box(T-1,F+10,1,14,'#783627');box(T,F+10,1,14,'#bb5926')
   box(T-3,F+5,7,2,'#b64713');box(T-3,F+5,7,1,'#ffce77')
   glow(T,P+12,28,'#fc561b50')
   for(let i=0;i<19;i++)box(T+sin(t+i*4)*i*.66,P+1+i,5+3*sin(t*3+i),1,i%3?'#ff9b4388':'#ffd06a')
  }
  box(X-12,Y,23,1,'#26172c')
  window.drawFox(g,X,Y,t,'idle',1)
  const h=R(13*flicker+sin(t*11)*2)
  for(let i=0;i<h;i++){
   const u=i/h,w=R(4*(1-u**1.5)),x=T+sin(t*9-u*6)*u*3
   box(x-w,F+3-i,w*2+1,1,i<h*.6?'#ff8c1c':'#ff4d18')
   if(w>1)box(x-w+2,F+3-i,w*2-2,1,i<h*.4?'#fffed4':'#ffec57')
  }
  for(let i=0;i<7;i++){
   const v=(t*.8+i*.31)%1
   box(T+sin(i+t*5)*7*v,F-v*32,1,1,v<.72?'#ffdc58':'#ff752d')
  }
  for(let i=0;i<36;i++){
   const x=C+S*.43*sin(i*96)+sin(t+i)*4,y=Y*(.6+.37*cos(i*3.62))+cos(i+t*.6)*3
   if(sin(t*2+i*1.28)>.15)box(x,y,1,1,i%4?'#72fff4':'#ffdf88')
  }
 }
}
// The old watch. Coordinates stay on the same integer grid as the fox.
;window.uselyCastle=function(ctx,W,H,mobile){
 const bg=document.createElement('canvas');bg.width=W;bg.height=H
 let c=bg.getContext('2d'),seed=29872
 const R=Math.round,s=Math.sin,S=Math.cos,V=mobile?W:.58*W,M=R(V/2),Y=R(H*.78)
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(R(x),R(y),R(w),R(h))}
 function haze(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  box(x-r,y-r,2*r,2*r,g)
 }
 function fade(y,h,...colors){
  let g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));box(0,y,W,h,g)
 }
 const ink='#1c1837',stone='#443c67',lit='#82729b',warm='#ffd599'
 fade(0,H,'#292751','#665197','#c48db6','#ffb796','#625489')
 for(let i=0;i<W*.52;i++)box(W*rnd(),H*rnd()*.42,1,1,'#ffe7fa94')
 const mx=R(V*.665),my=R(H*.265),r=R(H*.125)
 haze(mx,my,r*3.2,'#ffd9faaa')
 for(let y=-r;y<=r;y++){
  const dx=R(Math.sqrt(r*r-y*y))
  box(mx-dx,my+y,2*dx+1,1,'#fff1d9')
  if(y>1&&rnd()>.38)box(mx-dx,my+y,dx*rnd(),1,'#ffdfcb88')
 }
 for(let i=0;i<24;i++){
  const x=rnd()*W,y=H*(.28+rnd()*.2)
  for(let j=0;j<8;j++)box(x+rnd()*30,y+rnd()*5,rnd()*46,1+rnd(),'#ffcecd48')
 }
 function ridge(l,col){
  let d=0
  for(let x=0;x<W;x++){
   d=d*.92+(rnd()-.5)*2.8
   const y=H*(l+.048*s(x*.06)+.041*S(x*.12))+d
   box(x,y,1,H,col)
  }
 }
 ridge(.495,'#9677a4')
 ridge(.575,'#826a9a')
 // Spires, torn pennants, paired lancet windows and crumbling battlements.
 function tower(u,v,w,col,roof){
  const x=R(u*V),y=R(v*H),b=R(w*H)
  box(x-b,y,2*b,H,col);box(x+b*.4,y,b*.6,H,'#e0b1cd36')
  box(x-b-1,y,2*b+2,4,col);box(x-b-1,y,2*b+2,1,'#edbdd085')
  for(let j=0;j<b;j++)box(x-b+rnd()*b*1.7,y+H*rnd()*.35,2,1,'#b49ace4d')
  if(roof){
   for(let i=0;i<b*3;i++){
    let n=R((b+2)*(i/(3*b))**1.35)
    box(x-n,y-b*3+i,2*n+1,1,col);box(x+n,y-b*3+i,1,1,'#e3aeca')
   }
   box(x,y-b*3-9,1,11,col)
   for(let i=0;i<b+2;i++)box(x-i,y-b*3-9+s(i*.6),1,3+rnd(),'#933857')
  }else for(let i=-b;i<b;i+=4)box(x+i,y-2-rnd()*4,2,7,col)
  for(let j=0;j<3;j++)for(let k=-1;k<=1;k+=2){
   let px=x+k*b*.41,py=y+7+j*14
   box(px,py,2,5,'#332755');box(px,py-1,1,1,'#332755')
   if(rnd()>.5)box(px,py,1,4,'#ffcf99')
  }
 }
 for(let j=0;j<13;j++)tower(.07+rnd()*.41,.4+rnd()*.19,.016+rnd()*.017,'#776094',j%3)
 tower(.21,.29,.041,'#554e82',1)
 tower(.144,.42,.035,'#483f70',0)
 tower(.276,.36,.025,'#494479',1)
 tower(.317,.46,.033,'#544a78',0)
 tower(.814,.45,.032,'#6a5a88',1)
 tower(.896,.346,.049,'#564972',0)
 ridge(.615,'#51446d')
 fade(R(.44*H),R(.43*H),'#db94ae00','#ffc1c47a','#ce98c4')
 // Gothic arch remnants on the near bank.
 for(let side of [0,1]){
  c.save();if(side){c.translate(R(V),0);c.scale(-1,1)}
  for(let x=side?R(V)-W:0;x<V*.126;x++){
   const y=(x<0?H*.36-(-x*.75):x<V*.063?H*(.27+side*.06):x<V*.102?H*.49:H*.64)+rnd()*7
   box(x,y,1,H,ink);box(x,y,1,4,stone)
   if(rnd()<.3)box(x,y-13*rnd(),1,13,ink)
  }
  for(let i=0;i<120;i++)box(rnd()*V*.061,H*(.47+rnd()*.33),2+rnd()*4,3,'#7865974f')
  // Frayed banners and trailing ivy hang from the wall.
  let ax=R(V*.074),ay=R(H*.44)
  box(0,ay,ax+7,1,ink)
  box(ax+5,ay-1,2,3,warm)
  for(let i=0;i<8;i++){
   const n=R((i%2)+rnd()*4+H*.14)
   box(ax-3+i,ay+1,1,n,i===0||i===7?'#be755c':i<3?'#782749':'#982e4c')
  }
  for(let i=-2;i<3;i++)box(ax+i,ay+7+Math.abs(i),1,6-2*Math.abs(i),'#ecc186')
  for(let i=0;i<7;i++){
   let x=rnd()*.102*V
   for(let j=0;j<12+rnd()*13;j++)box(x+s(i+j*.43),H*.52+j,1+rnd()*2,2,rnd()>.5?'#443566':'#342c57')
  }
  c.restore()
 }
 fade(Y,H-Y,'#ca90b1','#413356')
 // Bridge parapet and voussoirs
 for(let x=0;x<W;x+=8){
  box(x,Y-5,8,6,stone)
  if(x<M-39||x>M+34)box(x,Y-10,5,9,stone)
 }
 for(let x=0;x<W;x++){
  const u=Math.abs(((Math.abs(x-M)+34)%68)-34)
  const h=R(14+28-Math.sqrt(Math.max(0,784-u*u)))
  box(x,Y,1,u>=28?H:h,ink)
  box(x,Y+3,1,u>=28?H:h-7,stone)
  if(u<28)box(x,Y+h-5,1,2,lit)
 }
 for(let i=0;i<4;i++)for(let x=-8;x<W;x+=11){
  let y=Y+4+4*i
  if(i>0&&Math.abs(((Math.abs(x-M)+34)%68)-34)<(i+1)*5)continue
  box(x+i%2*5,y,10,3,rnd()>.6?'#564872':'#332e53')
 }
 for(let x=0;x<W;x+=12){
  box(x,Y,11,3,lit);box(x,Y,11,1,'#e8b6b0')
 }
 fade(Y+11,H-Y-11,'#1e173600','#1e1736')
 for(let i=0;i<76;i++){
  const x=R(rnd()*V)
  if(Math.abs(x-M)<43)continue
  let y=Y+3+rnd()*2
  for(let j=0;j<5+7*s(i*.23);j++)box(x+s(j*.46)+rnd(),y+j,1+rnd()*1.6,1,rnd()>.42?'#384163':'#525577')
 }
 const posts=[M-R(V*.31),M+R(V*.31)]
 for(let x of posts){
  box(x-2,Y-20,5,20,ink);box(x-1,Y-20,1,19,'#915657')
  for(let i=0;i<4;i++)box(x-5+i,Y-23+i,11-i*2,1,ink)
  box(x-5,Y-23,11,1,warm)
  haze(x,Y-25,26,'#ff782dbb')
 }
 const helmet=[
  '..........kkkkk','.......kkkrrhhrrkk','......krhhhrkkkrrrk','......krhrkk...kkrrk',
  '....kkkggkkk.....krrk','...kwllllllmkk....krk','..kwllmmllllmmk...kk',
  '.kwlllmmmmmllmsk','kwlllmmmmmmlmssk','kggggggggggggssk',
  'kkkkkkkkkkkkmssk','kwwrrrkkkkkmsmsk','.kkkkkkkkkmmssk',
  '.kwmkmkmkmllmsk','.klmkmkmkmllmsk','..klmsmsssmmsk','...kklllllkkk'
 ]
 const armor=[
  '...kkgggkrrrrrkk','..klllmkkkrhhrrrk','..kwmmkllmkkkrrrk',
  '..klmkwwlllmkkrrrk','..kkklmmmmsmskrrrk','..kllkkkkkkkkkrrrk',
  '...kmmmssssskkrrrk','..kkkkggkkkkkkrrrrk','..kggggggggggkrrhrk',
  '.klmmmkkmmmmskrrhrk','kllmmk..kmmmskrrrrrk','kkggkk..kkgggkkrrrrk',
  '.kmmk....klmsk.kkkkk','klmsk...klmmsk','kkkkk...kkkkkk'
 ]
 const pal={k:ink,g:'#e6a453',r:'#ab264a',h:'#ff5654',s:'#372f5a',m:'#66609b',l:'#b8b3df',w:'#ffebd7'}
 function sprite(rows,x,y){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(pal[row[i]])box(x+i,y+j,1,1,pal[row[i]])})
 }
 c=ctx
 return function(t,after,phase,bonus){
  c.drawImage(bg,0,0)
  for(let k=0;k<5;k++){
   let bx=R(mx-V*.12+7*k+V*.092*s(t*.32)),by=R(my+9-k*2+2*s(k+t))
   box(bx,by,2,1,ink)
   for(let d of [-1,1])box(bx+(d>0?2:-2),by+(s(t*6+k)<0?1:-1),2,1,ink)
  }
  for(let x of posts){
   for(let i=0;i<10;i++){
    const w=R((10-i)*.42)
    box(x-w+s(i*.62-t*8)*i*.25,Y-24-i+s(t*17+x),2*w+1,2,i>4?'#ff752a':'#ffd150')
   }
   box(x-2,Y-26,5,3,'#fff6b1')
   for(let i=0;i<4;i++)box(x+5*s(t*3+i),Y-27-((t*12+i*6)%21),1,1,warm)
  }
  const dt=phase-(after?.45:0),wind=dt<0,hit=dt>=0&&dt<.12
  const charge=wind?phase/.45:0,fadeBack=hit?1:Math.max(0,1-(dt-.12)/.65)
  const fx=M-25-R(wind?0:hit?dt*42:Math.max(0,5-(dt-.12)*23))
  const x=M+25-R(wind?-charge*3:fadeBack*9),y=Y-(s(t*3)>.46&&!hit?1:0)
  box(fx-8,Y,16,1,ink);box(x-9,Y,20,1,ink)
  window.drawFox(c,fx,Y,t,'idle',1)
  sprite(armor,x-7,Y-15);sprite(helmet,x-9,y-31)
  const angle=wind?.88+.96*Math.sin(charge*1.57):.88*(1-fadeBack)
  const hx=x-10+R(5*charge),hy=y-12-R(9*charge)
  // Gauntlet follows the same arc as the hilt.
  for(let i=0;i<=6;i++){
   let a=hx+(x-4-hx)*i/6,b=hy+(y-11-hy)*i/6
   box(a-2,b-2,4,5,ink);box(a-1,b-1,3,3,lit)
  }
  box(hx-2,hy-2,6,5,ink);box(hx-1,hy-1,4,2,lit)
  if(wind)haze(hx-15*S(angle),hy-15*s(angle),16,'#ff6958b0')
  for(let i=29;i>=0;i--){
   const w=i>26?1:i===5?4:2
   const px=hx-i*S(angle),py=hy-i*s(angle)
   for(let j=-w;j<=w;j++)box(px-j*s(angle),py+j*S(angle),1,1,
    i===5?warm:Math.abs(j)===w?ink:i<5?'#c18646':hit||charge>.8?'#ffffce':j<0?'#f3edff':j===0?'#b9b7e3':'#807ba9')
  }
  if(charge>.7||hit){
   let a=hit?fx+11:hx-28*S(angle),b=hit?Y-12:hy-28*s(angle),w=R(hit?7-36*dt:3+4*charge)
   haze(a,b,16,'#ffb74dcc');box(a-w,b,w*2+1,1,'#fffad4');box(a,b-w,1,w*2+1,'#fffad4')
  }
 }
}
// The summit. Rasterize the ridges, firs and ledge once per viewport.
;window.uselyPeak=function(ctx,W,H,mobile){
 const R=Math.round,F=Math.floor,{min,max,sin,cos,PI}=Math
 const back=document.createElement('canvas')
 back.width=W;back.height=H
 const b=back.getContext('2d')
 let seed=19407
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const n=(a,z)=>F(a+(z-a)*rnd())
 const X=u=>R((mobile?(u-.405)/.595:u)*W)
 const box=(x,y,w,h,c,g=b)=>{g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 const dot=(x,y,w,h,c)=>box(x,y,w,h,c,ctx)
 function fog(y,h,colors){
  const g=b.createLinearGradient(0,H*y,0,H*(y+h))
  colors.forEach(([k,c])=>g.addColorStop(k,c));box(0,y*H,W,h*H+1,g)
 }
 const sx=X(.832),sy=R(H*.339),sr=R(min(H*.155,W*(mobile?.119:.072)))
 fog(0,1,[[0,'#3e4988'],[.14,'#9a7aa1'],[.25,'#f68d89'],[.41,'#ffd78d'],[.65,'#ffc9b3'],[1,'#9a9dcb']])
 const glow=b.createRadialGradient(sx,sy,sr*.82,sx,sy,sr*3.4)
 glow.addColorStop(0,'#ffe99f');glow.addColorStop(.42,'#ffa5678c');glow.addColorStop(1,'#ff805700')
 box(0,0,W,H,glow)
 for(let y=-sr;y<=sr;y++){
  let w=R(Math.sqrt(sr*sr-y*y))
  box(sx-w,sy+y,w*2+1,1,'#fffde1')
 }
 for(let j=0;j<27;j++){
  const x=n(0,W),y=n(4,H*.39),k=n(5,27)
  for(let i=0;i<k;i++){
   const h=R(sin(i/k*PI)*(2+sin(i*.52)+rnd()*1.6))
   box(x+i*2,y-h,2,h,'#ffc3ad5e')
   box(x+i*2,y,2,1,'#ffe0bb95')
  }
  box(x-k,y+2,k+4,1,'#ffc6ab78')
 }
 for(let j=0;j<65;j++)box(n(0,W),n(0,H*.164),1,1,'#ffedcfad')

 // Break the skyline into snowfields, sunny faces and shadowed gullies.
 function range(p,colors,detail){
  const [base,ice,snow,lit,gold]=colors,ground=[]
  let i=0,z=0,s=0
  for(let x=0;x<W;x++){
   while(i+2<p.length&&x>=X(p[i+1][0]))i++
   const [ux,uy]=p[i],[vx,vy]=p[i+1],u=X(ux),v=X(vx)
   const h=(x-u)/(v-u),rise=vy>uy,bright=(x<sx)===rise
   z=z*.77+(rnd()-.5)*detail
   s=s*.86+(rnd()-.5)*.53
   const y=R((uy+h*(vy-uy))*H+z)
   ground.push(y)
   box(x,y,1,H-y,base)
   const depth=R((2+sin(h*PI)*8+6*s)*detail)
   const direction=rise?1:-1
   const stripe=bright?lit:ice
   if(bright)box(x,y,1,depth+H*.07,stripe)
   box(x,y,1,max(1,depth),stripe)
   box(x,y,1,max(1,depth*.35+rnd()*2),bright?gold:snow)
   if(detail>1&&rnd()<.34){
    const len=n(4,10+detail*6),dx=direction*(rnd()*.58+.1)
    for(let j=0;j<len;j++){
     const xx=R(x+j*dx)
     if(xx<x&&ground[xx]>y+j+2)continue
     box(xx,y+j+2,1+R(1-j/len),1,rnd()>.14?stripe:base)
    }
   }
  }
  return ground
 }
 range([[0,.45],[.44,.4],[.54,.25],[.6,.375],[.69,.32],[.8,.44],[.87,.397],[.92,.284],[.95,.36],[1,.27]],
 ['#da7e89','#f0988a','#ffc293','#ffb385','#ffe9ae'],1.32)
 range([[0,.38],[.39,.52],[.49,.33],[.535,.427],[.573,.36],[.637,.466],[.703,.319],[.724,.344],[.758,.211],[.782,.29],[.796,.306],[.829,.439],[.846,.407],[.866,.48],[.901,.397],[.921,.436],[.967,.318],[1,.38]],
 ['#58528a','#8979ab','#d9cada','#ed9390','#fff3c4'],2.06)
 fog(.36,.25,[[0,'#ffb8ac00'],[.55,'#ffc9ae93'],[1,'#ffe2bfe3']])
 const ridge=range([[0,.64],[.408,.38],[.493,.52],[.533,.44],[.622,.571],[.667,.506],[.761,.63],[.794,.561],[.823,.595],[.941,.461],[.955,.483],[1,.401]],
 ['#484577','#6d71a7','#9ca8c7','#bc889f','#ffb797'],1.48)
 for(let x=0;x<W;x+=n(1,4))box(x,ridge[x]+4,1,-n(2,7),'#625d89')
 fog(.48,.29,[[0,'#f3b7cf00'],[.78,'#f4cedcb8'],[1,'#b7c3e1']])
 function fir(x,y,h,shade,mid,snow){
  x=R(x);y=R(y);h=R(h)
  box(x-1,y-h+2,2,h,shade)
  for(let j=0;j<8;j++){
   let top=y-h+R(j*h*.098),a=R((.13+.016*j)*h)
   for(let k=0;k<=a;k++){
    let w=R((k/a)**1.75*(.064+.019*j)*h*(.71+rnd()*.3))
    box(x-w,top+k,2*w+1,2,shade)
    box(x-w,top+k,w+1,1,mid)
    if(k>1&&k<a*.84){
     const t=max(1,R(w*.63))
     box(x-w,top+k,t,1,snow)
     box(x+w-t+1,top+k,t,1,snow)
     if(h>33&&k%2===1){
      box(x+w,top+k,2,1,'#d9e4ef')
      box(x-w-1,top+k,1,1,'#acc4df')
     }
    }
    if(k===a&&w>3)for(let i=-w;i<w;i+=n(1,4))box(x+i,top+k,1,n(2,5),shade)
   }
   if(!j)box(x,top-2,1,4,snow)
  }
 }
 for(let j=0;j<2;j++)for(let i=0;i<W;i++){
  const dx=Math.abs(i-sx)/W*(mobile?.595:1)
  const y=H*(.81+.13*j-1.06*min(.345,dx)-.02*sin(i*.094)) + n(-1,2)
  const c=j?'#252f55':'#484b7a'
  box(i,y,1,H-y,c)
  if(rnd()<.24)fir(i,y+6,n(9,19+j*13),c,j?'#354773':'#555b89',j?'#647dae':'#838cb7')
 }
 const x=X(.691),y=R(H*.748),edge=x+R(min(25,H*.13))
 const post=x-25,flag=y-R(min(57,H*.274))
 // A wind-scoured shelf with broken basalt columns below the ice cap.
 for(let i=0;i<edge;){
  const w=min(n(5,14),edge-i),v=n(7,28)
  box(i,y,w,H-y,'#112343')
  box(i,y,w-1,v,n(0,2)?'#2c4271':'#3e5083')
  box(i+w-2,y,2,v+8,'#6474a3')
  box(i+1,y+v,w-3,6,'#20325b')
  i+=w
 }
 for(let i=0;i<=edge+2;i++){
  const h=y+(i<x-30?R(3*sin(i*.117)):i>edge-7?R((i-edge+7)*.45):0)
  box(i,h,1,n(8,13),'#5680b0')
  box(i,h,1,7+sin(i*.25),'#a2c4de')
  box(i,h,1,n(3,6),'#e2efff')
  box(i,h,1,2,'#fff6d9')
  if(rnd()<.12)box(i,h+5,1,n(5,22),'#a2cdea')
 }
 for(const [u,k] of [[.019,.52],[.337,.69],[.435,.48],[.533,.37],[.503,.58],[.574,.22],[.943,.28],[1,.55],[.98,.32]])
  fir(X(u),H*(u>.88?1.03:.84),k*H,'#172745','#2a4666','#85a4ce')
 fog(.87,.13,[[0,'#0e204200'],[1,'#102343']])
 box(post-1,flag-3,3,y-flag+5,'#39243a')
 box(post+1,flag-4,1,y-flag+4,'#af6350')
 box(post-2,flag-5,5,3,'#ffb45a')
 box(post-1,flag-6,3,2,'#fff0b3')
 box(x-16,y,27,1,'#c0c8dc')
 box(x-9,y,17,1,'#859fc7')
 const flakes=Array.from({length:R(W*H/390)},(_,i)=>[rnd()*W,rnd()*H,i%3,.81+rnd()*.43])
 let last=0,offset=0,flutter=0
 return function(t,after,phase,bonus){
  const gust=after?max(0,min(1,phase/.45,(2.3-phase)/.92)):0
  const wind=after?.34+.14*sin(1.62*t)+.075*cos(3*t)+.72*gust:0
  const dt=min(.1,max(0,t-last))
  offset+=dt*wind*83;flutter+=dt*(1.5+wind*9);last=t
  ctx.drawImage(back,0,0)
  for(let i=0;i<16;i++){
   const a=(i*43+t*2.7+offset*.065)%(W+72)
   dot(a-72,H*(.624+.077*cos(i*7)) + 2*sin(.51*t+i),23+i*3,1+i%3,'#ffecf022')
  }
  for(let i=0;i<26;i++){
   const f=i/25,xx=post+2+i*(after?min(1,.56+wind):.3)
   const yy=flag+f*(after?max(0,8-10*wind):17)+sin(f*8-flutter)*f*(after?2.3:1)
   const len=11-max(0,i-17)
   dot(xx,yy,1,len,'#ad243f')
   dot(xx,yy,1,len-2,'#f34833')
   dot(xx,yy,1,1,'#ffb553')
   if(i>=4&&i<11)dot(xx,yy+2+Math.abs(7-i),1,7-2*Math.abs(7-i),'#fff6d1')
  }
  window.drawFox(ctx,x,y,t,'idle',1)
  if(after)for(let i=0;i<23;i++){
   const u=((i*.734+offset*.009)%1)
   dot(edge-18+u*79,y+1-sin(u*2.7)*(3+i%12)*wind,1+wind*2,1,'#fffffed1')
  }
  for(const [a,z,k,v] of flakes){
   if(!after&&k!==1)continue
   const speed=[.36,.72,1.31][k]*v
   const xx=after?(a+offset*speed+3*sin(t+z)+W)%W:a
   const yy=(z+t*29*speed)%H
   dot(xx,yy,1+wind*speed*2,k===2?2:1,['#e6eeff88','#fff9f2dc','#ffffffbf'][k])
  }
 }
}
