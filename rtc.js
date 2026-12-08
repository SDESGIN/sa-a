import {mediaError,validMessage} from './utils.js';
export class Call {
  constructor(code,onChange,onMessage,onNotice){this.code=code;this.onChange=onChange;this.onMessage=onMessage;this.notice=onNotice;this.name='Convidado '+crypto.getRandomValues(new Uint16Array(1))[0].toString(16).toUpperCase().padStart(4,'0');this.local={mic:null,camera:null,screen:null};this.peers=new Map();this.busy=new Set();this.closed=false;this.mutedAudio=false;this.self=null;this.error='';this.unsubs=[];}
  state(){return {name:this.name,mic:!!this.local.mic?.getAudioTracks()[0]?.enabled,camera:!!this.local.camera,screen:!!this.local.screen};}
  emit(){if(!this.closed)this.onChange(this)}
  sync(){if(this.profile&&!this.closed)Promise.resolve(this.profile.set(this.state())).catch(()=>this.notice('Não foi possível sincronizar o status.'));this.emit()}
  async start(){
    if(!globalThis.isSecureContext)throw Error('Abra o site em HTTPS.');
    let joinRoom;try{({joinRoom}=await import('https://esm.run/trystero@0.27.0'))}catch{throw Error('Não foi possível carregar a conexão. Verifique a internet e tente novamente.')}
    if(this.closed)return;
    this.room=joinRoom({appId:'sala-do-lima-gg-clb-v2',identity:'none',maxUsers:8,password:this.code},this.code);
    const r=this.room;
    this.profile=r.makeUserState('profile',this.state());this.chat=r.makeAction('chat');
    const sub=(f)=>{if(typeof f==='function')this.unsubs.push(f)};
    sub(this.profile.onChange(()=>this.emit()));
    sub(r.onUserJoin(({userId})=>{if(this.closed)return;this.ensure(userId);this.error='';this.emit();for(const kind of Object.keys(this.local))if(this.local[kind])void this.sendStream(kind,userId)}, {replay:true}));
    sub(r.onUserLeave(({userId})=>{this.peers.delete(userId);this.emit()}));
    sub(r.onPeerStream((stream,{userId,metadata})=>{const kind=metadata?.kind;if(this.closed||!['mic','camera','screen'].includes(kind))return;this.ensure(userId)[kind]=stream;for(const t of stream.getTracks())t.addEventListener('ended',()=>this.emit());this.emit()}, {replay:true}));
    sub(this.chat.onMessage((raw,{userId})=>{const msg=validMessage(raw);if(msg&&!this.closed)this.onMessage(this.info(userId).name,msg,false)}));
    sub(r.onError(e=>{if(this.closed)return;this.error=e.code==='room-full'?'Sala cheia ou limite atingido.':e.code==='peer-connect-failed'?'Falha de conexão direta. A rede pode exigir TURN.':e.code==='relay-failed'?'Sinalização indisponível. Tentando conectar.':'Instabilidade de conexão.';this.emit();this.notice(this.error)}));
    this.self=(await r.getSelf()).userId;this.emit();
  }
  ensure(id){if(!this.peers.has(id))this.peers.set(id,{});return this.peers.get(id)}
  info(id){const p=this.profile?.getAll()?.[id];return {name:typeof p?.name==='string'?p.name.slice(0,32):'Convidado',mic:p?.mic===true,camera:p?.camera===true,screen:p?.screen===true}}
  async sendStream(kind,target){const stream=this.local[kind];if(!stream||this.closed)return;try{await this.room.addStream(stream,{metadata:{kind},...(target?{target}:{})})}catch{if(!this.closed)this.notice('Falha ao enviar '+({mic:'microfone',camera:'câmera',screen:'tela'})[kind]+'.')}}
  async stop(kind){const stream=this.local[kind];if(!stream)return;this.local[kind]=null;for(const t of stream.getTracks()){t.onended=null;t.stop()}this.sync();try{await this.room?.removeStream(stream)}catch{}}
  async toggle(kind){if(this.closed||this.busy.has(kind))return;this.busy.add(kind);this.emit();try{if(this.local[kind]){if(kind==='mic'){const t=this.local.mic.getAudioTracks()[0];t.enabled=!t.enabled;this.sync()}else await this.stop(kind);return}
    const md=navigator.mediaDevices;if(!md)throw Error('Captura indisponível neste navegador.');let stream;
    if(kind==='screen'){if(!md.getDisplayMedia)throw Error('Compartilhamento de tela não suportado neste dispositivo.');stream=await md.getDisplayMedia({video:{width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30,max:60}},audio:true})}
    else stream=await md.getUserMedia(kind==='mic'?{audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false}:{audio:false,video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}});
    if(this.closed){stream.getTracks().forEach(t=>t.stop());return}this.local[kind]=stream;const track=kind==='mic'?stream.getAudioTracks()[0]:stream.getVideoTracks()[0];track.onended=()=>{if(this.local[kind]===stream)void this.stop(kind)};this.sync();await this.sendStream(kind);
    }catch(e){if(!this.closed)this.notice(mediaError(e))}finally{this.busy.delete(kind);this.emit()}}
  async send(raw){const msg=validMessage(raw);if(!msg||this.closed)return false; if(!this.peers.size){this.notice('Ainda não há ninguém para receber a mensagem.');return false}try{await this.chat.send(msg);if(!this.closed)this.onMessage('Você',msg,true);return !this.closed}catch{if(!this.closed)this.notice('Mensagem não enviada. Tente novamente.');return false}}
  async close(){if(this.closed)return;this.closed=true;for(const f of this.unsubs)try{f()}catch{};for(const stream of Object.values(this.local))for(const t of stream?.getTracks()||[]){t.onended=null;t.stop()}this.local={mic:null,camera:null,screen:null};this.peers.clear();try{await this.room?.leave()}catch{}}
}
