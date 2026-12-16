(function(){
  var b=document.getElementById('menuBtn'),m=document.getElementById('menu');
  if(b&&m){b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');});}
  var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
  var f=document.getElementById('smsForm');
  if(f){f.addEventListener('submit',function(e){
    e.preventDefault();
    var n=f.n.value.trim(),ph=f.ph?f.ph.value.trim():"",a=f.a.value.trim(),msg=f.m.value.trim();
    var t="Hi, this is "+(n||"a parent")+". ";
    if(a)t+="My child is "+a+". ";
    if(ph)t+="My number is "+ph+". ";
    t+=msg||"I'd like to ask about openings at T's Academy.";
    window.location.href="sms:"+f.getAttribute('data-sms')+"?&body="+encodeURIComponent(t);
  });}
})();
