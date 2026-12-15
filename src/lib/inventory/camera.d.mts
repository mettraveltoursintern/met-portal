export type ZoomRange={min:number;max:number;step:number};
export function captureConstraints(deviceId?:string,enhanced?:boolean):MediaTrackConstraints;
export function canRetryCapture(error:unknown):boolean;
export function focusAndZoom(capabilities:unknown):{focus:boolean;zoom:ZoomRange|null};
export function clampZoom(value:number,range:ZoomRange|null):number|null;
export function cameraControlConstraints(previous:MediaTrackConstraints,focus:boolean,zoom:number|null):MediaTrackConstraints;
export function readerTracks(reader:HTMLElement|null):MediaStreamTrack[];
export function stopTracks(tracks:MediaStreamTrack[]):void;
