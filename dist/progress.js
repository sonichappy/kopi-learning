function lessonProgress(scene){
 try{
   const value=JSON.parse(localStorage.getItem('lesson-progress:'+scene));
   if(value && ['study','dialogue'].includes(value.mode) && Number.isInteger(value.card) && value.card>=0)return value;
 }catch{}
 return null;
}
let lastPosition='';
function rememberLesson(scene,mode,card,part){
 const position=[scene,mode,card,part].join('/');
 if(position===lastPosition)return;
 try{
   localStorage.setItem('lesson-progress:'+scene,JSON.stringify({mode,card,part,updated:Date.now()}));
   lastPosition=position;
 }catch{}
}
