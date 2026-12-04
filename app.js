const $=id=>document.getElementById(id);
const views={voice:$('voiceView'),text:$('textView'),history:$('historyView'),settings:$('settingsView')};
let conversations=JSON.parse(localStorage.getItem('aethronHistory')||'[]');
let current=[];
let recognition=null, listening=false, muted=false;
function save(){localStorage.setItem('aethronHistory',JSON.stringify(conversations));renderHistory()}
function renderHistory(){
  $('historyList').innerHTML=conversations.slice(0,6).map((c,i)=>`<button data-history="${i}">${escapeHtml(c.title||'Conversation')}</button>`).join('');
  $('historyPage').innerHTML=conversations.length?conversations.map((c,i)=>`<div class="history-card" data-history="${i}"><div><b>${escapeHtml(c.title||'Conversation')}</b><br><small>${c.items.length} messages · ${new Date(c.date).toLocaleString()}</small></div><span>›</span></div>`).join(''):'<p class="note">No saved conversations yet. Start a chat and it will appear here.</p>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showView(name){Object.entries(views).forEach(([k,v])=>v.classList.toggle('active',k===name));document.querySelectorAll('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));$('topTitle').textContent=({voice:'Voice assistant',text:'Text chat',history:'Chat history',settings:'Settings'})[name];$('sidebar').classList.remove('open')}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$('mobileMenu').onclick=()=>$('sidebar').classList.toggle('open');
$('newChat').onclick=()=>{archiveCurrent();current=[];$('messages').innerHTML='<div class="welcome-message">Your conversation will appear here.</div>';$('voiceStatus').textContent="I'm here. What would you like to talk about?";showView('voice')};
function archiveCurrent(){if(!current.length)return;conversations.unshift({title:current[0].text.slice(0,42),date:new Date().toISOString(),items:current});conversations=conversations.slice(0,50);save()}
function addMessage(role,text){current.push({role,text});const empty=$('messages').querySelector('.welcome-message');if(empty)empty.remove();const el=document.createElement('div');el.className='message '+(role==='user'?'user':'ai');el.textContent=text;$('messages').appendChild(el);$('messages').scrollTop=$('messages').scrollHeight;saveCurrentDraft()}
function saveCurrentDraft(){localStorage.setItem('aethronCurrent',JSON.stringify(current))}
function reply(text){const answer="I heard you: “"+text+"”. The AI connection is not configured yet. Once you connect an AI service, AETHRON can generate real answers.";addMessage('ai',answer);speak(answer)}
$('chatForm').addEventListener('submit',e=>{e.preventDefault();const v=$('chatInput').value.trim();if(!v)return;addMessage('user',v);$('chatInput').value='';reply(v)});
function speak(text){if(muted||!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=$('language').value;u.rate=Number($('speed').value);const voice=window.speechSynthesis.getVoices().find(v=>v.name===$('voiceSelect').value);if(voice)u.voice=voice;$('orbStage').classList.add('speaking');u.onend=()=>$('orbStage').classList.remove('speaking');window.speechSynthesis.speak(u)}
function loadVoices(){const sel=$('voiceSelect'),old=sel.value;sel.innerHTML='<option value="">Default voice</option>';window.speechSynthesis?.getVoices().forEach(v=>{const o=document.createElement('option');o.value=v.name;o.textContent=v.name+' ('+v.lang+')';sel.appendChild(o)});sel.value=old}
if('speechSynthesis'in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}
function startRecognition(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$('voiceStatus').textContent='Voice recognition is not supported in this browser. Try Chrome.';return}
 recognition=new SR();recognition.lang=$('language').value;recognition.interimResults=false;recognition.continuous=false;
 recognition.onstart=()=>{listening=true;$('micBtn').classList.add('active');$('orbStage').classList.add('listening');$('voiceStatus').textContent='Listening…';$('voiceCaption').textContent='Speak now'};
 recognition.onresult=e=>{const text=e.results[0][0].transcript;addMessage('user',text);$('voiceCaption').textContent=text;reply(text)};
 recognition.onerror=e=>{$('voiceStatus').textContent='Microphone issue: '+e.error+'. Check browser permission.'};
 recognition.onend=()=>{listening=false;$('micBtn').classList.remove('active');$('orbStage').classList.remove('listening');$('voiceStatus').textContent="I'm here. Tap the microphone to speak again.";};
 try{recognition.start()}catch(e){$('voiceStatus').textContent='Please try the microphone again.'}
}
$('micBtn').onclick=()=>{if(listening){recognition?.stop()}else startRecognition()};
$('stopBtn').onclick=()=>{window.speechSynthesis?.cancel();$('orbStage').classList.remove('speaking')};
$('muteBtn').onclick=()=>{muted=!muted;$('muteBtn').style.opacity=muted?'.4':'1';if(muted)window.speechSynthesis?.cancel()};
function setTheme(light){document.body.classList.toggle('light',light);$('themeToggle').checked=!light;localStorage.setItem('aethronLight',String(light))}
$('themeToggle').onchange=e=>setTheme(!e.target.checked);
$('themeQuick').onclick=()=>setTheme(!document.body.classList.contains('light'));
$('language').value=localStorage.getItem('aethronLang')||'en-US';$('language').onchange=e=>localStorage.setItem('aethronLang',e.target.value);
$('speed').value=localStorage.getItem('aethronSpeed')||'1';$('speed').onchange=e=>localStorage.setItem('aethronSpeed',e.target.value);
$('clearHistory').onclick=()=>{if(confirm('Clear all saved AETHRON conversations from this browser?')){conversations=[];current=[];save();$('messages').innerHTML='<div class="welcome-message">Your conversation will appear here.</div>'}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-history]');if(!b)return;const c=conversations[Number(b.dataset.history)];if(!c)return;current=c.items.slice();$('messages').innerHTML='';current.forEach(m=>{const el=document.createElement('div');el.className='message '+(m.role==='user'?'user':'ai');el.textContent=m.text;$('messages').appendChild(el)});showView('text')});
setTheme(localStorage.getItem('aethronLight')==='true');renderHistory();
