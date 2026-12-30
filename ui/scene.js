const examples = [
  ["赤日远山","layered mountain ranges, vermilion sun, snow-capped peak, tranquil lake, pine trees, flying cranes, Japanese woodblock print, warm ivory and deep teal, fine grain, panoramic landscape"],
  ["雾海月明","moonlit mountains, drifting mist, pine forest, luminous silver moon, blue hour, quiet lake, cinematic atmospheric landscape, intricate illustration"],
  ["樱色清晨","pink dawn above a lake, mountains, peach sky, delicate morning haze, soft pink and violet palette, watercolor illustration, peaceful scenery"],
  ["青岚松影","jade mountains, evergreen pine trees, golden sunrise reflected on a misty lake, birds, Chinese landscape painting, delicate ink texture"]
];
function landscape(i=0,small=false){
 const [sky,light,sun,far,mid,dark,ink,water] = [
  ['#efdfc4','#fff5d9','#eb5029','#d9a37a','#81918a','#325459','#112d32','#a5b6a7'],
  ['#263959','#b2ced6','#fff2cb','#7291ac','#435e80','#283f63','#0c1f33','#6087a5'],
  ['#ecadac','#ffe6ca','#fff5c7','#dc9091','#b67583','#765878','#3e3757','#f0adb2'],
  ['#9cc5bb','#ffefba','#ffa83c','#c8bd87','#659785','#235e59','#102e35','#82b3a4']
 ][i%4];
 let seed=231+i*527;const r=()=> (seed=seed*16807%2147483647)/2147483647;
 const path=(d,c,op=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+op+'"/>';
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset=".64" stop-color="'+light+'"/></linearGradient><linearGradient id="w" x2="0" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+water+'"/></linearGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter></defs><rect width="1200" height="900" fill="url(#s)"/>';
 let sx=[820,370,700,490][i%4],sy=[259,209,250,330][i%4];
 svg+='<circle cx="'+sx+'" cy="'+sy+'" r="135" fill="'+sun+'"/>';
 for(let k=0;k<23;k++){
  let x=r()*1500-220,y=120+r()*350,w=100+r()*490;
  svg+=path('M'+x+' '+y+'q'+w*.4+' -'+(r()*23)+' '+w+' -3l-'+(w*.5)+' 4z',light,.25+r()*.45);
 }
 function ridge(x,y,x2,y2,amp,depth){
  if(depth<=0)return 'L'+Math.round(x2)+' '+Math.round(y2);
  let u=(x+x2)/2,v=(y+y2)/2+(r()-.5)*amp;
  return ridge(x,y,u,v,amp*.6,depth-1)+ridge(u,v,x2,y2,amp*.6,depth-1)
 }
 function hills(pts,c,amp=68,b=620,opacity=1){
  let d='M'+pts[0].join(' ');
  for(let j=1;j<pts.length;j++) d+=ridge(...pts[j-1],...pts[j],amp,small?4:7);
  svg+=path(d+'V'+b+'H'+pts[0][0]+'Z',c,opacity);
 }
 hills([[0,320],[154,384],[276,338],[520,490],[690,450],[821,369],[900,395],[1090,300],[1200,355]],far,100,610,.68)
 const mx=[504,700,405,730][i%4],my=[225,293,320,200][i%4];
 hills([[mx-570,550],[mx-290,439],[mx-123,my+98],[mx-37,my+4],[mx+31,my],[mx+145,my+115],[mx+322,460],[mx+595,570]],mid,25);
 svg+=path('M'+(mx-37)+' '+(my+3)+'l68 -5 115 118 65 33 -161 -59 63 68 -109 -79 -84 78 48 -79 -134 87 60 -65z',light,.94);
 for(let k=0;k<63;k++){
  let a=r()*84-43,d=a*2+(r()-.5)*90;
  svg+=path('M'+(mx+a)+' '+(my+8+r()*65)+'l'+d+' '+(40+r()*105)+' '+(-d*.91)+' -'+(40+r()*76)+'z',r()>.4?mid:light,.6);
 }
 hills([[0,311],[249,469],[371,443],[655,553],[900,444],[995,453],[1200,365]],dark,76,618,.62);
 hills([[0,423],[180,462],[455,565],[545,598],[775,575],[900,515],[1040,476],[1200,415]],dark,46);
 svg+='<path fill="url(#w)" d="M0 601H1200V900H0Z"/>';
 for(let k=0;k<(small?90:560);k++){
  let y=601+r()*299,x=r()*1300-90,w=r()*135,h=r()*(y-560)*.013;
  svg+=path('M'+x+' '+y+'l'+w+' '+h+'h-'+w*.7+'z',Math.abs(x-sx)<90?sun:r()>.6?dark:light,r()*.56);
 }
 function pine(x,y,h,c){
  let d='M'+x+' '+(y-h)+'l'+h*.024+' '+h+'h-'+h*.048+'z';
  for(let j=0;j<11;j++){
   let w=h*(j+3)*.012*(.6+r()*.66);
   d+='M'+x+' '+(y-h+h*.066*j)+'l-'+w+' '+h*.23+' '+w+' -'+h*.042+' '+w*1.1+' '+h*.032+'z';
  }
  svg+=path(d,c);
 }
 for(let side=0;side<2;side++){
  svg+='<g transform="'+(side?'translate(1200 0) scale(-1 1)':'')+'">';
  let width=side?373:531;
  hills([[0,484],[width*.43,537],[width,632]],ink,22,638);
  for(let k=0;k<(small?30:190);k++){let t=r();pine(t*width,518+118*t,(1-t*.84)*(30+r()*113),ink)}
  hills([[0,side?785:680],[width*.59,824],[width*1.33,918]],ink,45,950);
  for(let k=0;k<(small?10:68);k++){let t=r();pine(t*width, (side?809:698)+(side?97:206)*t,(1-t*.85)*(35+r()*(side?163:300)),ink)}
  svg+='</g>';
 }
 for(let k=0;k<9;k++)svg+='<path transform="translate('+(320+r()*270)+' '+(97+r()*104)+') scale('+(r()*.65+.35)+')" fill="'+ink+'" d="M-23 -9Q-8 -8 0 0Q8 -12 23 -15Q8 -8 1 5Q-6 -4 -23 -9"/>';
 svg+=path('M661 698h91l-14 7h-64z M704 698v-78l2 78z M702 626l-37 62 37 2z M709 644l26 43 -26 3z',ink);
 if(!small)svg+='<rect width="100%" height="100%" filter="url(#grain)" opacity=".16" style="mix-blend-mode:multiply"/>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg+'</svg>');
}
