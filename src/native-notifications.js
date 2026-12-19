import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
const isNative=Capacitor.isNativePlatform();
const babyFrame=document.getElementById('babyFrame');
const FEED_IDS=[731001,731002],DIAPER_IDS=[732001,732002];
const CHANNEL_ID='babylia-care-reminders';
let permissionReady=null,exactAlarmAllowed=false,channelReady=false;
let lastFeedSignature=null,lastDiaperSignature=null,updateQueue=Promise.resolve();
function toDateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function feedingEndTimestamp(e){
 if(!e?.date)return NaN;
 let endDate=e.endDate||e.date;const endTime=e.endTime||e.time;
 if(!e.endDate&&endTime&&e.time&&endTime<e.time){const d=new Date(`${e.date}T12:00:00`);d.setDate(d.getDate()+1);endDate=toDateKey(d)}
 return endTime?new Date(`${endDate}T${endTime}:00`).getTime():NaN;
}
function diaperTimestamp(e){return e?.date&&e?.time?new Date(`${e.date}T${e.time}:00`).getTime():NaN}
async function prepareNotifications(){
 if(permissionReady)return permissionReady;
 permissionReady=(async()=>{
  let p=await LocalNotifications.checkPermissions();
  if(p.display!=='granted')p=await LocalNotifications.requestPermissions();
  if(p.display!=='granted')return false;
  if(!channelReady){await LocalNotifications.createChannel({id:CHANNEL_ID,name:'Baby Care Reminders',description:'Feeding and diaper change reminders for BabyLia.',importance:4,visibility:1,vibration:true});channelReady=true}
  try{const setting=await LocalNotifications.checkExactNotificationSetting();exactAlarmAllowed=setting.exact_alarm==='granted'}catch{exactAlarmAllowed=false}
  return true;
 })().catch(e=>{console.error('BabyLia notification setup failed:',e);permissionReady=null;return false});
 return permissionReady;
}
async function replaceSchedule(ids,notifications){await LocalNotifications.cancel({notifications:ids.map(id=>({id}))});if(notifications.length)await LocalNotifications.schedule({notifications})}
function makeReminder(base,hours,id,title,body){return{id,title,body,schedule:{at:new Date(base+hours*3600000),allowWhileIdle:true},channelId:CHANNEL_ID,autoCancel:true,isExactNotification:exactAlarmAllowed}}
async function reconcileCategory({entries,type,ids,currentSignature,title,bodyFor}){
 const latest=entries.filter(e=>e.type===type).map(entry=>({entry,timestamp:type==='feed'?feedingEndTimestamp(entry):diaperTimestamp(entry)})).filter(x=>Number.isFinite(x.timestamp)).sort((a,b)=>b.timestamp-a.timestamp)[0];
 const signature=latest?`${latest.entry.id}:${latest.timestamp}`:'none';if(signature===currentSignature)return currentSignature;
 const reminders=[];if(latest)[2,3].forEach((hours,i)=>{if(latest.timestamp+hours*3600000>Date.now())reminders.push(makeReminder(latest.timestamp,hours,ids[i],title,bodyFor(hours)))});
 await replaceSchedule(ids,reminders);return signature;
}
async function reconcileReminders(entries){
 if(!isNative||!Array.isArray(entries)||!await prepareNotifications())return;
 lastFeedSignature=await reconcileCategory({entries,type:'feed',ids:FEED_IDS,currentSignature:lastFeedSignature,title:'Feeding reminder',bodyFor:h=>`It has been ${h} hours since Lia’s last feeding ended.`});
 lastDiaperSignature=await reconcileCategory({entries,type:'diaper',ids:DIAPER_IDS,currentSignature:lastDiaperSignature,title:'Diaper change reminder',bodyFor:h=>`It has been ${h} hours since Lia’s last diaper change.`});
}

if(isNative){
 if(babyFrame){window.addEventListener('message',event=>{if(event.source!==babyFrame.contentWindow||event.data?.type!=='babylia-reminder-data')return;updateQueue=updateQueue.then(()=>reconcileReminders(event.data.entries)).catch(e=>console.error('Reminder scheduling failed:',e))});if(Array.isArray(window.__babyliaReminderEntries))updateQueue=updateQueue.then(()=>reconcileReminders(window.__babyliaReminderEntries)).catch(e=>console.error(e))}
}
