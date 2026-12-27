// Hand-drawn sprite and procedural ridge lines for the prelaunch scene.
(() => {
  const canvas = document.getElementById('summit')
  if (!canvas) return
  const c = canvas.getContext('2d')
  const W = 640, H = 384, round = Math.round, max = Math.max, min = Math.min
  let seed = 771
  function rand(){ seed=(seed*16807)%2147483647;return seed/2147483647 }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
  function line(x1,y1,x2,y2,color,width=1){
    const d=max(1,Math.abs(x2-x1),Math.abs(y2-y1))
    for(let i=0;i<=d;i++)rect(x1+i*(x2-x1)/d,y1+i*(y2-y1)/d,width,width,color)
  }
  function glow(x,y,r,a,b){
    const g=c.createRadialGradient(x,y,1,x,y,r)
    g.addColorStop(0,a);g.addColorStop(1,b);rect(x-r,y-r,2*r,2*r,g)
  }
  const sky=c.createLinearGradient(0,0,0,284)
  ;['#10121e','#212039','#4b3151','#995062','#f38566','#ffb376','#f77e58'].forEach((v,i)=>sky.addColorStop(i/6,v))
  rect(0,0,W,H,sky)
  glow(473,190,205,'#ff874d9e','#ff6e3c00')
  for(let k=0;k<160;k++){
    const x=rand()*W,y=rand()*141
    rect(x,y,1,1,'#ffe7c4'+(rand()>.6?'b0':'52'))
    if(k%32===0){rect(x-1,y,3,1,'#fcdfc083');rect(x,y-1,1,3,'#ffeee4')}
  }
  for(let k=0;k<53;k++){
    let x=rand()*670,y=50+rand()*137,a=8+rand()*45
    if(x>406&&x<539&&y<152)continue
    for(let j=0;j<11;j++)rect(x+rand()*a-a*.6,y-rand()*j*.64,rand()*a,1+rand()*4,'#ffb18210')
    rect(x,y+3,a*.9,1,'#f6a57240')
  }
  const sunX=471,sunY=162,R=48
  glow(sunX,sunY,115,'#ffb04baf','#ff9d5700')
  glow(sunX,sunY,71,'#ffcd77a6','#ffcd7700')
  for(let y=-R;y<=R;y++){
    const span=Math.sqrt(R*R-y*y)
    rect(sunX-span,sunY+y,span*2+1,1,y<9?'#ffe5aa':y<25?'#ffdc8e':'#ffcb81')
  }
  for(const [x,y,w] of [[399,142,36],[398,144,51],[499,151,59],[509,150,67],[489,155,46],[439,177,49],[390,179,88],[412,181,31],[460,188,70]]){
    rect(x,y,w,1,'#f99262a3');rect(x+5,y-2,w*.48,1,'#ffcc8f88')
  }
  function profile(knots,amp){
    const p=[]
    let j=1
    for(let x=0;x<W;x++){
      if(x>knots[j][0])j++
      const [l,u]=knots[j-1],[r,v]=knots[j]
      p.push(round(u+(v-u)*(x-l)/(r-l)+amp*(Math.sin(x*.105)*1.6+Math.sin(x*.238)+Math.cos(x*.49)*.52+rand()*.91)))
    }
    return p
  }
  function ridge(knots,col,lit,amp=1){
    const p=profile(knots,amp)
    for(let x=0;x<W;x++){
      const y=p[x],left=x<sunX
      rect(x,y,1,H-y,col)
      if(p[x+(left?3:-3)]>y&&rand()<.75){
        const n=rand()*16
        line(x,y,x+(left?-1:1)*n*.65,y+n,lit,1)
        if(rand()<.4)line(x,y+2,x+(left?-1:1)*n*.7,y+n+4,lit)
      }
    }
    return p
  }
  function pine(x,y,h,col,light){
    rect(x,y-h,1,h,col)
    for(let j=2;j<h*.89;j++){
      const w=j*.205*(.76+rand()*.49)*(.7+.3*Math.sin(j*28/h))
      const l=w*(.66+rand()*.6)
      rect(x-l,y-h+j,l+w+1,1,col)
      if(j%3===0)rect(x-w*.56,y-h+j-1,w,2,col)
      if(light&&rand()>.49)rect(x-l,y-h+j,rand()*l,1,light)
    }
  }
  ridge([[0,180],[240,119],[305,151],[345,133],[394,182],[428,168],[462,199],[511,166],[527,170],[586,102],[640,134]],'#a15560','#f3946b',1.4)
  ridge([[0,183],[300,162],[337,145],[393,195],[416,186],[466,211],[520,181],[545,188],[600,135],[640,157]],'#714060','#d87264',1.6)
  for(let k=0;k<60;k++)rect(300+rand()*320,202+rand()*39,rand()*90,1,'#ffab721a')
  const middle=ridge([[0,188],[305,165],[354,180],[406,208],[430,199],[452,222],[480,230],[498,217],[561,178],[640,143]],'#482f50','#935369',1.08)
  for(let x=272;x<640;x+=1+round(rand()*2))pine(x,middle[x]+3,5+rand()*12,'#482f50')
  glow(462,213,105,'#ff975a6b','#ff8d5a00')
  // Lake and broken moonlit reflections
  const lake=c.createLinearGradient(0,218,0,293);lake.addColorStop(0,'#eb856c');lake.addColorStop(.34,'#a1586a');lake.addColorStop(1,'#392943')
  rect(288,219,315,123,lake)
  for(let k=0;k<1050;k++){
    const x=290+rand()*315,y=219+rand()*90
    rect(x,y,2+rand()*15,1,Math.abs(x-465)<5+rand()*44?(rand()<.52?'#ffce85aa':'#ff925977'):'#391d481e')
  }
  const near=ridge([[0,197],[240,172],[315,187],[375,218],[402,241],[430,247],[446,267],[480,274],[541,223],[557,219],[592,175],[640,160]],'#292038','#693b57',1)
  for(let x=256;x<640;x+=1+round(rand()*2))pine(x,near[x]+5,6+rand()*22,'#292038')
  for(let x=608;x<652;x+=4)pine(x,175+rand()*43,32+rand()*77,'#1b1729','#3b273f')
  // Broken viaduct
  function fragment(x,y,w,h,color,edge){
    rect(x,y,w,h,color);rect(x-1,y,1,h,edge);rect(x-2,y-3,w+4,4,color);rect(x-2,y-3,w+4,1,edge)
    for(let i=0;i<h/5;i++)rect(x+rand()*w*.55,y+rand()*h,rand()*w*.3,2,'#1b162526')
  }
  fragment(358,168,9,62,'#392843','#b36a69');fragment(371,184,8,49,'#392843','#b36a69')
  fragment(350,180,5,32,'#392843','#875265')
  for(let i=0;i<3;i++)rect(358+4*i,160+i*3,3,9-i*2,'#392843')
  for(let x=379;x<408;x++)rect(x,196+Math.sin((x-379)*.117)*5,1,2,'#392843')
  for(let k=0;k<5;k++){
    const x=488+rand()*61,y=104+rand()*22
    line(x-3,y-1,x,y+1,'#533146');line(x,y+1,x+3,y-2,'#533146')
  }
  const cliff=profile([[0,230],[230,227],[330,251],[381,267],[398,290],[423,302],[451,338],[495,334],[504,298],[500+5,267],[515,264],[542,264],[580,254],[603,233],[640,209]],.68)
  for(let x=0;x<W;x++){
    const y=cliff[x]
    rect(x,y,1,H-y,'#12111f')
    if(x>480){
      rect(x,y,1,3+rand()*7,'#382031')
      rect(x,y,1,1+rand()*3,'#ac4e41')
      rect(x,y,1,1,'#ff9e5f')
      if(rand()<.73)line(x,y,x-2+rand()*6,y-rand()*6,'#e77744')
    }
  }
  for(let i=0;i<80;i++){
    const x=510+rand()*130,y=cliff[round(min(639,x))]+7+rand()*48,w=rand()*12,h=4+rand()*22
    rect(x,y,w,h,rand()>.5?'#201927':'#0f0f1c')
    if(rand()<.4)rect(x,y,w,1,'#442433')
  }
  for(const [x,y,w,h] of [[490,268,36,6],[494,274,28,6],[500,280,22,7],[501,287,21,8],[506,291,14,13]]){
    rect(x,y,w,h,'#221827');rect(x,y,2,h,'#673040');rect(x+2,y+2,w-3,h-1,'#151421')
  }
  rect(490,267,32,2,'#ff984d')
  for(let x=493;x<522;x++)rect(x,265,1,rand()*4,'#ae4932')
  for(let i=0;i<42;i++)rect(488+rand()*47,267-rand()*5,1+rand()*3,2,'#f58048')
  for(let x=280;x<424;x+=7)pine(x,cliff[x]+17,16+rand()*38,'#11111e')
  for(const [x,h] of [[590,59],[609,91],[632,142],[600,74],[646,168],[570,35]])pine(x,cliff[min(639,x)]+22,h,'#100f1b','#472536')
  fragment(572,224,9,28,'#171424','#783a42');fragment(584,206,12,51,'#171424','#783a42')
  // The traveler on the overlook, helmet, pack, coat and windblown scarf
  const sprite=[
   '      aaaaaa     ',
   '    afbbbbbba    ',
   '   afbbcccccca   ',
   '  aabcccccccba   ',
   '  affefffcccca   ',
   '  aeeefeeccccb   ',
   '  afeeeeecccba   ',
   '   affeecccbba   ',
   '    ddddddddaa   ',
   '   addorrddddd   ',
   '    bbccccccabbb ',
   '   afbccbcccaccca',
   '   abbbcccbcaccca',
   '  aabbbcccbcaccca',
   '  abbbcbbcccaaba ',
   '  abacccccccca   ',
   '  afaaccbccccca  ',
   '   abcccaabbcca  ',
   '    accca abccba ',
   '   accca  abccca ',
   '   accca   accca ',
   '  abccca   accca ',
   ' aaccca   abccca ',
   ' acccca   accccca']
  const colors={a:'#301c29',b:'#583043',c:'#171525',d:'#e6512b',o:'#ffae52',r:'#ff7131',f:'#ffb163',e:'#2e2033'}
  for(let i=0;i<sprite.length;i++)for(let j=0;j<sprite[i].length;j++){
    const k=sprite[i][j];if(colors[k])rect(514+2*j,216+2*i,2,2,colors[k])
  }
  for(let i=0;i<39;i++){
    const y=233-i*.32+Math.sin(i*.19)*3
    rect(537+i,y,1,5-i/12,'#ef4b24');rect(537+i,y,1,1,'#ff9b41')
    if(i<27)rect(537+i,y+5-i*.08,1,2,'#a42f30')
  }
  for(let i=0;i<58;i++){
    const x=349+rand()*254,y=219+rand()*107
    if(rand()>.2)rect(x,y,1,rand()*2+1,'#f29858')
    else {glow(x,y,7,'#ff872369','#ff842300');rect(x,y,2,2,'#ffd486')}
  }
  for(let i=0;i<4900;i++)rect(rand()*W,rand()*H,1,1,rand()>.5?'#ffe5cf08':'#1007120a')
})()
