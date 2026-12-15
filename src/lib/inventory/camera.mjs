// Local camera settings. Device IDs are used only for the current scanner session.
export function captureConstraints(deviceId="",enhanced=true){
 return {...(deviceId?{deviceId:{exact:deviceId}}:{facingMode:{ideal:"environment"}}),...(enhanced?{width:{ideal:1920},height:{ideal:1080}}:{})};
}
export function canRetryCapture(error){
 return /overconstrained|constraintnotsatisfied|constraints? (?:not satisfied|cannot be satisfied)/i.test(String(error?.name||"")+" "+String(error?.message||error||""));
}
export function focusAndZoom(capabilities){
 const focus=Array.isArray(capabilities?.focusMode)&&capabilities.focusMode.includes("continuous");
 const z=capabilities?.zoom;
 const zoom=z&&Number.isFinite(z.min)&&Number.isFinite(z.max)&&z.max>z.min?{min:z.min,max:z.max,step:Number.isFinite(z.step)&&z.step>0?z.step:0.1}:null;
 return {focus,zoom};
}
export function clampZoom(value,range){
 if(!range||!Number.isFinite(value))return null;
 const n=Math.min(range.max,Math.max(range.min,value));
 return Math.min(range.max,Math.max(range.min,Number((range.min+Math.round((n-range.min)/range.step)*range.step).toFixed(6))));
}
export function cameraControlConstraints(previous,focus,zoom){
 const {advanced=[],...base}=previous||{};
 // Preserve capture constraints and unrelated advanced settings; do not accumulate stale zoom/focus values.
 const rest=advanced.map(({focusMode,zoom,...other})=>other).filter(x=>Object.keys(x).length);
 const controls={...(focus?{focusMode:"continuous"}:{}),...(zoom!==null?{zoom}:{})};
 return {...base,advanced:[...rest,...(Object.keys(controls).length?[controls]:[])]};
}
export function readerTracks(reader){
 const tracks=new Set();
 for(const video of reader?.querySelectorAll("video")||[]){
  for(const track of video.srcObject?.getTracks?.()||[])tracks.add(track);
 }
 return [...tracks];
}
export function stopTracks(tracks){
 for(const track of tracks)try{track.stop();}catch{/* already stopped */}
}
