/* MEU T21 — interações */
(function(){
  var BASE = (document.body && document.body.getAttribute('data-base')) || '/';
  var $ = function(s,c){return (c||document).querySelector(s)};
  var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  // menu mobile
  var bm = $('.btn-menu'), menu = $('.menu');
  if(bm && menu){ bm.addEventListener('click', function(){ var a = menu.classList.toggle('aberto'); bm.setAttribute('aria-expanded', a); }); }

  // barra de progresso de leitura + botão topo
  var prog = $('.progresso'), topo = $('.topo-voltar'), art = $('.conteudo');
  function rolar(){
    var y = window.scrollY;
    if(prog && art){
      var r = art.getBoundingClientRect(), total = art.offsetHeight - window.innerHeight + 200;
      var p = Math.min(100, Math.max(0, (-r.top + 120) / total * 100));
      prog.style.width = p + '%';
    }
    if(topo){ topo.classList.toggle('visivel', y > 900); }
  }
  window.addEventListener('scroll', rolar, {passive:true}); rolar();
  if(topo){ topo.addEventListener('click', function(){ window.scrollTo({top:0}); }); }

  // sumário ativo
  var links = $$('.toc a');
  if(links.length && 'IntersectionObserver' in window){
    var obs = new IntersectionObserver(function(ents){
      ents.forEach(function(e){
        if(e.isIntersecting){
          links.forEach(function(l){ l.classList.toggle('ativo', l.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, {rootMargin:'-90px 0px -70% 0px'});
    $$('.conteudo h2[id]').forEach(function(h){ obs.observe(h); });
  }

  // animação de entrada
  if('IntersectionObserver' in window){
    var ob2 = new IntersectionObserver(function(ents){
      ents.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('visto'); ob2.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -40px 0px'});
    $$('.anima').forEach(function(el){ ob2.observe(el); });
  } else { $$('.anima').forEach(function(el){ el.classList.add('visto'); }); }

  // copiar link
  var cp = $('.compartilhar .cp');
  if(cp){ cp.addEventListener('click', function(){
    try{ navigator.clipboard.writeText(location.href); cp.textContent = 'Link copiado!'; }
    catch(e){ cp.textContent = location.href; }
  }); }

  // busca
  var indice = null;
  function carregar(cb){
    if(indice) return cb(indice);
    fetch(BASE + 'busca.json').then(function(r){return r.json()}).then(function(d){ indice = d; cb(d); }).catch(function(){ cb([]); });
  }
  function norm(t){ return (t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
  function buscar(q, cb){
    carregar(function(d){
      var termos = norm(q).split(/\s+/).filter(Boolean);
      if(!termos.length) return cb([]);
      var res = d.map(function(a){
        var alvo = norm(a.t + ' ' + a.d + ' ' + a.k + ' ' + a.c), s = 0;
        termos.forEach(function(t){ if(alvo.indexOf(t) > -1) s += 1; if(norm(a.t).indexOf(t) > -1) s += 2; });
        return {a:a, s:s};
      }).filter(function(x){ return x.s >= termos.length; }).sort(function(x,y){ return y.s - x.s; });
      cb(res.map(function(x){ return x.a; }));
    });
  }
  function desenhar(lista, ul){
    ul.innerHTML = lista.length ? lista.slice(0,30).map(function(a){
      return '<li><a href="' + BASE + a.u.replace(/^\//,'') + '"><strong>' + a.t + '</strong><small>' + a.c + ' · ' + a.d + '</small></a></li>';
    }).join('') : '<li style="padding:12px;color:#5b6478">Nenhum artigo encontrado. Tente outra palavra.</li>';
  }
  var ov = $('.overlay-busca'), inp = $('.overlay-busca input'), ul = $('.overlay-busca .lista-resultados');
  $$('.btn-busca').forEach(function(b){ b.addEventListener('click', function(){ ov.classList.add('aberto'); setTimeout(function(){ inp.focus(); }, 50); }); });
  if(ov){
    ov.addEventListener('click', function(e){ if(e.target === ov) ov.classList.remove('aberto'); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') ov.classList.remove('aberto'); });
    inp.addEventListener('input', function(){ buscar(inp.value, function(r){ desenhar(r, ul); }); });
  }
  // página de busca
  var pg = $('#pagina-busca');
  if(pg){
    var q = new URLSearchParams(location.search).get('q') || '';
    var campo = $('#campo-busca'); campo.value = q;
    var ulp = $('#resultados');
    var rodar = function(){ buscar(campo.value, function(r){ desenhar(r, ulp); $('#qtd').textContent = campo.value ? r.length + ' resultado(s) para "' + campo.value + '"' : ''; }); };
    campo.addEventListener('input', rodar); if(q) rodar();
  }

  // cookies + Consent Mode
  var bx = $('.cookies');
  function lerConsent(){ try{ return localStorage.getItem('meut21_consent'); }catch(e){ return null; } }
  function salvar(v){ try{ localStorage.setItem('meut21_consent', v); }catch(e){} }
  function aplicar(v){
    if(typeof gtag === 'function'){
      var g = v === 'sim' ? 'granted' : 'denied';
      gtag('consent','update',{ad_storage:g, ad_user_data:g, ad_personalization:g, analytics_storage:g});
    }
  }
  var c = lerConsent();
  if(c){ aplicar(c); } else if(bx){ bx.classList.add('mostrar'); }
  if(bx){
    $('.aceitar', bx).addEventListener('click', function(){ salvar('sim'); aplicar('sim'); bx.classList.remove('mostrar'); });
    $('.recusar', bx).addEventListener('click', function(){ salvar('nao'); aplicar('nao'); bx.classList.remove('mostrar'); });
  }
  $$('.reabrir-cookies').forEach(function(b){ b.addEventListener('click', function(e){ e.preventDefault(); if(bx) bx.classList.add('mostrar'); }); });
})();
/* modo noturno */
(function(){
  var b=document.querySelector('.btn-tema'); if(!b) return;
  var root=document.documentElement, meta=document.querySelector('meta[name="theme-color"]');
  function aplicar(t){ root.setAttribute('data-tema',t); b.setAttribute('aria-label', t==='escuro'?'Ativar modo claro':'Ativar modo noturno'); b.setAttribute('aria-pressed', t==='escuro'?'true':'false'); if(meta) meta.setAttribute('content', t==='escuro'?'#0f1420':'#0A47B8'); }
  aplicar(root.getAttribute('data-tema')||'claro');
  b.addEventListener('click',function(){ var t=root.getAttribute('data-tema')==='escuro'?'claro':'escuro'; aplicar(t); try{localStorage.setItem('tema',t);}catch(e){} });
})();

// ===== Ouvir artigo (leitura em voz alta, grátis, sem internet extra) =====
(function(){
  var b=document.querySelector('.btn-ouvir'); if(!b||!('speechSynthesis' in window)) return;
  b.hidden=false; var falando=false, lbl=b.querySelector('span');
  function texto(){
    var partes=[document.querySelector('.artigo-topo h1')];
    document.querySelectorAll('.conteudo > *').forEach(function(el){ if(!el.matches('table,.toc,.toc-mobile,script,style,.anuncio,figure,form')) partes.push(el); });
    return partes.filter(Boolean).map(function(el){return el.innerText}).join('. ').replace(/\s+/g,' ');
  }
  function parar(){ speechSynthesis.cancel(); falando=false; lbl.textContent='Ouvir artigo'; b.classList.remove('ativo'); }
  b.addEventListener('click',function(){
    if(falando){ parar(); return; }
    var t=texto(), pedacos=t.match(/[^.!?]+[.!?]*/g)||[t], vozes=speechSynthesis.getVoices(), voz=vozes.filter(function(v){return /pt[-_]BR/i.test(v.lang)})[0]||vozes.filter(function(v){return /^pt/i.test(v.lang)})[0];
    speechSynthesis.cancel(); falando=true; lbl.textContent='Parar leitura'; b.classList.add('ativo');
    pedacos.forEach(function(p,i){ var u=new SpeechSynthesisUtterance(p.trim()); u.lang='pt-BR'; if(voz)u.voice=voz; u.rate=1; if(i===pedacos.length-1)u.onend=parar; speechSynthesis.speak(u); });
  });
  window.addEventListener('pagehide',parar);
})();

// ===== Caixinha de mensagem (FormSubmit -> e-mail) =====
(function(){
  document.querySelectorAll('.form-desabafo').forEach(function(f){
    var st=f.querySelector('.form-status'), bt=f.querySelector('button[type=submit]'), em=f.getAttribute('data-email');
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(f.querySelector('.mel').value) return;
      var d={nome:f.nome.value,email:f.email.value,assunto:f.assunto.value,mensagem:f.mensagem.value,_subject:'MEU T21 - '+f.assunto.value,_template:'box',_captcha:'false',pagina:location.href};
      bt.disabled=true; st.textContent='Enviando...';
      fetch('https://formsubmit.co/ajax/'+em,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(d)})
        .then(function(r){return r.json()}).then(function(r){
          if(r && (r.success==='true'||r.success===true)){ st.textContent='Mensagem enviada! Obrigado por confiar na gente. 💛'; f.reset(); }
          else throw 0;
        }).catch(function(){
          st.innerHTML='Não conseguimos enviar por aqui. <a href="mailto:'+em+'?subject='+encodeURIComponent('MEU T21 - '+d.assunto)+'&body='+encodeURIComponent(d.mensagem)+'">Toque aqui para enviar pelo seu e-mail</a>.';
        }).finally(function(){bt.disabled=false;});
    });
  });
})();
