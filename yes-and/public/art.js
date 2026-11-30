(() => {
  const ctx=document.querySelector('#coast').getContext('2d');
  let seed=1741;
  const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  function poly(points,color) {ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
  function line(points,c,w=1) {ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
  const dark='#314b44',green='#647a68',cream='#ececdb',red='#b96344';
  ctx.fillStyle='#e8ece2';ctx.fillRect(0,0,740,320);
  ctx.beginPath();ctx.arc(531,112,76,0,Math.PI*2);ctx.fillStyle='#d8a782';ctx.fill();
  for(let i=0;i<40;i++){const y=30+rand()*158,x=rand()*750;line([[x,y],[x+10+rand()*70,y]],'#b8c4b680',1.3);}
  poly([[0,214],[80,207],[131,211],[215,193],[248,197],[314,182],[350,175],[404,189],[462,202],[560,205],[740,189],[740,320],[0,320]],'#abb9a6');
  poly([[0,221],[190,213],[325,216],[473,206],[740,203],[740,320],[0,320]],green);
  for(let i=0;i<510;i++){const x=rand()*750,y=209+rand()*117,len=3+rand()*45;line([[x,y],[x+len*.45,y-1.2],[x+len,y]],rand()<.55?'#d4d9bf':'#405e52',.8+rand()*1.8);}
  const cliff=[[190,320],[238,306],[269,289],[308,283],[332,263],[359,259],[370,246],[418,236],[439,225],[477,220],[509,208],[559,207],[590,214],[628,207],[664,210],[740,187],[740,320]];
  poly(cliff,dark);ctx.save();ctx.clip();
  for(let i=0;i<520;i++){let x=210+rand()*560,y=198+rand()*135;line([[x,y],[x-5,y+4],[x-8-rand()*15,y+8+rand()*14]],rand()<.5?'#748671':'#a3ac8b',.65+rand());}ctx.restore();
  poly([[503,210],[515,95],[541,95],[555,211]],cream);
  poly([[510,151],[546,149],[550,176],[507,181]],red);
  poly([[535,95],[541,95],[555,211],[543,211]],'#394d4440');
  line([[503,210],[515,95],[541,95],[555,211]],dark,2.7);
  poly([[511,97],[510,91],[545,91],[544,98]],dark);
  poly([[516,90],[516,69],[540,69],[540,90]],'#efd09a');
  for(const x of [516,523,533,540])line([[x,68],[x,91]],dark,2.5);
  poly([[508,69],[528,54],[548,69]],dark);line([[528,56],[528,46]],dark,2);line([[505,86],[552,86]],dark,2);line([[505,93],[552,93]],dark,3);
  for(let x=505;x<=551;x+=8)line([[x,85],[x,93]],dark,1.5);
  for(const y of [112,139,183]){ctx.fillStyle=dark;ctx.fillRect(525,y,5,10);}
  poly([[553,210],[553,185],[588,185],[588,212]],'#d8d4bc');poly([[549,186],[561,173],[581,173],[593,186]],red);ctx.fillStyle=dark;ctx.fillRect(571,194,6,16);
  for(const [x,y,s] of [[400,69,8],[421,61,6],[363,82,5],[607,96,9],[630,86,6]])line([[x-s,y-3],[x,y],[x+s,y-4]],dark,2);
  for(let i=0;i<14500;i++){ctx.fillStyle=rand()<.5?'#263a3210':'#ffffea26';ctx.fillRect(rand()*740,rand()*320,1.5,1);}
  const fade=ctx.createLinearGradient(0,0,172,0);fade.addColorStop(0,'#e8ece2');fade.addColorStop(1,'#e8ece200');ctx.fillStyle=fade;ctx.fillRect(0,0,172,320);
})();
