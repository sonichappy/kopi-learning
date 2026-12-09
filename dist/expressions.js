function expressionLesson(topic){
 const [name,icon,,items]=topic,root=el('entries');
 const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
 el('heading').textContent=name;document.title=name+' · 关键词汇';
 const origin=query.get('scene'),card=Number(query.get('card')),back=el('back');
 back.href='words.html';back.textContent='‹ 关键词汇';
 if((origin==='cafe'||Object.hasOwn(lessons,origin))&&card>0){
   const q=new URLSearchParams({card,token:query.get('token')||0});
   if(origin!=='cafe'){q.set('scene',origin);q.set('mode','study');if(Object.hasOwn(expressionTopics,query.get('deck')))q.set('deck',query.get('deck'))}
   back.href=(origin==='cafe'?'study':'scene')+'.html?'+q;back.textContent='‹ 返回原学习卡';
 }
 const options=node('div','');options.className='expressionOptions';
 const example=node('section','');example.className='numberHero expressionExample';root.append(options,example);
 function select(i,hear){
   const [term,meaning,scene,line,zh,role=0]=items[i];query.set('word',term);history.replaceState(null,'','?'+query);
   [...options.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   const listen=node('button','▶ 听例句');listen.className='primary';listen.onclick=()=>hearContext({text:line,role});
   const inScene=items.filter(x=>x[2]===scene),pos=studyTokens(line).findIndex((_,j)=>expressionMatch(line,j,set)?.term===term);
   const link=node('a','进入'+lessons[scene].name+'场景 ›');
   link.href='scene.html?'+new URLSearchParams({scene,deck:set,mode:'study',card:inScene.indexOf(items[i])+1,token:Math.max(0,pos)});
   example.replaceChildren(node('small',lessons[scene].name+' · '+meaning),node('h2',line),node('p',zh),listen,link);
   if(hear)hearContext({text:term,role});
 }
 items.forEach(([term,meaning],i)=>{const b=node('button','');b.append(node('strong',term),node('span',meaning));b.onclick=()=>select(i,true);options.append(b)});
 select(Math.max(0,items.findIndex(x=>x[0]===query.get('word'))),false);
}
