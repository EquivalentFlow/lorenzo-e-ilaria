(()=>{
  const form=document.querySelector('.rsvp-form'), fields=form.elements;
  const dinner=form.querySelector('fieldset'), button=form.querySelector('button');
  const status=document.querySelector('#rsvp-status'), again=document.querySelector('#another');
  const it=document.documentElement.lang.startsWith('it');
  let last='',id='',busy=false;
  function sync(){
    dinner.disabled=dinner.hidden=fields.attend.value!=='yes';
    dinner.style.display=dinner.hidden?'none':'grid';
    if(dinner.hidden){fields.notes.value='';fields.menu.value=''}
  }
  fields.attend.addEventListener('change',sync);
  window.addEventListener('pageshow',sync);
  sync();
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy)return;
    const body=new URLSearchParams(new FormData(form));
    form.inert=busy=button.disabled=true;
    status.textContent=it?'Invio in corso…':'Sending…';
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
    try{
      if(last!==body.toString()){id=crypto.randomUUID();last=body.toString()}
      body.set('requestId',id);
      const response=await fetch('https://script.google.com/macros/s/AKfycby16R3RdNNXXKXSk-s0Wm-oocxv0AdQGWF7M0Mq3MDw9yEvZrTUUddhbBm2vDbLsxdQhg/exec',{method:'POST',body,credentials:'omit',signal:controller.signal});
      if(!response.ok||(await response.json()).ok!==true)throw Error();
      const yes=fields.attend.value==='yes';
      form.reset();sync();last='';
      form.style.display='none';
      status.textContent=it?(yes?'Grazie, abbiamo registrato la tua presenza. Ci vediamo a Verona!':'Grazie per averci avvisato. Ci mancherai!'):(yes?'Thank you for confirming. See you in Verona!':'Thank you for letting us know. We’ll miss you!');
      again.style.display='inline-block';
      status.focus();
    }catch{
      status.textContent=it?'Non abbiamo potuto verificare l’invio. Riprova senza chiudere la pagina o contattaci direttamente.':'We couldn’t verify your reply. Please retry on this page or contact us directly.';
    }finally{clearTimeout(timer);form.inert=busy=button.disabled=false}
  });
  again.onclick=()=>{again.style.display='none';form.style.display='grid';status.textContent='';fields.guest.focus()};
  button.disabled=false;
})();