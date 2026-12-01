const partyGames=[
 {title:'El impostor',meta:'Deducción · 3 a 10 personas',icon:'?',rules:'Una persona desconoce la palabra. Den pistas en voz alta, escuchen quién improvisa y voten.'},
 {title:'Teléfono descompuesto',meta:'Susurros · 3 a 10 personas',icon:'☎',rules:'La primera persona lee una frase y la susurra una sola vez. Descubran cuánto cambia al recorrer el grupo.'},
 {title:'Tres en veinte',meta:'Rapidez · 2 a 10 personas',icon:'20',rules:'Cada persona tiene veinte segundos para decir tres ejemplos de su categoría. El grupo valida la respuesta.'}
];
const secrets=['Sombrilla','Palomitas','Ascensor','Semáforo','Cafetera','Bicicleta','Piñata','Micrófono','Maleta','Girasol','Proyector','Cometa'];
const messages=['La cafetera del martes solo prepara chocolate cuando nadie la mira.','Sofía guardó tres cucharitas en la maceta de la sala verde.','El jueves llevaremos panqué al picnic aunque llueva confeti.','Un pingüino con corbata pidió vacaciones para aprender a bailar.','Alguien dejó una nota morada debajo del último plato amarillo.','La reunión de las once terminó con un concurso de imitaciones.'];
const categories=['cosas que hacen ruido en una oficina','sabores que combinan con café','objetos que caben en una taza','razones para celebrar un viernes','cosas que llevarías a una isla','cosas que se pueden compartir','animales que serían malos recepcionistas','cosas que huelen a vacaciones','objetos que encontrarías en una cocina','lugares donde cuesta hablar bajito','cosas amarillas','cosas que tienen ruedas'];
const pick=list=>list[Math.floor(Math.random()*list.length)];
const action=(label,id)=>'<button class="btn" data-party="'+id+'">'+label+'</button>';
function gameMenu(){return '<div class="games">'+partyGames.map((g,i)=>'<button class="game g'+i+'" data-open-game="'+i+'"><small>'+g.meta+'</small><i aria-hidden="true">'+g.icon+'</i><b>'+g.title+'</b></button>').join('')+'</div>'}
function games(){return head('Juegos para la pausa','Siéntense en círculo y numérense en orden. Un solo celular lleva la partida mientras ustedes juegan en voz alta.')+gameMenu()}
let round=null,clock=null;
function clearClock(){clearInterval(clock);clock=null}
function stage(t,html){show('<section class="stage">'+tag(partyGames[round.type].title)+'<h2>'+t+'</h2>'+html+'</section>')}
function setup(i){clearClock();round={type:i,turn:1,score:0,used:[]};const minimum=i===2?2:3;let options='';for(let n=minimum;n<=10;n++)options+='<option '+(n===4?'selected':'')+'>'+n+'</option>';stage('Preparen la ronda','<p>'+partyGames[i].rules+'</p><label for="people">Personas que juegan</label><select id="people">'+options+'</select>'+action('Empezar ronda','start'))}
function conceal(){stage('Celular para la persona '+round.turn,'<p>Solo esta persona debe mirar la pantalla.</p>'+action('Ver mi papel','role'))}
function phonePass(){stage('Persona '+round.turn+' de '+round.n,'<p>Escucha el mensaje de la persona anterior. '+(round.turn<round.n?'Susúrralo a quien sigue y pásale el celular.':'Di en voz alta lo que entendiste.')+'</p>'+action(round.turn<round.n?'Ya lo transmití':'Comparar frases',round.turn<round.n?'pass':'compare'))}
function speedReady(){stage('Turno de la persona '+round.turn,'<p>Al empezar aparecerá tu categoría. Di tres respuestas distintas antes de que termine el tiempo.</p>'+action('Iniciar mis 20 segundos','timer'))}
function speedJudge(){clearClock();stage('¿Dijo tres respuestas a tiempo?','<p>Categoría: '+round.category+'. El grupo decide si las tres cuentan.</p>'+action('Sí, punto conseguido','yes')+action('Sin punto','no'))}
function result(t,html){stage(t,html+action('Jugar otra ronda','again')+' <button class="textbtn" data-party="exit">Cerrar juego</button>')}
function partyStep(a){
 const r=round;if(!r)return;
 if(a==='start'){r.n=Number($('people').value);if(r.type===0){r.secret=pick(secrets);r.spy=1+Math.floor(Math.random()*r.n);conceal()}else if(r.type===1){r.message=pick(messages);stage('Solo mira la persona 1','<p>El resto del grupo aparta la vista.</p>'+action('Leer la frase','phrase'))}else speedReady()}
 if(a==='role'){stage('Tu papel secreto',r.turn===r.spy?'<strong>Eres el impostor</strong><p>Escucha las pistas e intenta pasar inadvertido.</p>'+action('Ocultar mi papel','hide'):'<p>Tu palabra es</p><strong>'+r.secret+'</strong><p>Prepara una pista de una palabra sin decir la respuesta.</p>'+action('Ocultar mi papel','hide'))}
 if(a==='hide'){if(r.turn<r.n){r.turn++;conceal()}else stage('Ronda de pistas','<p>Por orden, den una pista cada quien. Al terminar, debatan y voten en voz alta. Si empatan, los empatados dan otra pista y repiten la votación.</p>'+action('Registrar la votación','vote'))}
 if(a==='vote'){let opts='';for(let j=1;j<=r.n;j++)opts+='<option value="'+j+'">Persona '+j+'</option>';stage('¿A quién eligieron?','<label for="suspect">Decisión del grupo</label><select id="suspect">'+opts+'</select>'+action('Revelar al impostor','reveal'))}
 if(a==='reveal'){const win=Number($('suspect').value)===r.spy;result(win?'¡Lo descubrieron!':'¡Ganó el impostor!','<p>La persona '+r.spy+' era el impostor. La palabra era <b>'+r.secret+'</b>.</p>')}
 if(a==='phrase')stage('Lee en silencio','<strong>'+r.message+'</strong><p>Memorízala y oculta la pantalla antes de susurrarla a la persona 2.</p>'+action('Ocultar y pasar','pass'));
 if(a==='pass'){r.turn++;phonePass()}
 if(a==='compare')stage('La última versión','<label for="heard">Escriban la frase que dijeron al final</label><input id="heard" maxlength="200" autocomplete="off">'+action('Ver la original','original'));
 if(a==='original'){const heard=$('heard').value.trim();if(!heard){$('heard').focus();return}result('Así viajó la frase','<p>Al principio</p><strong>'+r.message+'</strong><p>Al final</p><strong id="lastWords"></strong>');$('lastWords').textContent=heard}
 if(a==='timer'){r.category=pick(categories.filter(c=>!r.used.includes(c)));r.used.push(r.category);stage('Di tres…','<strong>'+r.category+'</strong><p class="timer">Tiempo restante: <b id="seconds">20</b> s</p>'+action('Ya respondí','judge'));const end=Date.now()+20000;clearClock();clock=setInterval(()=>{const n=Math.max(0,Math.ceil((end-Date.now())/1000));if(!dialog.open||!$('seconds')){clearClock();return}$('seconds').textContent=n;if(!n)speedJudge()},150)}
 if(a==='judge')speedJudge();
 if(a==='yes'||a==='no'){if(a==='yes')r.score++;if(r.turn<r.n){r.turn++;speedReady()}else result('Ronda completa','<p>El equipo consiguió <b>'+r.score+' de '+r.n+' puntos</b>.</p>')}
 if(a==='again')setup(r.type);
 if(a==='exit')dialog.close();
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.openGame!==undefined)setup(Number(b.dataset.openGame));else if(b.dataset.party)partyStep(b.dataset.party)});
document.getElementById('modal').addEventListener('close',()=>{clearClock();round=null});
