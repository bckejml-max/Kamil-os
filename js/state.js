import {LOCAL_KEY,META_KEY,QUEUE_KEY,SCHEMA_VERSION,MAX_UNDO} from './config.js';
import {clone,uid} from './utils.js';
import {schedule1100} from './runtimeOwnership1100.js';

const OWNER='core.state41';
const UNDO_KEY='kamil-os-41-undo';
const BOOT_KEY='kamil-os-41-boot-summary';
const STAGE_KEY='kamil-os-state-stage-1132';
const RECOVERY_KEY='kamil-os-state-recovery-1131';
const CLOSED=new Set(['DONE','CLOSED','ARCHIVED','RESOLVED','PAID','SOLD','PAYOUT RECEIVED','PAYOUT_RECEIVED','CANCELLED','CANCELED']);

const blank=()=>({
 meta:{schemaVersion:SCHEMA_VERSION,createdAt:new Date().toISOString(),lastMutationAt:null,lastCloudAt:null},
 tasks:[],projects:[],routines:[],routineDone:{},calendar:{events:[],asOf:null,source:null},
 financePlan:{cashNow:0,expectedIncome:0,reserveFloor:0,plannedInvestment:0},propertyBook:{candidates:[],mortgageScenario:{}},
 xtbReport:{czkValue:0,eurValue:0,czkProfit:0,eurProfit:0,asOf:null},
 xtbHub:{},xtbStrategy:{overrides:{}},tradeJournal:{trades:[]},
 ticketBook:{items:[],watchlist:[],history:[],review:[]},
 bettingLedger:{bets:[],bankrollCzk:0,unitCzk:0,updatedAt:null},
 debtBook:{items:[],review:[]},
 personalAdmin:{items:[]},familyHome:{members:[]},personalSettings:{maskSensitive:true,notificationMode:'IMPORTANT'},emergencyFile:{contacts:[],assets:[]},
 personalInbox:{items:[]},assetBook:{items:[]},personalGoals:{items:[]},
 coordinatorBook:{outputs:[],processedIds:[],lastIntakeAt:null,version:'1215'},
 personalSpending:{transactions:[]},importCenter:{history:[]},netWorthBook:{items:[],history:[]},trash:{items:[]},
 inbox:[],delegations:[],learning:{typeBias:{},feedback:[]},
 ui:{},audit:[],undo:[]
});

const compactUndo=a=>(Array.isArray(a)?a:[]).slice(0,MAX_UNDO).map(entry=>{
 if(!entry||typeof entry!=='object')return entry;
 const state=entry.state&&typeof entry.state==='object'?{...entry.state,undo:[]}:entry.state;
 return {...entry,state};
});
const isOpen=x=>!CLOSED.has(String(x?.status||x?.workflow||'').toUpperCase());
const bootSummary=(s={},undoCount=0)=>({
 at:Date.now(),
 tasks:(s.tasks||[]).filter(isOpen).length,
 waiting:[...(s.directorBook?.waiting||[]),...(s.delegations||[])].filter(isOpen).length,
 inbox:(s.inbox||[]).filter(isOpen).length,
 tickets:(s.ticketBook?.items||[]).filter(x=>['HOLD','LISTED'].includes(String(x?.workflow||'HOLD').toUpperCase())).length,
 undoCount:Number(undoCount||0)
});

export function migrate(input){
 const s=input&&typeof input==='object'&&!Array.isArray(input)?clone(input):blank();
 s.meta=s.meta||{};
 const from=Number(s.meta.schemaVersion||0);
 s.tasks=Array.isArray(s.tasks)?s.tasks:[];
 s.projects=Array.isArray(s.projects)?s.projects:[];
 s.calendar=s.calendar||{events:[]};s.calendar.events=Array.isArray(s.calendar.events)?s.calendar.events:[];
 s.financePlan={cashNow:0,expectedIncome:0,reserveFloor:0,plannedInvestment:0,...(s.financePlan||{})};
 s.propertyBook={candidates:[],mortgageScenario:{},...(s.propertyBook||{})};s.propertyBook.candidates=Array.isArray(s.propertyBook.candidates)?s.propertyBook.candidates:[];s.propertyBook.mortgageScenario=s.propertyBook.mortgageScenario&&typeof s.propertyBook.mortgageScenario==='object'?s.propertyBook.mortgageScenario:{};
 s.xtbReport={czkValue:0,eurValue:0,czkProfit:0,eurProfit:0,...(s.xtbReport||{})};
 s.xtbStrategy={overrides:{},...(s.xtbStrategy||{})};s.xtbStrategy.overrides=s.xtbStrategy.overrides&&typeof s.xtbStrategy.overrides==='object'?s.xtbStrategy.overrides:{};
 s.ticketBook=s.ticketBook||{items:[],watchlist:[],history:[],review:[]};s.ticketBook.items=Array.isArray(s.ticketBook.items)?s.ticketBook.items:[];s.ticketBook.watchlist=Array.isArray(s.ticketBook.watchlist)?s.ticketBook.watchlist:[];
 s.bettingLedger={bets:[],bankrollCzk:0,unitCzk:0,updatedAt:null,...(s.bettingLedger||{})};s.bettingLedger.bets=Array.isArray(s.bettingLedger.bets)?s.bettingLedger.bets:[];
 s.debtBook=s.debtBook||{items:[],review:[]};s.debtBook.items=Array.isArray(s.debtBook.items)?s.debtBook.items:[];
 s.personalAdmin={items:[],...(s.personalAdmin||{})};s.personalAdmin.items=Array.isArray(s.personalAdmin.items)?s.personalAdmin.items:[];
 s.familyHome={members:[],...(s.familyHome||{})};s.familyHome.members=Array.isArray(s.familyHome.members)?s.familyHome.members:[];
 s.personalSettings={maskSensitive:true,notificationMode:'IMPORTANT',...(s.personalSettings||{})};
 s.emergencyFile={contacts:[],assets:[],...(s.emergencyFile||{})};s.emergencyFile.contacts=Array.isArray(s.emergencyFile.contacts)?s.emergencyFile.contacts:[];s.emergencyFile.assets=Array.isArray(s.emergencyFile.assets)?s.emergencyFile.assets:[];
 s.personalInbox={items:[],...(s.personalInbox||{})};s.personalInbox.items=Array.isArray(s.personalInbox.items)?s.personalInbox.items:[];
 s.coordinatorBook={outputs:[],processedIds:[],lastIntakeAt:null,version:'1215',...(s.coordinatorBook||{})};s.coordinatorBook.outputs=Array.isArray(s.coordinatorBook.outputs)?s.coordinatorBook.outputs:[];s.coordinatorBook.processedIds=Array.isArray(s.coordinatorBook.processedIds)?s.coordinatorBook.processedIds:[];
 s.assetBook={items:[],...(s.assetBook||{})};s.assetBook.items=Array.isArray(s.assetBook.items)?s.assetBook.items:[];
 s.personalGoals={items:[],...(s.personalGoals||{})};s.personalGoals.items=Array.isArray(s.personalGoals.items)?s.personalGoals.items:[];
 s.personalSpending={transactions:[],...(s.personalSpending||{})};s.personalSpending.transactions=Array.isArray(s.personalSpending.transactions)?s.personalSpending.transactions:[];
 s.importCenter={history:[],...(s.importCenter||{})};s.importCenter.history=Array.isArray(s.importCenter.history)?s.importCenter.history:[];
 s.netWorthBook={items:[],history:[],...(s.netWorthBook||{})};s.netWorthBook.items=Array.isArray(s.netWorthBook.items)?s.netWorthBook.items:[];s.netWorthBook.history=Array.isArray(s.netWorthBook.history)?s.netWorthBook.history:[];
 s.trash={items:[],...(s.trash||{})};s.trash.items=Array.isArray(s.trash.items)?s.trash.items:[];
 s.inbox=Array.isArray(s.inbox)?s.inbox:[];
 s.delegations=Array.isArray(s.delegations)?s.delegations:[];
 s.learning=s.learning||{typeBias:{},feedback:[]};s.learning.typeBias=s.learning.typeBias||{};s.learning.feedback=Array.isArray(s.learning.feedback)?s.learning.feedback:[];
 s.audit=Array.isArray(s.audit)?s.audit:[];
 s.undo=compactUndo(s.undo);
 if(Array.isArray(s.inboxItems)&&!s.inbox.length)s.inbox=s.inboxItems;
 for(const t of s.tasks)if(!t.id)t.id=uid('task');
 for(const p of s.projects)if(!p.id)p.id=uid('project');
 for(const p of s.propertyBook.candidates)if(!p.id)p.id=uid('property');
 for(const x of s.ticketBook.items)if(!x.id)x.id=uid('ticket');
 for(const x of s.ticketBook.watchlist)if(!x.id)x.id=uid('ticket-watch');
 for(const x of s.debtBook.items)if(!x.id)x.id=uid('debt');
 for(const x of s.personalAdmin.items)if(!x.id)x.id=uid('personal');
 for(const x of s.familyHome.members)if(!x.id)x.id=uid('family');
 for(const x of s.emergencyFile.contacts)if(!x.id)x.id=uid('emergency-contact');
 for(const x of s.emergencyFile.assets)if(!x.id)x.id=uid('emergency-asset');
 for(const x of s.personalInbox.items)if(!x.id)x.id=uid('personal-inbox');
 for(const x of s.assetBook.items)if(!x.id)x.id=uid('asset');
 for(const x of s.personalGoals.items)if(!x.id)x.id=uid('goal');
 for(const x of s.personalSpending.transactions)if(!x.id)x.id=uid('txn');
 for(const x of s.importCenter.history)if(!x.id)x.id=uid('import');
 for(const x of s.netWorthBook.items)if(!x.id)x.id=uid('networth');
 for(const x of s.netWorthBook.history)if(!x.id)x.id=uid('networth-snapshot');
 for(const x of s.trash.items)if(!x.id)x.id=uid('trash');
 s.meta.migratedFrom=from;s.meta.schemaVersion=SCHEMA_VERSION;
 return s;
}

export function validateState(input){
 const issues=[],fatal=[];
 if(!input||typeof input!=='object'){fatal.push('Stav není objekt');return {ok:false,issues,fatal}}
 const arrays=['tasks','projects','inbox','delegations','audit','undo'];
 for(const k of arrays)if(input[k]!==undefined&&!Array.isArray(input[k]))issues.push(`${k} nebylo pole`);
 if(input.ticketBook!==undefined&&typeof input.ticketBook!=='object')fatal.push('ticketBook má neplatný formát');
 if(input.bettingLedger!==undefined&&typeof input.bettingLedger!=='object')fatal.push('bettingLedger má neplatný formát');
 if(input.bettingLedger?.bets!==undefined&&!Array.isArray(input.bettingLedger.bets))issues.push('bettingLedger.bets nebylo pole');
 if(input.debtBook!==undefined&&typeof input.debtBook!=='object')fatal.push('debtBook má neplatný formát');
 if(input.financePlan!==undefined&&typeof input.financePlan!=='object')issues.push('financePlan má neplatný formát');
 if(input.propertyBook!==undefined&&typeof input.propertyBook!=='object')issues.push('propertyBook má neplatný formát');
 if(input.propertyBook?.candidates!==undefined&&!Array.isArray(input.propertyBook.candidates))issues.push('propertyBook.candidates nebylo pole');
 if(input.personalAdmin!==undefined&&typeof input.personalAdmin!=='object')issues.push('personalAdmin má neplatný formát');
 if(input.personalAdmin?.items!==undefined&&!Array.isArray(input.personalAdmin.items))issues.push('personalAdmin.items nebylo pole');
 if(input.familyHome!==undefined&&typeof input.familyHome!=='object')issues.push('familyHome má neplatný formát');
 if(input.familyHome?.members!==undefined&&!Array.isArray(input.familyHome.members))issues.push('familyHome.members nebylo pole');
 if(input.emergencyFile!==undefined&&typeof input.emergencyFile!=='object')issues.push('emergencyFile má neplatný formát');
 if(input.emergencyFile?.contacts!==undefined&&!Array.isArray(input.emergencyFile.contacts))issues.push('emergencyFile.contacts nebylo pole');
 if(input.emergencyFile?.assets!==undefined&&!Array.isArray(input.emergencyFile.assets))issues.push('emergencyFile.assets nebylo pole');
 if(input.personalInbox!==undefined&&typeof input.personalInbox!=='object')issues.push('personalInbox má neplatný formát');
 if(input.personalInbox?.items!==undefined&&!Array.isArray(input.personalInbox.items))issues.push('personalInbox.items nebylo pole');
 if(input.assetBook!==undefined&&typeof input.assetBook!=='object')issues.push('assetBook má neplatný formát');
 if(input.assetBook?.items!==undefined&&!Array.isArray(input.assetBook.items))issues.push('assetBook.items nebylo pole');
 if(input.personalGoals!==undefined&&typeof input.personalGoals!=='object')issues.push('personalGoals má neplatný formát');
 if(input.personalGoals?.items!==undefined&&!Array.isArray(input.personalGoals.items))issues.push('personalGoals.items nebylo pole');
 if(input.personalSpending!==undefined&&typeof input.personalSpending!=='object')issues.push('personalSpending má neplatný formát');
 if(input.personalSpending?.transactions!==undefined&&!Array.isArray(input.personalSpending.transactions))issues.push('personalSpending.transactions nebylo pole');
 if(input.importCenter!==undefined&&typeof input.importCenter!=='object')issues.push('importCenter má neplatný formát');
 if(input.importCenter?.history!==undefined&&!Array.isArray(input.importCenter.history))issues.push('importCenter.history nebylo pole');
 if(input.netWorthBook!==undefined&&typeof input.netWorthBook!=='object')issues.push('netWorthBook má neplatný formát');
 if(input.netWorthBook?.items!==undefined&&!Array.isArray(input.netWorthBook.items))issues.push('netWorthBook.items nebylo pole');
 if(input.netWorthBook?.history!==undefined&&!Array.isArray(input.netWorthBook.history))issues.push('netWorthBook.history nebylo pole');
 if(input.trash!==undefined&&typeof input.trash!=='object')issues.push('trash má neplatný formát');
 if(input.trash?.items!==undefined&&!Array.isArray(input.trash.items))issues.push('trash.items nebylo pole');
 const ids=new Set(),dupIds=[];
 const scan=(a,label)=>Array.isArray(a)&&a.forEach(x=>{if(x?.id){if(ids.has(x.id))dupIds.push(`${label}:${x.id}`);ids.add(x.id)}});
 scan(input.tasks,'task');scan(input.projects,'project');scan(input.ticketBook?.items,'ticket');scan(input.ticketBook?.watchlist,'ticket-watch');scan(input.bettingLedger?.bets,'bet');scan(input.debtBook?.items,'debt');scan(input.personalAdmin?.items,'personal');scan(input.familyHome?.members,'family');scan(input.emergencyFile?.contacts,'emergency-contact');scan(input.emergencyFile?.assets,'emergency-asset');scan(input.personalInbox?.items,'personal-inbox');scan(input.assetBook?.items,'asset');scan(input.personalGoals?.items,'goal');scan(input.personalSpending?.transactions,'txn');scan(input.importCenter?.history,'import');scan(input.netWorthBook?.items,'networth');scan(input.netWorthBook?.history,'networth-snapshot');
 if(dupIds.length)issues.push(`Duplicitní ID: ${dupIds.slice(0,5).join(', ')}`);
 return {ok:!fatal.length,issues,fatal};
}
export function repairState(input){
 const report=validateState(input),fixed=migrate(input);
 const dedupe=a=>{const seen=new Set();return (Array.isArray(a)?a:[]).filter(x=>{if(!x?.id)return true;if(seen.has(x.id))return false;seen.add(x.id);return true})};
 fixed.tasks=dedupe(fixed.tasks);fixed.projects=dedupe(fixed.projects);fixed.propertyBook.candidates=dedupe(fixed.propertyBook.candidates);
 fixed.ticketBook.items=dedupe(fixed.ticketBook.items);fixed.ticketBook.watchlist=dedupe(fixed.ticketBook.watchlist);fixed.bettingLedger.bets=dedupe(fixed.bettingLedger.bets);fixed.debtBook.items=dedupe(fixed.debtBook.items);
 fixed.personalAdmin.items=dedupe(fixed.personalAdmin.items);fixed.familyHome.members=dedupe(fixed.familyHome.members);fixed.emergencyFile.contacts=dedupe(fixed.emergencyFile.contacts);fixed.emergencyFile.assets=dedupe(fixed.emergencyFile.assets);fixed.personalInbox.items=dedupe(fixed.personalInbox.items);fixed.assetBook.items=dedupe(fixed.assetBook.items);fixed.personalGoals.items=dedupe(fixed.personalGoals.items);fixed.personalSpending.transactions=dedupe(fixed.personalSpending.transactions);fixed.importCenter.history=dedupe(fixed.importCenter.history);fixed.netWorthBook.items=dedupe(fixed.netWorthBook.items);fixed.netWorthBook.history=dedupe(fixed.netWorthBook.history);fixed.trash.items=dedupe(fixed.trash.items);
 return {state:fixed,report};
}
const collectionAtPath741=(root,path)=>{const keys=String(path||'').split('.').filter(Boolean);let cur=root;for(const key of keys){if(cur==null)return null;cur=cur[key]}return Array.isArray(cur)?cur:null};
const TRASH_RETENTION_DAYS741=30;
class Store{
 constructor(){
  this.listeners=new Set();this.cloudWriter=null;this.dirty=!!localStorage.getItem(QUEUE_KEY);
  const raw=this.readLocal(),legacyUndo=Array.isArray(raw?.undo)&&raw.undo.length?raw.undo:null;
  if(raw&&typeof raw==='object')raw.undo=[];
  this.s=migrate(raw);this.s.undo=[];this.undoLoaded=false;this.legacyUndo=legacyUndo;
  const boot=this.readBootSummary(),bootUndoCount=Number(boot?.undoCount||0),fallbackUndoCount=!legacyUndo?.length&&!bootUndoCount&&localStorage.getItem(UNDO_KEY)?this.readUndo().length:0;
  this.undoCountCache=legacyUndo?.length||bootUndoCount||fallbackUndoCount;
  this.writeBootSummary();
  schedule1100(OWNER,'compact-legacy-storage',()=>this.compactLegacyStorage(),2200,{pauseWhenHidden:true});
 }
 saveRecovery(reason,raw,extra={}){try{localStorage.setItem(RECOVERY_KEY,JSON.stringify({at:new Date().toISOString(),reason,raw,...extra}))}catch{}}
 parseStored(raw,key){
  if(!raw)return null;
  try{return JSON.parse(raw)}catch(error){this.saveRecovery('parse-failed',raw,{key,error:String(error?.message||error)});return null}
 }
 readLocal(){
  const validShape=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
  const primaryRaw=localStorage.getItem(LOCAL_KEY),primary=this.parseStored(primaryRaw,LOCAL_KEY);
  if(validShape(primary))return primary;
  if(primaryRaw&&primary!==null)this.saveRecovery('invalid-primary-shape',primaryRaw,{key:LOCAL_KEY});
  const stageRaw=localStorage.getItem(STAGE_KEY),stage=this.parseStored(stageRaw,STAGE_KEY);
  if(validShape(stage)){try{localStorage.setItem(LOCAL_KEY,stageRaw);localStorage.removeItem(STAGE_KEY)}catch{}return stage}
  if(stageRaw&&stage!==null)this.saveRecovery('invalid-stage-shape',stageRaw,{key:STAGE_KEY});
  return null;
 }
 readBootSummary(){try{return JSON.parse(localStorage.getItem(BOOT_KEY)||'null')}catch{return null}}
 readUndo(){try{return compactUndo(JSON.parse(localStorage.getItem(UNDO_KEY)||'[]'))}catch{return []}}
 ensureUndoLoaded(){
  if(this.undoLoaded)return this.s.undo;
  this.s.undo=compactUndo(this.legacyUndo||this.readUndo());this.legacyUndo=null;this.undoLoaded=true;this.undoCountCache=this.s.undo.length;return this.s.undo;
 }
 undoCount(){return this.undoLoaded?(this.s.undo||[]).length:Number(this.undoCountCache||0)}
 undoLabel(){const rows=this.undoLoaded?(this.s.undo||[]):(this.legacyUndo||this.readUndo());return rows?.[0]?.label||null}
 compactLegacyStorage(){
  try{
   if(this.legacyUndo?.length&&!localStorage.getItem(UNDO_KEY))localStorage.setItem(UNDO_KEY,JSON.stringify(compactUndo(this.legacyUndo)));
   this.persist();
  }catch{}
 }
 writeBootSummary(){
  try{
   const previous=this.readBootSummary()||{},next={...previous,...bootSummary(this.s,this.undoCount())};
   if(previous.storage)next.storage=previous.storage;
   localStorage.setItem(BOOT_KEY,JSON.stringify(next));
  }catch{}
 }
 writeUndo(){try{localStorage.setItem(UNDO_KEY,JSON.stringify(compactUndo(this.s.undo||[])));this.undoCountCache=(this.s.undo||[]).length}catch{}}
 get(){return this.s}
 setCloudWriter(fn){this.cloudWriter=fn}
 subscribe(fn){this.listeners.add(fn);return()=>this.listeners.delete(fn)}
 emit(reason){this.listeners.forEach(fn=>fn(this.s,reason))}
 persist(){
  const report=validateState(this.s);
  if(!report.ok||report.fatal.length){this.saveRecovery('persist-blocked-invalid-state',JSON.stringify({...this.s,undo:[]}),{report});throw new Error('STATE_PERSIST_BLOCKED')}
  const payload=JSON.stringify({...this.s,undo:[]});
  localStorage.setItem(STAGE_KEY,payload);
  JSON.parse(localStorage.getItem(STAGE_KEY)||'null');
  localStorage.setItem(LOCAL_KEY,payload);
  localStorage.removeItem(STAGE_KEY);
  if(this.undoLoaded)this.writeUndo();
  this.writeBootSummary();
 }
 replace(next,reason='replace',{cloud=false,audit=false}={}){
  const currentUndo=this.undoLoaded?this.s.undo:null,incomingUndo=Array.isArray(next?.undo)&&next.undo.length?next.undo:null,base=next&&typeof next==='object'?{...next,undo:[]}:next;
  this.s=migrate(base);this.s.undo=this.undoLoaded?(currentUndo||[]):[];
  if(!this.undoLoaded&&incomingUndo?.length&&!this.undoCountCache){this.legacyUndo=incomingUndo;this.undoCountCache=incomingUndo.length}
  if(cloud)this.s.meta.lastMutationAt=new Date().toISOString();
  if(audit){this.s.audit=this.s.audit||[];this.s.audit.unshift({id:uid('audit'),label:reason,at:new Date().toISOString()});this.s.audit=this.s.audit.slice(0,100)}
  this.persist();
  if(cloud){this.dirty=true;this.queueSync(this.s)}
  this.emit(reason);if(cloud&&this.cloudWriter)this.cloudWriter()
 }
 mutate(label,fn,{undo=true,cloud=true,audit=true}={}){
   if(undo)this.ensureUndoLoaded();
   const before=undo?clone({...this.s,undo:[]}):null;fn(this.s);
   this.s.meta=this.s.meta||{};this.s.meta.schemaVersion=SCHEMA_VERSION;
   if(cloud)this.s.meta.lastMutationAt=new Date().toISOString();
   if(undo){this.s.undo=this.s.undo||[];this.s.undo.unshift({label,at:new Date().toISOString(),state:before});this.s.undo=this.s.undo.slice(0,MAX_UNDO);this.undoCountCache=this.s.undo.length}
   if(audit){this.s.audit=this.s.audit||[];this.s.audit.unshift({id:uid('audit'),label,at:new Date().toISOString()});this.s.audit=this.s.audit.slice(0,100)}
   this.persist();
   if(cloud){this.dirty=true;this.queueSync(this.s)}
   this.emit(label);if(cloud&&this.cloudWriter)this.cloudWriter();
 }
 undo(){
   const stack=this.ensureUndoLoaded(),x=stack.shift();if(!x)return false;
   const rest=compactUndo(stack),next=migrate({...x.state,undo:[]});this.s=next;this.s.undo=rest;this.undoCountCache=rest.length;
   this.s.meta.lastMutationAt=new Date().toISOString();
   this.s.audit.unshift({id:uid('audit'),label:`Vráceno: ${x.label}`,at:new Date().toISOString()});
   this.persist();this.dirty=true;this.queueSync(this.s);this.emit('undo');if(this.cloudWriter)this.cloudWriter();return true;
 }
 softDelete(label,{path,id}={}){
  let moved=null;this.mutate(label||'Přesunuto do koše',state=>{const arr=collectionAtPath741(state,path);if(!arr)return;const i=arr.findIndex(x=>String(x?.id)===String(id));if(i<0)return;moved=arr.splice(i,1)[0];state.trash=state.trash||{items:[]};state.trash.items=Array.isArray(state.trash.items)?state.trash.items:[];state.trash.items.unshift({id:uid('trash'),sourcePath:path,sourceId:moved?.id||id,deletedAt:new Date().toISOString(),value:clone(moved)});state.trash.items=state.trash.items.slice(0,200)},{undo:true,cloud:true,audit:true});return moved
 }
 restoreTrash(trashId){
  let restored=false;this.mutate('Obnoveno z koše',state=>{const rows=state.trash?.items||[],i=rows.findIndex(x=>String(x.id)===String(trashId));if(i<0)return;const row=rows[i],arr=collectionAtPath741(state,row.sourcePath);if(!arr||arr.some(x=>String(x?.id)===String(row.sourceId)))return;arr.push(clone(row.value));rows.splice(i,1);restored=true},{undo:true,cloud:true,audit:true});return restored
 }
 purgeTrash(days=TRASH_RETENTION_DAYS741){
  const cutoff=Date.now()-Math.max(1,Number(days||TRASH_RETENTION_DAYS741))*86400000;let removed=0;this.mutate('Vyčištěn koš',state=>{const rows=state.trash?.items||[],keep=rows.filter(x=>{const t=Date.parse(x.deletedAt||'');const old=Number.isFinite(t)&&t<cutoff;if(old)removed++;return !old});state.trash.items=keep},{undo:false,cloud:true,audit:true});return removed
 }
 queueSync(payload){const slim=payload&&typeof payload==='object'?{...payload,undo:[]}:payload;localStorage.setItem(QUEUE_KEY,JSON.stringify({at:new Date().toISOString(),payload:slim}))}
 readQueue(){try{return JSON.parse(localStorage.getItem(QUEUE_KEY)||'null')}catch{return null}}
 clearQueue(){localStorage.removeItem(QUEUE_KEY)}
 meta(){try{return JSON.parse(localStorage.getItem(META_KEY)||'{}')}catch{return {}}}
 setMeta(v){localStorage.setItem(META_KEY,JSON.stringify({...this.meta(),...v}))}
}
export const store=new Store();
