(()=>{
  const form=document.querySelector('.rsvp-form'), count=form.elements.count;
  const list=document.querySelector('#guests'), template=document.querySelector('#person');
  const submit=form.querySelector('[type=submit]'), status=document.querySelector('#rsvp-status'), again=document.querySelector('#another');
  const it=document.documentElement.lang.startsWith('it');
  const endpoint='https://script.google.com/macros/s/AKfycby16R3RdNNXXKXSk-s0Wm-oocxv0AdQGWF7M0Mq3MDw9yEvZrTUUddhbBm2vDbLsxdQhg/exec';
  let people=[], busy=false;
  function make(i){
    const row=template.content.firstElementChild.cloneNode(true);
    const {guest,attend,menu,notes}=row.elements;
    row.querySelector('legend').textContent=(it?'Ospite ':'Guest ')+(i+1);
    guest.autocomplete='section-person'+i+' name';
    const dinner=row.querySelector('fieldset');
    function sync(){
      dinner.disabled=dinner.hidden=attend.value!=='yes';
      dinner.style.display=dinner.hidden?'none':'grid';
      if(dinner.hidden){menu.value='';notes.value=''}
    }
    attend.onchange=sync;sync();
    return {row,guest,attend,menu,notes,done:false};
  }
  function resize(){
    if(count.readOnly||!count.validity.valid)return;
    const size=count.valueAsNumber;
    while(list.childElementCount>size)list.lastElementChild.remove();
    while(list.childElementCount<size){
      const i=list.childElementCount;
      if(!people[i])people.push(make(i));
      list.append(people[i].row);
    }
    submit.textContent=it?(size===1?'Invia la risposta':'Invia le risposte'):'Send RSVP';
  }
  count.oninput=resize;
  form.querySelectorAll('.stepper button').forEach((b,i)=>b.onclick=()=>{
    if(count.readOnly)return;
    if(i)count.stepUp();else count.stepDown();
    resize();
  });
  resize();
  window.addEventListener('pageshow',resize);
  async function send(person){
    const {guest,attend,menu,notes}=person;
    const body=new URLSearchParams({guest:guest.value.trim(),attend:attend.value,website:form.elements.website.value});
    if(attend.value==='yes'){body.set('menu',menu.value);body.set('notes',notes.value)}
    if(!person.id)person.id=crypto.randomUUID();
    body.set('requestId',person.id);
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),30000);
    try{
      const response=await fetch(endpoint,{method:'POST',body,credentials:'omit',signal:controller.signal});
      if(!response.ok||(await response.json()).ok!==true)throw Error();
      person.done=person.row.disabled=true;
    }finally{clearTimeout(timer)}
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    if(busy)return;
    resize();
    if(!form.reportValidity())return;
    const group=people.slice(0,list.childElementCount);
    form.querySelectorAll(".stepper button").forEach(b=>b.disabled=true);count.readOnly=form.inert=busy=submit.disabled=true;
    try{
      for(const [i,p] of group.entries()){
        if(p.done)continue;
        status.textContent=(it?'Invio in corso… ':'Sending… ')+(i+1)+' / '+group.length;
        await send(p);
      }
      const n=group.length;
      status.textContent=n>1?(it?'Grazie! Abbiamo registrato le risposte per '+n+' persone.':'Thank you! We’ve recorded replies for '+n+' people.'):(it?'Grazie! Abbiamo registrato la tua risposta.':'Thank you! Your reply has been recorded.');
      form.style.display='none';again.style.display='inline-block';
      list.replaceChildren();people=[];form.reset();status.focus();
    }catch{
      const n=group.filter(p=>p.done).length;
      status.textContent=(it?'Risposte confermate':'Confirmed replies')+' '+n+' / '+group.length+(it?'. Riprova da questa pagina per completare l’invio.':'. Retry on this page to finish sending.');
      submit.textContent=it?'Riprova':'Retry';
      status.focus();
    }finally{form.inert=busy=submit.disabled=false}
  };
  again.onclick=()=>{again.style.display='none';form.style.display='grid';status.textContent='';form.querySelectorAll(".stepper button").forEach(b=>b.disabled=false);count.readOnly=false;count.value=1;resize();count.focus()};
  submit.disabled=false;
})();