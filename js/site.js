// ── NAV ──
window.addEventListener('scroll',function(){document.getElementById('nav').classList.toggle('scrolled',window.scrollY>60);});
// Menu do celular
(function(){
  var b=document.querySelector('.nav-menu'),m=document.getElementById('menu');
  if(!b||!m)return;
  function abrir(v){m.classList.toggle('aberto',v);b.setAttribute('aria-expanded',v);b.setAttribute('aria-label',v?'Fechar o menu':'Abrir o menu');}
  b.addEventListener('click',function(){abrir(!m.classList.contains('aberto'));});
  m.addEventListener('click',function(e){if(e.target.closest('a'))abrir(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')abrir(false);});
})();

// ── REVEAL ──
var rs=document.querySelectorAll('.rev');
function checkRev(){rs.forEach(function(e){if(e.getBoundingClientRect().top<window.innerHeight-50)e.classList.add('on');});}
window.addEventListener('scroll',checkRev);checkRev();

// ── CONFIGURAÇÃO ──
// GA_ID: código do Google Analytics (G-XXXXXXXXXX). Vazio = não mede nada.
// LEAD_URL: endereço que grava os leads. Vazio = o lead segue só pelo WhatsApp.
var GA_ID='G-YB66SMPQ61';
var LEAD_URL='https://script.google.com/macros/s/AKfycbw3XllRwpucY70shjUE5Wf1V_t_Bh3wLNjwg1_lRwghwtVM3oUMh3-cLJg6V7pFfbGp/exec';
var WHATSAPP='5521974666258';
// Fora do endereço oficial (prévias e testes) não mede visitas nem grava leads.
if(location.hostname!=='munduseducacao.com.br')GA_ID=LEAD_URL='';

// ── MEDIÇÃO ──
// Só estatística de visitas: os recursos de anúncio ficam desligados.
// O Analytics carrega depois da página, para não atrasar a abertura.
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments);}
function medir(evento,dados){if(GA_ID)gtag('event',evento,dados||{});}
if(GA_ID){
  gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  gtag('js',new Date());
  gtag('config',GA_ID,{allow_google_signals:false});
  window.addEventListener('load',function(){
    var ga=document.createElement('script');
    ga.async=true;ga.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
    document.head.appendChild(ga);
  });
}
document.addEventListener('click',function(e){
  var a=e.target.closest('a[href*="wa.me"]');
  if(a)medir('click_whatsapp',{pagina:location.pathname});
});

// ── LEADS ──
// A mensagem do WhatsApp diz de onde a pessoa veio, para etiquetar o lead.
// A origem do link (utm_source) vale para a visita inteira.
var origemVisita=new URLSearchParams(location.search).get('utm_source')||'';
var campanhaVisita=new URLSearchParams(location.search).get('utm_campaign')||'';
try{
  if(origemVisita){sessionStorage.setItem('origem',origemVisita);sessionStorage.setItem('campanha',campanhaVisita);}
  else{origemVisita=sessionStorage.getItem('origem')||'';campanhaVisita=sessionStorage.getItem('campanha')||'';}
}catch(e){}
var saudacao={instagram:'Olá! Vim pelo Instagram.',google:'Olá! Vim pelo anúncio do Google.'}[origemVisita.toLowerCase()]||'Olá! Vim pelo site.';
document.querySelectorAll('a[href*="wa.me"]').forEach(function(a){
  // Há páginas que codificam o "!" como %21: compara o texto já decodificado.
  var u=new URL(a.href),t=u.searchParams.get('text');
  if(t&&t.indexOf('Olá! Vim pelo site.')===0)a.href=u.origin+u.pathname+'?text='+encodeURIComponent(t.replace('Olá! Vim pelo site.',saudacao));
});
var leadQuiz=null;
var leadContado=false;
// Não coloca nome, telefone nem e-mail no dataLayer (regra do GA4 e LGPD).
function registrarLead(lead,origem){
  // Quem faz o teste e depois manda o formulário conta como um lead só.
  if(!leadContado){leadContado=true;medir('generate_lead',{origem_formulario:origem,curso:lead.curso||'(não informado)',pagina:location.pathname});}
  if(!LEAD_URL)return;
  var body=new URLSearchParams(lead);
  body.append('origem',origem);
  body.append('pagina',location.pathname);
  body.append('utm_source',origemVisita);
  body.append('utm_campaign',campanhaVisita);
  fetch(LEAD_URL,{method:'POST',mode:'no-cors',keepalive:true,body:body}).catch(function(){});
}

// ── SCROLL ──
// Leva ao formulário já com o curso escolhido e os dados do teste vocacional.
function scrollCaptura(curso){
  var sel=document.getElementById('fCurso');
  var busca=document.getElementById('hCurso');
  var c=curso||(busca?busca.value:'');
  if(sel&&c){
    Array.prototype.forEach.call(sel.options,function(o){if(o.text===c)sel.value=o.value;});
  }
  if(leadQuiz&&document.getElementById('fNome')){
    document.getElementById('fNome').value=leadQuiz.nome;
    document.getElementById('fWpp').value=leadQuiz.whatsapp;
    document.getElementById('fEmail').value=leadQuiz.email;
  }
  document.getElementById('captura').scrollIntoView({behavior:'smooth'});
}

// ── BUSCA DO TOPO ──
// Curso, ingresso ou cidade com página própria abre a página; o resto segue para o formulário.
var PAGINAS_BUSCA={
  'Bolsa ENEM':'/bolsa-pelo-enem-belford-roxo',
  'PROUNI':'/prouni-belford-roxo',
  'ENCCEJA':'/encceja-faculdade-belford-roxo',
  'Bolsa Promocional':'/bolsas-promocionais',
  'Convênio':'/convenios-empresas',
  'Transferência':'/transferencia-de-faculdade-com-desconto',
  'Rio de Janeiro':'/faculdade-com-bolsa-rio-de-janeiro',
  'Niterói':'/faculdade-com-bolsa-niteroi',
  'São Gonçalo':'/faculdade-com-bolsa-sao-goncalo',
  'Nova Iguaçu':'/faculdade-com-bolsa-nova-iguacu',
  'Duque de Caxias':'/faculdade-com-bolsa-duque-de-caxias',
  'São João de Meriti':'/faculdade-com-bolsa-sao-joao-de-meriti',
  'Mesquita':'/faculdade-com-bolsa-mesquita',
  'Belford Roxo':'/faculdade-com-bolsa-belford-roxo',
  'Guapimirim':'/faculdade-com-bolsa-guapimirim'
};
function buscarBolsa(){
  function v(id){var e=document.getElementById(id);return e?e.value:'';}
  var curso=v('hCurso'),destino='';
  if(curso){
    var cartao=document.querySelector('.c-card[data-curso="'+curso+'"] a.c-card-cta');
    if(cartao)destino=cartao.getAttribute('href');
  }else destino=PAGINAS_BUSCA[v('hModal')||v('hCidade')]||'';
  if(destino)location.href=destino;else scrollCaptura();
}

// ── CAROUSEL ──
var cards=document.querySelectorAll('.c-card');
var cIdx=0;
function buildCarousel(){
  var dots=document.getElementById('carouselDots');
  cards.forEach(function(el,i){
    el.addEventListener('click',function(){
      var n=cards.length,diff=(i-cIdx+n)%n;
      if(diff===1||diff===2)carouselNext();
      else if(diff===n-1||diff===n-2)carouselPrev();
      else if(diff===0){var l=el.querySelector('a.c-card-cta');if(l)location.href=l.href;} // o cartão do meio abre a página do curso
    });
    el.querySelector('.c-card-cta').addEventListener('click',function(e){
      e.stopPropagation();
      if(this.tagName==='A')return; // curso com página própria
      scrollCaptura(el.dataset.curso);
    });
    var dot=document.createElement('div');
    dot.className='c-dot';
    dot.onclick=function(){cIdx=i;updateCarousel();};
    dots.appendChild(dot);
  });
  updateCarousel();
}
function updateCarousel(){
  var n=cards.length;
  cards.forEach(function(card,i){
    var diff=(i-cIdx+n)%n;
    card.className='c-card '+(diff===0?'pos-center':diff===1?'pos-right':diff===n-1?'pos-left':diff===2?'pos-far-right':diff===n-2?'pos-far-left':'pos-hidden');
  });
  document.querySelectorAll('.c-dot').forEach(function(d,i){d.classList.toggle('active',i===cIdx);});
}
function carouselNext(){cIdx=(cIdx+1)%cards.length;updateCarousel();}
function carouselPrev(){cIdx=(cIdx-1+cards.length)%cards.length;updateCarousel();}
if(cards.length){buildCarousel();setInterval(carouselNext,4000);}

// ── LEAD FORM ──
function submitForm(){
  var n=document.getElementById('fNome').value.trim();
  var w=document.getElementById('fWpp').value.trim();
  var e=document.getElementById('fEmail').value.trim();
  var c=document.getElementById('fCurso').value;
  if(!n||!w||!e||!c){
    alert('Por favor, preencha todos os campos.');
    return;
  }
  if(document.querySelector('[name="bot-field"]').value)return;

  registrarLead({nome:n,whatsapp:w,email:e,curso:c},'formulario');

  // Páginas de forma de ingresso informam a modalidade em data-ingresso.
  var ing=document.querySelector('form[data-ingresso]');
  ing=ing?'\nForma de ingresso: '+ing.dataset.ingresso+'.':'';
  var msg=saudacao+' Meu nome é '+n+'.\nTenho interesse no curso de *'+c+'* e gostaria de saber mais sobre as bolsas de estudo.'+ing;
  var waUrl='https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(msg);
  window.open(waUrl,'_blank');

  document.getElementById('formCard').innerHTML=
    '<div class="form-success-box"><span class="sicon">✅</span><h3>Redirecionando para o WhatsApp!</h3>'+
    '<p>Falta só enviar a mensagem. Caso o WhatsApp não abra automaticamente, '+
    '<a href="'+waUrl+'" target="_blank" rel="noopener" style="color:#85CB3F;text-decoration:underline;">clique aqui</a>.</p></div>';
}

// ── QUIZ VOCACIONAL ──
var qStep=0;
var qAnswers=[];
var qData=[
  {
    q:'Como você se descreveria?',
    sub:'Escolha a opção que mais combina com você',
    opts:[
      {svg:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',l:'Comunicativo e sociável'},
      {svg:'<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',l:'Analítico e detalhista'},
      {svg:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',l:'Organizado e metódico'},
      {svg:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',l:'Cuidador e empático'}
    ]
  },
  {
    q:'O que mais te motiva no trabalho?',
    sub:'Pense no que te faz levantar todo dia',
    opts:[
      {svg:'<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',l:'Bater metas e resultados'},
      {svg:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/>',l:'Ajudar e impactar pessoas'},
      {svg:'<polygon points="12 2 2 7 12 22 22 7 12 2"/>',l:'Criar e construir soluções'},
      {svg:'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',l:'Crescer e ser referência'}
    ]
  },
  {
    q:'Onde você se imagina trabalhando?',
    sub:'Pense no seu ambiente ideal',
    opts:[
      {svg:'<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',l:'Escritório ou home office'},
      {svg:'<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',l:'Escola, hospital ou social'},
      {svg:'<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',l:'Indústria ou logística'},
      {svg:'<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',l:'Em campo, com autonomia'}
    ]
  },
  {
    q:'O que você faz bem naturalmente?',
    sub:'Seja honesto — seus talentos apontam o caminho',
    opts:[
      {svg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',l:'Convencer e negociar'},
      {svg:'<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',l:'Programar e resolver problemas técnicos'},
      {svg:'<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',l:'Ensinar, orientar e cuidar'},
      {svg:'<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',l:'Organizar, planejar e liderar'}
    ]
  },
  {
    q:'Qual é sua maior motivação hoje?',
    sub:'O que você quer conquistar com sua graduação?',
    opts:[
      {svg:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',l:'Estabilidade e emprego garantido'},
      {svg:'<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',l:'Crescimento de carreira'},
      {svg:'<circle cx="12" cy="12" r="10"/><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"/>',l:'Impacto social e transformação'},
      {svg:'<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',l:'Empreender e ter meu negócio'}
    ]
  },
  {
    q:'Quanto tempo você quer se dedicar?',
    sub:'Isso nos ajuda a indicar o curso ideal',
    opts:[
      {svg:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',l:'2 anos — quero rápido e prático'},
      {svg:'<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',l:'3 a 4 anos — quero completo'},
      {svg:'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',l:'Não importa — quero o melhor'},
      {svg:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',l:'Quero flexibilidade de horário'}
    ]
  }
];
var resultMap=[
  {cursos:['Gestão Comercial','Administração','Marketing Digital'],perfil:'Perfil Gestor e Empreendedor',desc:'Você tem perfil de liderança e visão de negócios. Cursos de gestão vão potencializar seu crescimento.'},
  {cursos:['Análise e Desenvolvimento de Sistemas','Gestão Comercial','Logística'],perfil:'Perfil Analítico e Tecnológico',desc:'Você pensa de forma lógica e gosta de resolver problemas. Tecnologia e sistemas são o seu caminho.'},
  {cursos:['Recursos Humanos','Pedagogia','Serviço Social'],perfil:'Perfil Humanista e Colaborativo',desc:'Você tem vocação para cuidar, ensinar e transformar vidas. Sua graduação vai ampliar esse impacto.'},
  {cursos:['Administração','Logística','Gestão Comercial'],perfil:'Perfil Estratégico e Operacional',desc:'Você é organizado, prático e focado em resultados. Gestão e operações são onde você brilha.'},
  {cursos:['Educação Física','Pedagogia','Serviço Social'],perfil:'Perfil Social e Comunitário',desc:'Você se importa com pessoas e comunidade. Cursos voltados ao bem-estar e educação são ideais.'},
  {cursos:['Marketing Digital','Administração','Análise e Desenvolvimento de Sistemas'],perfil:'Perfil Criativo e Inovador',desc:'Você combina criatividade com visão estratégica. Marketing e tecnologia vão acelerar sua carreira.'}
];
function openQuiz(){qStep=0;qAnswers=[];renderQuiz();document.getElementById('quizModal').classList.add('open');document.body.style.overflow='hidden';}
function closeQuiz(){document.getElementById('quizModal').classList.remove('open');document.body.style.overflow='';}
function renderQuiz(){
  var total=qData.length;
  var pct=qStep<=total?(qStep/total)*100:100;
  document.getElementById('qBar').style.width=pct+'%';
  var lbl=qStep<total?'Pergunta '+(qStep+1)+' de '+total:qStep===total?'Quase lá!':'Resultado';
  document.getElementById('qLabel').textContent=lbl;
  var b=document.getElementById('qBody');
  if(qStep<total){
    var s=qData[qStep];
    b.innerHTML='<div class="mq">'+s.q+'</div><div class="mq-sub">'+s.sub+'</div>'+
      '<div class="mopts">'+s.opts.map(function(o,i){
        return '<button class="mopt" onclick="qNext('+i+')">'+
          '<svg viewBox="0 0 24 24" style="width:28px;height:28px;stroke:var(--verde);fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0">'+o.svg+'</svg>'+
          o.l+'</button>';
      }).join('')+'</div>';
  }else if(qStep===total){
    b.innerHTML='<div class="mf-intro"><span class="mf-intro-icon">✅</span><h4>Perfil identificado!</h4><p>Preencha para ver quais graduações combinam com você</p></div>'+
      '<input class="mfinput" type="text" id="qNome" placeholder="Seu nome completo"/>'+
      '<input class="mfinput" type="tel" id="qWpp" placeholder="WhatsApp com DDD"/>'+
      '<input class="mfinput" type="email" id="qEmail" placeholder="Seu melhor e-mail"/>'+
      '<button class="msub" onclick="submitQuiz()">Ver meu resultado</button>'+
      '<div class="mprivacy"><svg viewBox="0 0 24 24" style="width:12px;height:12px;stroke:#94a3b8;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Seus dados são protegidos</div>';
  }else{
    document.getElementById('qBar').style.width='100%';
    document.getElementById('qLabel').textContent='Resultado';
    var idx=qAnswers.length>0?qAnswers[0]%resultMap.length:0;
    var r=resultMap[idx];
    b.innerHTML='<div class="mdone">'+
      '<div class="mdone-top">'+
        '<span class="mdone-emoji">🎓</span>'+
        '<h3>'+r.perfil+'</h3>'+
        '<p>'+r.desc+'</p>'+
      '</div>'+
      '<div class="mdone-cursos">'+r.cursos.map(function(c){
        return '<div class="mdone-curso">'+
          '<svg viewBox="0 0 24 24" style="width:22px;height:22px;stroke:var(--verde);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>'+
          '<div class="mdone-curso-info"><span class="mdone-curso-nome">'+c+'</span><span class="mdone-curso-tag">Bolsa de até 80% disponível</span></div>'+
        '</div>';
      }).join('')+'</div>'+
      '<button class="mdone-btn" onclick="closeQuiz();scrollCaptura(\''+r.cursos[0]+'\')">Garantir minha bolsa agora</button>'+
    '</div>';
  }
}
function qNext(i){qAnswers.push(i);qStep++;renderQuiz();}
function submitQuiz(){
  var n=document.getElementById('qNome')?document.getElementById('qNome').value.trim():'';
  var w=document.getElementById('qWpp')?document.getElementById('qWpp').value.trim():'';
  var em=document.getElementById('qEmail')?document.getElementById('qEmail').value.trim():'';
  if(!n||!w||!em){alert('Preencha todos os campos!');return;}
  leadQuiz={nome:n,whatsapp:w,email:em};
  registrarLead({nome:n,whatsapp:w,email:em,curso:''},'teste-vocacional');
  qStep=qData.length+1;renderQuiz();
}
if(document.getElementById('quizModal'))document.getElementById('quizModal').addEventListener('click',function(e){if(e.target===this)closeQuiz();});


// ── TOUCH SWIPE ──
(function(){
  var el=document.getElementById('carouselTrack');
  if(!el)return;
  var sx=0;
  el.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
  el.addEventListener('touchend',function(e){
    var dx=e.changedTouches[0].clientX-sx;
    if(Math.abs(dx)>40){if(dx<0)carouselNext();else carouselPrev();}
  },{passive:true});
})();
