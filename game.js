(() => {
'use strict';
const canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
const $=id=>document.getElementById(id);
const ui={mission:$('mission-title'),copy:$('mission-copy'),progress:$('mission-progress'),money:$('money'),clock:$('clock'),location:$('location'),interaction:$('interaction'),interactionText:$('interaction-text'),toast:$('toast'),phone:$('phone'),phoneLocation:$('phone-location'),mapDest:$('map-destination'),playerPin:document.querySelector('.map-player')};
const world={home:{x:0,y:0,name:'Vila do Sol'},school:{x:12,y:5,name:'Escola Municipal'},field:{x:23,y:-2,name:'Várzea do Jardim'},academy:{x:34,y:5,name:'Centro de Formação'},stadium:{x:47,y:-2,name:'Estádio Municipal'},market:{x:6,y:-6,name:'Mercadinho da Ana'}};
const player={x:0,y:1.5,vx:0,vy:0,dirX:1,dirY:0,bike:false,skill:0};
const ball={x:1.25,y:1.35,vx:0,vy:0,z:0,vz:0};
const state={started:false,stage:0,money:8,classes:0,goals:0,club:null,professional:false,teamsLeague:'brasil',clockMinutes:490,toastTimer:0,dayJobs:0,lastJob:0,worldTime:0};
const subjects=['Educação Física','Matemática','Português','Ciências','História','Geografia'];
const missions=[
 ['Primeiro toque','Converse com a bola na calçada. Seu sonho começa aqui.','Acerte a bola de chinelo'],
 ['Bora de bicicleta','Pegue a bicicleta encostada em casa e pedale até a escola.','Vá até a Escola Municipal'],
 ['Hora de estudar','Chegou a hora da aula. Entre na escola e complete as matérias de hoje.','Complete as aulas na escola'],
 ['Craque da várzea','A aula acabou! Vá para a várzea e marque 3 gols no campinho.','Marque 3 gols na várzea'],
 ['Uma chance na base','Seu talento chamou atenção! Visite o centro de formação e escolha uma equipe.','Vá até o centro de formação'],
 ['O primeiro contrato','A camisa está vestida. Siga até o estádio para dar o próximo passo.','Vá até o estádio'],
 ['O mundo é seu campo','Sua carreira profissional começou! Explore a cidade e escolha novos desafios.','Explore Campinas livremente']
];
const clubs=[{name:'Ponte Preta',tag:'Macaca · Campinas, SP',color:'#20242d',mark:'P'},{name:'Chapecoense',tag:'Verdão do Oeste · Chapecó, SC',color:'#359052',mark:'C'},{name:'Guarani',tag:'Bugre · Campinas, SP',color:'#26784a',mark:'G'}];
const teams={brasil:['Corinthians','Palmeiras','São Paulo','Santos','Ponte Preta','Guarani','Chapecoense','Flamengo','Fluminense','Vasco da Gama','Botafogo','Grêmio','Internacional','Cruzeiro','Atlético Mineiro','Bahia','Fortaleza','Athletico Paranaense','Sport Recife','Ceará','Coritiba','Goiás','América Mineiro','Red Bull Bragantino','Vitória','Juventude','Cuiabá','Mirassol','Novorizontino','Vila Nova','Atlético Goianiense','Avaí','Amazonas','Paysandu','CRB','Operário-PR','Ferroviária'],europa:['Real Madrid','Barcelona','Atlético de Madrid','Manchester City','Liverpool','Arsenal','Manchester United','Chelsea','Tottenham','Newcastle United','Aston Villa','Bayern de Munique','Borussia Dortmund','Bayer Leverkusen','RB Leipzig','Paris Saint-Germain','Olympique de Marseille','Lyon','Monaco','Juventus','Inter de Milão','Milan','Napoli','Roma','Lazio','Atalanta','Benfica','Porto','Sporting CP','Ajax','PSV Eindhoven','Feyenoord','Celtic','Rangers','Sevilla','Valencia','Real Betis','Villarreal','West Ham United','Everton','Nottingham Forest','Wolves','Fenerbahçe','Galatasaray','Olympiacos']};
let W=innerWidth,H=innerHeight,DPR=1,scale=24,cameraX=0,cameraY=0,last=0,keys={},touch={x:0,y:0},toastTimeout,nearby=null;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=Math.floor(W*DPR);canvas.height=Math.floor(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);scale=Math.min(28,Math.max(13,Math.min(W/30,H/20)));}
addEventListener('resize',resize);resize();
function project(x,y,z=0){return {x:W*.5+(x-cameraX-y+cameraY)*scale*.86,y:H*.53+((x-cameraX+y-cameraY)*scale*.43)-z*scale*.9};}
function polygon(points,fill,stroke=null,width=1){ctx.beginPath();points.forEach((p,i)=>{const q=project(p.x,p.y,p.z||0);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function lineWorld(a,b,color,width=1){const p=project(a.x,a.y),q=project(b.x,b.y);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function box(x,y,w,d,h,front,side,roof,roofStyle='gable'){
 const p0={x,y},p1={x:x+w,y},p2={x:x+w,y:y+d},p3={x,y:y+d};
 const p0h={...p0,z:h},p1h={...p1,z:h},p2h={...p2,z:h},p3h={...p3,z:h};
 polygon([p1,p2,p2h,p1h],side);polygon([p0,p1,p1h,p0h],front);
 if(roofStyle==='gable') {const peakA={x:x+w*.5,y,z:h+1.5},peakB={x:x+w*.5,y:y+d,z:h+1.5};polygon([p0h,p1h,peakA],front);polygon([p3h,p2h,peakB],side);polygon([p0h,p3h,peakB,peakA],roof);polygon([peakA,peakB,p2h,p1h],roof);}
 else polygon([p0h,p1h,p2h,p3h],roof);
 const door={x:x+w*.5,y:y+.002,z:h*.44},dp=project(door.x,door.y,door.z);ctx.fillStyle='#59483a';ctx.fillRect(dp.x-3,dp.y-6,6,12);
 for(let i=0;i<2;i++){const wp=project(x+w*(.23+.53*i),y+.005,h*.69);ctx.fillStyle='#b8d7ce';ctx.fillRect(wp.x-3,wp.y-4,6,6)}
}
function tree(x,y,size=1){const p=project(x,y);ctx.fillStyle='#324b37';ctx.beginPath();ctx.ellipse(p.x+2,p.y+4,scale*.37*size,scale*.17*size,.15,0,Math.PI*2);ctx.fill();ctx.fillStyle='#785642';ctx.fillRect(p.x-scale*.08*size,p.y-scale*.48*size,scale*.16*size,scale*.55*size);ctx.fillStyle='#3e754b';ctx.beginPath();ctx.arc(p.x,p.y-scale*.68*size,scale*.4*size,0,Math.PI*2);ctx.fill();ctx.fillStyle='#578858';ctx.beginPath();ctx.arc(p.x-scale*.15*size,p.y-scale*.75*size,scale*.25*size,0,Math.PI*2);ctx.fill()}
function drawGround(){ctx.fillStyle='#9bb78e';ctx.fillRect(0,0,W,H);const ox=Math.floor(cameraX/4)*4,oy=Math.floor(cameraY/4)*4;
 for(let x=ox-40;x<ox+45;x+=4)for(let y=oy-40;y<oy+45;y+=4){const c=((Math.floor(x/4)+Math.floor(y/4))&1)?'#a4bf94':'#9db98e';polygon([{x,y},{x:x+4,y},{x:x+4,y:y+4},{x,y:y+4}],c)}
 // Winding paths link Gabriel's neighborhood, school, field and stadium.
 const routes=[['home','school'],['school','field'],['field','academy'],['academy','stadium']];
 for(const [a,b] of routes){const A=world[a],B=world[b],dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy),nx=-dy/len*.64,ny=dx/len*.64;polygon([{x:A.x+nx,y:A.y+ny},{x:B.x+nx,y:B.y+ny},{x:B.x-nx,y:B.y-ny},{x:A.x-nx,y:A.y-ny}],'#d7c9a8');lineWorld(A,B,'#e6dcc1',scale*.03)}
 // sidewalk and small lots around home
 polygon([{x:-4,y:-3},{x:4,y:-3},{x:4,y:3},{x:-4,y:3}],'#b6c798');
}
function drawBuildings(){
 // small Campinas neighborhood houses, ordered loosely behind the player
 box(-3.2,-4.7,3.8,2.8,2.5,'#e7d2ab','#c9ae83','#b85642');box(2.4,-5.7,3.4,2.8,2.7,'#f1dfbf','#cdb990','#4f7d68');
 box(-3.6,1.9,3.7,2.8,2.6,'#e6c6a9','#c9a181','#bd6049');box(2.8,2.8,3.5,2.8,2.4,'#e9dfbd','#c7b994','#c4664a');
 // school grounds and school building
 polygon([{x:9,y:2},{x:16,y:2},{x:16,y:8},{x:9,y:8}],'#b8c995');
 box(10.3,3.0,4.6,3.1,2.6,'#f2dfb6','#cdb98c','#527f70');
 // market and academy/stadium buildings
 box(6.7,-8.4,3.3,2.1,2.1,'#eadbb5','#c6b28b','#d36e49');
 box(32,3.3,5.2,3.4,3,'#ecddba','#c5b693','#436c5b');
 box(45,0,6.6,4.5,5,'#d9e1d3','#aebdb1','#e6e1d0','flat');
 for(let i=0;i<4;i++){const p=project(46+i*1.35,4.51,2.1);ctx.fillStyle='#294c43';ctx.fillRect(p.x-5,p.y-5,10,14)}
 // Trees in lots, cast pleasantly graphic shadows.
 [[-5,-2.5,.9],[6,-3,1],[8,1,.75],[8,7,.8],[16,8,.95],[19,-5,.9],[27,2,.8],[37,1,1],[42,7,.85],[52,-2,.8],[51,6,1],[-5,6,.85]].forEach(t=>tree(...t));
}
function drawField(){const x=world.field.x,y=world.field.y;polygon([{x:x-5.3,y:y-3.8},{x:x+5.3,y:y-3.8},{x:x+5.3,y:y+3.8},{x:x-5.3,y:y+3.8}],'#4f965c','#e9edcf',1.5);
 const l=x-4.9,r=x+4.9,t=y-3.4,b=y+3.4;lineWorld({x:(l+r)/2,y:t},{x:(l+r)/2,y:b},'#dcebc9',1);lineWorld({x:l,y:t},{x:r,y:t},'#dcebc9',1);lineWorld({x:l,y:b},{x:r,y:b},'#dcebc9',1);lineWorld({x:l,y:t},{x:l,y:b},'#dcebc9',1);lineWorld({x:r,y:t},{x:r,y:b},'#dcebc9',1);
 const c=project(x,y);ctx.strokeStyle='#e3edcc';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(c.x,c.y,scale*.85,scale*.43,0,0,Math.PI*2);ctx.stroke();
 // goals at the far and near end
 for(const gy of [y-3.8,y+3.8]){const a=project(x-1,gy,.45),b1=project(x+1,gy,.45);ctx.strokeStyle='#fff9e6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b1.x,b1.y);ctx.lineTo(b1.x,b1.y-scale*.42);ctx.lineTo(a.x,a.y-scale*.42);ctx.closePath();ctx.stroke()}
}
function drawBike(){const p=project(world.home.x+1.7,world.home.y+1.2);ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle='#394e48';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(-7,1,5,3,0,0,Math.PI*2);ctx.ellipse(8,1,5,3,0,0,Math.PI*2);ctx.moveTo(-7,1);ctx.lineTo(-2,-6);ctx.lineTo(1,1);ctx.lineTo(-7,1);ctx.lineTo(8,1);ctx.lineTo(2,-7);ctx.lineTo(1,1);ctx.moveTo(-2,-6);ctx.lineTo(2,-7);ctx.stroke();ctx.restore()}
function drawBall(){const p=project(ball.x,ball.y,ball.z);ctx.fillStyle='#1b332f44';ctx.beginPath();ctx.ellipse(p.x,p.y+3,scale*.2,scale*.09,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff4db';ctx.strokeStyle='#31433b';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y-scale*.13,scale*.18,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#30433b';ctx.beginPath();ctx.arc(p.x,p.y-scale*.13,scale*.055,0,Math.PI*2);ctx.fill()}
function drawPlayer(){const p=project(player.x,player.y);ctx.fillStyle='#213b3040';ctx.beginPath();ctx.ellipse(p.x,p.y+5,scale*.32,scale*.14,0,0,Math.PI*2);ctx.fill();
 if(player.bike){ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle='#e4dfc9';ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(-scale*.25,scale*.03,scale*.19,scale*.13,0,0,Math.PI*2);ctx.ellipse(scale*.28,scale*.03,scale*.19,scale*.13,0,0,Math.PI*2);ctx.moveTo(-scale*.25,0);ctx.lineTo(-scale*.02,-scale*.25);ctx.lineTo(scale*.1,0);ctx.lineTo(-scale*.25,0);ctx.lineTo(scale*.28,0);ctx.lineTo(scale*.11,-scale*.27);ctx.stroke();ctx.fillStyle='#355d46';ctx.beginPath();ctx.arc(0,-scale*.37,scale*.16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#dca36f';ctx.beginPath();ctx.arc(0,-scale*.64,scale*.14,0,Math.PI*2);ctx.fill();ctx.fillStyle='#47362d';ctx.beginPath();ctx.arc(-scale*.02,-scale*.69,scale*.145,Math.PI,Math.PI*2);ctx.fill();ctx.restore();return}
 ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#e8f0e2';ctx.beginPath();ctx.ellipse(-scale*.12,0,scale*.13,scale*.27,-.16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#171f20';ctx.fillRect(-scale*.24,scale*.17,scale*.24,scale*.08);ctx.fillStyle='#e4b487';ctx.beginPath();ctx.arc(-scale*.06,-scale*.31,scale*.16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#3b3028';ctx.beginPath();ctx.arc(-scale*.08,-scale*.36,scale*.16,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle='#e5c746';ctx.fillRect(-scale*.25,-scale*.08,scale*.26,scale*.19);ctx.fillStyle='#fff2dd';ctx.fillRect(-scale*.19,scale*.18,scale*.1,scale*.05);ctx.fillRect(-scale*.02,scale*.18,scale*.1,scale*.05);ctx.restore()}
function drawWorld(){drawGround();drawBuildings();drawField();drawBike();drawBall();drawPlayer();
 // location labels float above landmarks
 const labels=[['home','CASA DO GABRIEL'],['school','ESCOLA MUNICIPAL'],['field','CAMPINHO DA VÁRZEA'],['academy','CENTRO DE FORMAÇÃO'],['stadium','ESTÁDIO MUNICIPAL'],['market','MERCADINHO DA ANA']];
 for(const [key,label] of labels){const o=world[key],p=project(o.x,o.y,3.8);if(Math.abs(p.x-W/2)<W*.75&&Math.abs(p.y-H/2)<H*.75){ctx.font='700 9px DM Sans, sans-serif';const tw=ctx.measureText(label).width;ctx.fillStyle='#17322ed9';roundRect(p.x-tw/2-8,p.y-10,tw+16,20,7);ctx.fill();ctx.fillStyle='#fff7e6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,p.x,p.y)}}
}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function currentLocation(){let nearest=Object.entries(world).map(([id,o])=>({id,...o,d:Math.hypot(player.x-o.x,player.y-o.y)})).sort((a,b)=>a.d-b.d)[0];return nearest.d<7?nearest.name:'Estrada da Vila'}
function updateHud(){ui.location.textContent=currentLocation();ui.phoneLocation.textContent=currentLocation();ui.money.textContent='R$ '+state.money;document.getElementById('phone-skills').textContent=player.skill;document.getElementById('phone-level').textContent=state.professional?'Profissional':state.stage>=4?'17 anos':'8 anos';
 const m=missions[state.stage];ui.mission.textContent=m[0];ui.copy.textContent=state.stage===2?`Aula ${Math.min(state.classes+1,6)} de 6: ${subjects[Math.min(state.classes,5)]}. Vá até a escola e aperte E.`:state.stage===3?`Gols: ${state.goals} de 3. Chegue perto da bola e aperte espaço.`:m[1];const p=state.stage===2?state.classes/6:state.stage===3?state.goals/3:state.stage>=6?1:state.stage/6;ui.progress.style.width=Math.max(7,p*100)+'%';ui.mapDest.textContent=state.stage===0?'⚽ chute a bola':state.stage===1||state.stage===2?'→ Escola Municipal':state.stage===3?'→ Campinho da várzea':state.stage===4?'→ Centro de formação':state.stage===5?'→ Estádio Municipal':'✦ Explore a cidade';
 const pinX=Math.max(9,Math.min(89,31+(player.x-player.y)*2.1)),pinY=Math.max(12,Math.min(75,58+(player.x+player.y)*1.3));ui.playerPin.style.left=pinX+'%';ui.playerPin.style.top=pinY+'%';
 const totalMinutes=Math.floor(state.clockMinutes),h=Math.floor(totalMinutes/60)%24,mn=totalMinutes%60,clock=`${String(h).padStart(2,'0')}:${String(mn).padStart(2,'0')}`;ui.clock.textContent=clock;document.querySelector('.phone-top span').textContent=clock;
}
function notify(text){ui.toast.textContent=text;ui.toast.classList.remove('hidden');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>ui.toast.classList.add('hidden'),2500)}
function targetPoint(){return state.stage===1||state.stage===2?world.school:state.stage===3?world.field:state.stage===4?world.academy:state.stage===5?world.stadium:world.home}
function setStage(n){state.stage=n;updateHud();if(n===4){state.clockMinutes=17*60;player.x=world.field.x;player.y=world.field.y+6;notify('Um olheiro quer conversar com você! Vá até o Centro de Formação.')}else if(n===5){state.professional=true;state.clockMinutes=19*60;player.x=world.academy.x+2;player.y=world.academy.y+7;showPro();notify('Contrato assinado! Sua jornada profissional começou.')}else if(n===6){state.clockMinutes=9*60;}}
function nearestInteraction(){let candidates=[];if(state.stage===0&&Math.hypot(player.x-ball.x,player.y-ball.y)<2.4)candidates.push({type:'ball',text:'Chutar a bola de chinelo'});
 if(state.stage===1&&Math.hypot(player.x-world.home.x-1.7,player.y-world.home.y-1.2)<3)candidates.push({type:'bike',text:player.bike?'Descer da bicicleta':'Pegar a bicicleta'});
 if((state.stage===2)&&Math.hypot(player.x-world.school.x,player.y-world.school.y)<5)candidates.push({type:'school',text:state.classes<6?'Assistir aula de '+subjects[state.classes]:'Terminar o dia na escola'});
 if(state.stage===3&&Math.hypot(player.x-world.field.x,player.y-world.field.y)<6)candidates.push({type:'field',text:'Treinar na várzea · chute para marcar'});
 if(state.stage===4&&Math.hypot(player.x-world.academy.x,player.y-world.academy.y)<6)candidates.push({type:'academy',text:'Conversar com o olheiro'});
 if(state.stage===5&&Math.hypot(player.x-world.stadium.x,player.y-world.stadium.y)<8)candidates.push({type:'stadium',text:'Entrar no estádio'});
 if(state.dayJobs<3&&Math.hypot(player.x-world.market.x,player.y-world.market.y)<3.4)candidates.push({type:'job',text:'Fazer entrega do mercadinho · ganhar R$ 5'});
 return candidates[0]||null}
function interact(){const a=nearby||nearestInteraction();if(!a){notify('Explore o bairro e siga o destino no mapa!');return}
 switch(a.type){case'ball':ball.vx=player.dirX*5.2;ball.vy=player.dirY*5.2;state.stage=1;player.skill++;notify('Que chute! +1 habilidade. Pegue a bicicleta e vá para a escola.');break;
 case'bike':player.bike=!player.bike;player.vx=player.vy=0;notify(player.bike?'Bicicleta pronta! Pedale até a escola.':'Você desceu da bicicleta.');break;
 case'school':if(state.classes<6){const subject=subjects[state.classes];state.classes++;state.money+=2;player.skill++;notify(`Aula de ${subject} concluída! +R$ 2 · ${state.classes}/6 matérias`);if(state.classes===6){state.clockMinutes=16*60;setStage(3);notify('Aulas concluídas! Agora é hora de jogar na várzea.')}}else notify('Todas as aulas de hoje foram concluídas!');break;
 case'field':notify('A bola está no campinho. Chegue perto e aperte ESPAÇO para chutar no gol!');break;
 case'academy':$('club-modal').classList.remove('hidden');break;
 case'stadium':showPro();break;
 case'job':state.dayJobs++;state.money+=5;state.clockMinutes+=15;notify(`Entrega feita! +R$ 5 · ${3-state.dayJobs} bicos disponíveis hoje.`);break;}
 updateHud()}
function kick(){if(state.stage===0){if(Math.hypot(player.x-ball.x,player.y-ball.y)<3){interact();return}notify('Chegue perto da bola para chutar.');return}
 if(state.stage===3){if(Math.hypot(player.x-ball.x,player.y-ball.y)<3.3){const goalY=ball.y<world.field.y?world.field.y+3.8:world.field.y-3.8;ball.vx=(world.field.x-ball.x)*.46;ball.vy=(goalY-ball.y)*.46;state.goals++;player.skill++;state.money+=1;notify(`GOOOL! ${state.goals}/3 · +R$ 1`);if(state.goals>=3){state.clockMinutes=17*60;setStage(4)}else setTimeout(()=>{if(state.stage===3){ball.x=world.field.x;ball.y=world.field.y+2.7;ball.vx=ball.vy=0}},900);updateHud()}else notify('Aproxime-se da bola no campinho para chutar!');return}
 if(Math.hypot(player.x-ball.x,player.y-ball.y)<2.7){ball.vx=player.dirX*5;ball.vy=player.dirY*5;notify('Belo chute!')}else notify('A bola está longe. Explore e chegue pertinho!')}
function showPro(){document.getElementById('pro-copy').textContent=state.club?`Depois de brilhar no ${state.club}, Gabriel deu o grande salto. Escolha um time dos campeonatos do Brasil ou da Europa para sonhar ainda mais alto.`:'Escolha um time dos campeonatos do Brasil ou da Europa para acompanhar sua carreira.';renderTeams(state.teamsLeague);$('pro-modal').classList.remove('hidden')}
function renderTeams(league){state.teamsLeague=league;document.querySelectorAll('.league-tab').forEach(b=>b.classList.toggle('active',b.dataset.league===league));$('team-list').innerHTML=teams[league].map(t=>`<span class="team-chip">${t}</span>`).join('')}
function chooseClub(club){state.club=club.name;state.money+=20;player.skill+=5;$('club-modal').classList.add('hidden');setStage(5);notify(`Gabriel assinou com ${club.name}! +R$ 20 de bônus.`);}
function update(dt){if(!state.started)return;state.worldTime+=dt;state.clockMinutes+=dt*1.6;
 let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+touch.x,dy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+touch.y;const len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len}
 const speed=player.bike?8:4.2;if(len>.05){player.vx=dx*speed;player.vy=dy*speed;player.dirX=dx;player.dirY=dy}else{player.vx*=Math.pow(.001,dt);player.vy*=Math.pow(.001,dt)}player.x+=player.vx*dt;player.y+=player.vy*dt;
 // A gentle speed limit keeps the open world within the playable map.
 player.x=Math.max(-9,Math.min(56,player.x));player.y=Math.max(-15,Math.min(17,player.y));
 ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.vx*=Math.pow(.12,dt);ball.vy*=Math.pow(.12,dt);if(Math.hypot(ball.vx,ball.vy)<.12){ball.vx=ball.vy=0}
 if(state.stage===1&&Math.hypot(player.x-world.school.x,player.y-world.school.y)<5){setStage(2);notify('Você chegou à escola! As aulas já vão começar.')}
 if(state.stage===3&&Math.hypot(ball.x-world.field.x,ball.y-world.field.y)>5){ball.x=world.field.x;ball.y=world.field.y+2.7;ball.vx=ball.vy=0}
 cameraX+=(player.x-cameraX)*Math.min(1,dt*4);cameraY+=(player.y-cameraY)*Math.min(1,dt*4);nearby=nearestInteraction();if(nearby){ui.interactionText.textContent=nearby.text;ui.interaction.classList.remove('hidden')}else ui.interaction.classList.add('hidden');updateHud()}
function frame(t){const dt=Math.min(.04,(t-last)/1000||0);last=t;update(dt);drawWorld();requestAnimationFrame(frame)}requestAnimationFrame(frame);
$('start-game').addEventListener('click',()=>{$('story-modal').classList.add('hidden');state.started=true;notify('A bola está ali na calçada. Vamos, Gabriel!')});
document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(e.code==='KeyE'||e.code==='Enter')interact();if(e.code==='Space')kick();if(e.code==='Escape'){ui.phone.classList.add('hidden');$('club-modal').classList.add('hidden');$('pro-modal').classList.add('hidden')}});
document.addEventListener('keyup',e=>{keys[e.code]=false});
$('phone-toggle').addEventListener('click',()=>ui.phone.classList.toggle('hidden'));$('close-phone').addEventListener('click',()=>ui.phone.classList.add('hidden'));
$('club-close').addEventListener('click',()=>$('club-modal').classList.add('hidden'));$('club-options').innerHTML=clubs.map((c,i)=>`<button class="club-option" data-club="${i}"><span class="club-crest" style="background:${c.color}">${c.mark}</span><span><b>${c.name}</b><small>${c.tag}</small></span><span>→</span></button>`).join('');document.querySelectorAll('.club-option').forEach(button=>button.addEventListener('click',()=>chooseClub(clubs[Number(button.dataset.club)])));
document.querySelectorAll('.league-tab').forEach(button=>button.addEventListener('click',()=>renderTeams(button.dataset.league)));$('pro-close').addEventListener('click',()=>{$('pro-modal').classList.add('hidden');if(state.stage===5){setStage(6);notify('Bem-vindo ao futebol profissional! Campinas é toda sua.')}});
$('touch-kick').addEventListener('pointerdown',e=>{e.preventDefault();kick()});$('touch-use').addEventListener('pointerdown',e=>{e.preventDefault();interact()});
const directionValues={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};document.querySelectorAll('[data-dir]').forEach(button=>{const set=(v,e)=>{e.preventDefault();touch.x=v[0];touch.y=v[1]};button.addEventListener('pointerdown',e=>{button.setPointerCapture(e.pointerId);set(directionValues[button.dataset.dir],e)});button.addEventListener('pointerup',e=>{touch.x=touch.y=0;e.preventDefault()});button.addEventListener('pointercancel',()=>{touch.x=touch.y=0})});
renderTeams('brasil');updateHud();
})();
