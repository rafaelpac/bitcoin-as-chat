
const $=id=>document.getElementById(id);
const names=['Alice','Bob','You','Miner'];
let blocks,pending,balances,tab,step,free,busy,timer,done;
const fmt=n=>Number(n.toFixed(8)).toString();
const scenes=[['A chat for everyone','Anyone can read the entire conversation (since Jan/03/2009!). No account needed. The history is shared by computers around the world.','Look at the group chat.','chatwin'],['Not an ordinary chat','This chat is designed for monetary messages (<from>, <to>, <value>), not greetings (allowed, but pointless). To send BTC, you need to have received some first (by being mentioned in the chat before "@you" by someone who had BTC). The "message" has rigorous specs, you need a special device to craft and sign it, which is called a "wallet".','Try sending from your empty wallet.','walletwin'],['Someone mentions you','Alice has received 5 BTC in an earlier message. Use her wallet to send 2 BTC to you.','Press Send BTC in Alice’s wallet.','walletwin'],['The waiting room','Your message has been sent to the network, but it is not yet in the permanent conversation. It waits alongside other messages.','Open the Waiting room.','chatwin'],['Who publishes the messages?','Miners compete by doing lots of computer work. A winner can publish a batch of valid messages, called a block.','Press Mine next block.','minerwin'],['A new page of history','The waiting messages are now in the group chat. The miner also gets a special message awarding new BTC.','Look at the new block.','chatwin'],['Now you can participate','Your wallet sees the new message addressed to you. You can now send some of your BTC to someone else.','Send BTC from your wallet, then mine again.','walletwin']];


function zoomWallet(on){$('walletstage').classList.toggle('zoom',on);
$('zoom').textContent=on?'Zoom out ↙':'Zoom into wallet ↗';
$('zoom').setAttribute('aria-expanded',on);
$('walletstage').querySelector('.device').inert=!on} $('zoom').onclick=()=>zoomWallet(!$('walletstage').classList.contains('zoom'));
 
function status(s){$('status').textContent=s}
function available(n){return Math.max(0,balances[n]-pending.filter(t=>t.from===n).reduce((a,t)=>a+t.a,0))}
function recipients(preferred){let from=$('who').value;
$('to').innerHTML=names.filter(n=>n!==from).map(n=>`<option>${n}</option>`).join('');
if(preferred&&preferred!==from)$('to').value=preferred}
function bubble(t,wait){return `<div class="bubble ${t.reward?'reward':''}"><div class="name">${t.reward?'⛏ Mining reward':t.from}</div>@${t.to} <strong>${fmt(t.a)} BTC</strong><small>${wait?'◷ Waiting to be published':'✓ Published'}</small></div>`}
function render(){ $('machineStage').classList.toggle('working',busy);
 $('history').classList.toggle('active',tab==='history');
$('waiting').classList.toggle('active',tab==='waiting');
$('waiting').textContent=`Waiting room (${pending.length})`;
$('messages').innerHTML=tab==='history'?'<div class="block">Earlier history · · ·</div>'+blocks.map(b=>`<div class="block">— Block #${b.n} —</div>${b.tx.map(t=>bubble(t,false)).join('')}`).join(''):pending.length?pending.map(t=>bubble(t,true)).join(''):'<div class="empty">No messages waiting.</div>';
$('messages').scrollTop=$('messages').scrollHeight;
$('balance').textContent=fmt(available($('who').value))+' BTC';
$('queue').textContent=pending.length+' messages waiting';
$('mine').disabled=busy;
$('mine').textContent=busy?'Working…':'Mine next block';
}

function lesson(setup=true){$('lesson').hidden=free;
$('mode').textContent=free?'Guided story':'Free play';
document.querySelectorAll('.window').forEach(w=>w.classList.remove('focus'));
if(free)return;
let s=scenes[step];
$('progress').innerHTML=scenes.map((_,i)=>`<i class="${i<=step?'done':''}"></i>`).join('');
$('chapter').textContent=`SCENE ${step+1} OF ${scenes.length}`;
$('heading').textContent=s[0];
$('copy').textContent=s[1];
$('hint').textContent=s[2];
$('back').disabled=step===0;
$('next').textContent=step===6?'Explore freely →':'Next →';
$(s[3]).classList.add('focus');
if(setup)zoomWallet(s[3]==='walletwin');
if(setup){if(step===0||step===5)tab='history';
if(step===1||step===6){$('who').value='You';
recipients('Bob');
$('amount').value=1}if(step===2){$('who').value='Alice';
recipients('You');
$('amount').value=2}if(step===3)tab='waiting';
render()}}

function init(){clearInterval(timer);
blocks=[{n:100,tx:[{from:'Tom',to:'Alice',a:5},{from:'Tom',to:'Bob',a:1}]}];
pending=[];
balances={Alice:5,Bob:1,You:0,Miner:0};
tab='history';
step=0;
free=true;
busy=false;
$('who').value='Alice';
recipients('You');
$('amount').value=2;
$('hash').textContent='Ready to work';
$('hash').classList.remove('pulse');
status('Welcome! Follow the story or explore freely.');
render();
lesson()}
$('history').onclick=()=>{tab='history';
render()};
$('waiting').onclick=()=>{tab='waiting';
render()};
$('who').onchange=()=>{recipients();
render()};
$('send').onclick=()=>{let from=$('who').value,to=$('to').value,a=Number($('amount').value);
if(!Number.isFinite(a)||a<=0||a<0.00000001){status('Enter a positive BTC amount.');
return}a=Number(a.toFixed(8));
if(a>available(from)+1e-10){status(`${from} cannot send that much BTC. You need to receive BTC before you can spend it.`);
return}pending.push({from,to,a});
tab='waiting';
render();
status(`${from} → @${to}: ${fmt(a)} BTC. The message is now in the waiting room.`)};

$('mine').onclick=()=>{if(busy)return;
busy=true;
let selected=pending.slice(),i=0;
render();
$('hash').classList.add('pulse');
status('The miner is competing to publish the next block…');
timer=setInterval(()=>{i++;
$('hash').textContent='⚡ '+Array.from({length:24},()=>Math.floor(Math.random()*16).toString(16)).join('');
if(i>=15&& (Math.random()<.12||i>=45)){clearInterval(timer);
selected.forEach(t=>{balances[t.from]-=t.a;
balances[t.to]+=t.a});
balances.Miner+=3.125;
blocks.push({n:blocks.at(-1).n+1,tx:[{reward:true,to:'Miner',a:3.125},...selected]});
pending=pending.filter(t=>!selected.includes(t));
busy=false;
tab='history';
$('hash').classList.remove('pulse');
$('hash').textContent='✓ Block published!';
render();
status('A new block is published! Its messages are confirmed, and the miner receives new BTC.')}},100)};

$('next').onclick=()=>{if(step===6){free=true;
lesson();
return}step++;
lesson()};
$('back').onclick=()=>{if(step>0)step--;
lesson()};
$('mode').onclick=()=>{free=!free;
lesson(false)};
$('reset').onclick=init;
init();

