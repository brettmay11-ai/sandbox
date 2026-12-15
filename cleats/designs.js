export const designs=[
['Maya R.','Dallas Cowboys','dal','Ocean conservation','WAVES','#0746ae','#00cbd6','#fff4bb','I drew waves because I love the ocean. I want to keep plastic out of the water so sea turtles have a safe place to swim.'],
['Jalen T.','Kansas City Chiefs','kc','Food security','GIVE','#be1237','#ff9f00','#fff2b7','Sharing lunch can brighten someone’s whole day. I want every kid to have breakfast before school.'],
['Sofia L.','Philadelphia Eagles','phi','Kindness','KIND','#006453','#50c895','#eaffca','My hearts remind me to invite someone new to sit with us at lunch. Nobody should have to sit alone.'],
['Noah B.','Minnesota Vikings','min','Youth sports','PLAY','#5626a5','#b484ff','#ffe042','Lightning is how I feel when I run. I want every kid to have shoes and a team to play on.'],
['Ella J.','Miami Dolphins','mia','Ocean conservation','OCEAN','#008797','#26dace','#ff763b','I drew the water at my favorite beach. Picking up trash on the sand helps keep it out of the waves.'],
['Liam K.','Detroit Lions','det','Youth sports','TEAM','#005192','#2ba3ff','#e9f4ff','My team gets excited when someone scores their first goal. I want more kids to get that chance.'],
['Avery S.','San Francisco 49ers','sf','Kindness','LOVE','#ad1647','#ff7e9c','#fff0b1','Each heart is for someone who helped me when I was new. Now it’s my turn to help.'],
['Miles D.','Denver Broncos','den','Food security','SHARE','#152959','#ff692e','#ffdc58','I want to help families get enough food, even when school is out.']
].map(([name,team,id,cause,word,a,b,c,story],i)=>({name,team,id,cause,word,a,b,c,story,room:['May','Jenkins','McCullough'][i%3],i}))
export function art({a,b,c,word,i}){
 const el=document.createElement('canvas');el.width=2048;el.height=1024
 const g=el.getContext('2d'),grad=g.createLinearGradient(350,250,1250,970)
 let seed=43,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 grad.addColorStop(0,a);grad.addColorStop(1,b);g.fillStyle=grad;g.fillRect(0,0,2048,1024)
 function stroke(col,w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 g.lineJoin=g.lineCap='round'
 for(let j=0;j<15;j++){
  g.beginPath();let y=280+j*59;g.moveTo(-20,y)
  for(let x=0;x<=2300;x+=340){
   if(i%2)g.lineTo(x+265,y-90),g.lineTo(x+180,y+20),g.lineTo(x+340,y)
   else g.bezierCurveTo(x+170,y-155,x+210,y+140,x+340,y)
  }
  stroke([b,a,'#ffffff',c,b,a,b][j%7],j%3===0?21:8)
 }
 for(let j=0;j<45;j++){g.fillStyle=j%2?c:'#fff';g.beginPath();g.arc(rand()*2048,310+rand()*650,rand()*9+2,0,7);g.fill()}
 function mark(x,y,r){
  g.save();g.translate(x,y);g.scale(r,r);g.beginPath()
  if(i%4===2){g.moveTo(0,1);g.bezierCurveTo(-2,-.5,-.65,-1.55,0,-.5);g.bezierCurveTo(.65,-1.55,2,-.5,0,1)}
  else if(i%4===3){for(let [u,v] of [[0,-1],[.85,-1],[.2,-.1],[.65,-.1],[-.6,1.2],[-.12,.2],[-.7,.2]])g.lineTo(u,v)}
  else for(let k=0;k<10;k++){let t=k*Math.PI/5,l=k%2?.52:1;g.lineTo(Math.sin(t)*l,-Math.cos(t)*l)}
  g.closePath();stroke(a,.19);g.fillStyle=c;g.fill();stroke('#fff',.045);g.restore()
 }
 mark(330,530,124);mark(1440,781,82);mark(1630,838,48);mark(537,388,45)
 g.save();g.translate(884,676);g.rotate(.155);g.font='italic 900 201px Arial';g.textAlign='center'
 g.strokeStyle=a;g.lineWidth=65;g.strokeText(word,0,0,680);g.fillStyle=c;g.fillText(word,6,14,680);g.fillStyle='#fff';g.fillText(word,0,0,680);g.restore()
 g.globalAlpha=.085
 for(let j=0;j<16000;j++){let x=rand()*2048,y=rand()*1024;g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*40,y-25);stroke(rand()<.5?'white':'#171731',rand()*3)}
 return el
}
