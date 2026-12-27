<script>
  import { onMount, tick } from 'svelte'
  import { ArrowDown, ArrowUp, CalendarDays, ChevronDown, Menu, X, Pause, Play, Clock3, Flag, Mouse, ExternalLink } from '@lucide/svelte'
  const links = [['inicio','Início'],['projeto','O projeto'],['oficina','A oficina'],['competicao','Competição']]
  const hints = ['Vamos separar as peças?', 'Veja como as rodas se encaixam.', 'É hora de ligar os sensores!', 'Como o carrinho decide para onde ir?', 'Experimente uma curva mais fechada.']
  const guide = {
    projeto:'Este é o robô que você vai montar!',
    competicao:'Vamos ver a sua dupla na pista?'
  }
  const steps = [
    ['Conheça o kit','Antes de montar, identifique o chassi, as rodas, os motores DC, o suporte de pilhas, a protoboard e o Arduino. Os fios vão ligar cada componente ao circuito.','540','Kit de materiais organizado na bancada'],
    ['Monte o chassi','Fixe os motores na base, encaixe as rodas e distribua os componentes. O robô precisa rodar livremente e manter os sensores próximos ao chão.','407','Carrinho montado sobre um chassi de madeira'],
    ['Conecte o circuito','Os sensores infravermelhos percebem o contraste da pista. A ponte H recebe comandos do Arduino e controla o sentido de rotação de cada motor.','60','Placa e motores instalados sobre o chassi amarelo'],
    ['Programe o Arduino','Em C++, a função setup() configura os pinos. A função loop() lê os sensores repetidamente e decide quando seguir em frente ou corrigir a direção.','code',''],
    ['Teste e ajuste','Observe o carrinho nas curvas. Ajuste a posição dos sensores e a resposta dos motores, teste novamente e compare os trajetos.','339','Robô com os sensores voltados para a faixa preta']
  ]
  const sponsors=['FACEPE','Fundação Bitury','Jardim Digital','UFRPE','Instituto Federal de Pernambuco – Campus Belo Jardim','Instituto Conceição Moura']
  let selected=$state(0),menu=$state(false),current=$state('inicio'),paused=$state(false)
  let progress=$state(0),ready=$state(false),visible=$state(true)
  
  let canvas,hero,menuButton
  async function toggleStep(i,button){
    selected=selected===i?-1:i
    await tick()
    if(selected===i && (button.getBoundingClientRect().top<90 || button.getBoundingClientRect().bottom>innerHeight*.55))
      button.scrollIntoView({block:'start'})
  }
  onMount(()=>{
    let destroy,disposed=false
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const motion=()=>paused=media.matches
    motion()
    media.addEventListener('change',motion)
    const sections=[...document.querySelectorAll('main section[id]')]
    const update=()=>{
      current=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.5).at(-1)?.id||'inicio'
      progress=Math.min(1,scrollY/hero.offsetHeight)
      visible=hero.getBoundingClientRect().bottom>0
    }
    update()
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting) continue
        entry.target.classList.add('entered')
        observer.unobserve(entry.target)
      }
    })
    document.querySelectorAll('main section:not(#inicio)').forEach(section=>observer.observe(section))
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    import('./robot.js').then(({createRobot})=>{
      if(disposed||!canvas.getContext('webgl2',{alpha:true,antialias:true}))return
      destroy=createRobot(canvas,()=>({paused:paused||!visible}))
      ready=true
    }).catch(()=>ready=false)
    return ()=>{disposed=true;observer.disconnect();destroy?.();window.removeEventListener('scroll',update);window.removeEventListener('resize',update);media.removeEventListener('change',motion)}
  })
</script>

<svelte:window onkeydown={e=>{if(e.key==='Escape'&&menu){menu=false;menuButton.focus()}}}/>
{#snippet logo()}
  <a href="#inicio" class="brand flex items-center gap-2" onclick={()=>menu=false}>
    <img src="/marca.svg" width="52" height="52" alt=""/>
    <span>Imersão em<strong>Robótica</strong></span>
  </a>
{/snippet}
{#snippet portrait(id)}
  <div class="portrait">
    {#if id==='oficina'}
      <div class="workbench" aria-hidden="true">
        <div class="platform"><div></div></div>
      </div>
    {/if}
    <p class="hint">{guide[id]??hints[selected]??'Escolha uma etapa!'}</p>
    <img src={'/'+id+'.webp'} width="1024" height="1024" alt=""/>
  </div>
{/snippet}
<div class={{paused}}>
<header class={{solid:progress>.04||menu}}>
  <div class="wrap flex justify-between items-center">
    {@render logo()}
    <nav class={{open:menu}} aria-label="Principal">
      {#each links as [id,name]}
        <a href={'#'+id} aria-current={current===id?'location':undefined} onclick={()=>menu=false}>{name}</a>
      {/each}
    </nav>
    <a href="#programacao" class="schedule flex gap-2 items-center" aria-current={current==='programacao'?'location':undefined} onclick={()=>menu=false}><CalendarDays size={18}/>Programação</a>
    <button class="md:hidden" aria-label={menu?'Fechar menu':'Abrir menu'} aria-expanded={menu} bind:this={menuButton} onclick={()=>menu=!menu}>{#if menu}<X/>{:else}<Menu/>{/if}</button>
  </div>
</header>
<main>
<div class="journey">
  <section id="inicio" bind:this={hero}>
    <div class="actor" aria-hidden="true">
      <img hidden={ready} src="/mascote.png" alt=""/>
      <canvas bind:this={canvas} class={{ready}} onwebglcontextlost={()=>ready=false}></canvas>
    </div>
    <div class="stars" aria-hidden="true">
      {#each Array(165) as _,i}
        <i style:left={((i*79.373)%100)+'%'} style:top={((i*i*13.573)%100)+'%'} style:opacity={.18+(i%7)/10} style:width={(i%5===0?3:1.5)+'px'}></i>
      {/each}
    </div>
    {#each [false,true] as reverse}
      <svg class={['circuit',{reverse}]} viewBox="0 0 450 500" fill="none" aria-hidden="true">
        {#each ['M-5 44H62L144 126H202','M-5 95H68L136 163H244L299 218H358','M-5 168H50L103 221H187','M-5 245H71L102 276H222L264 318H315','M-5 367H65L126 306H183','M-5 412H88L151 349H205','M-5 472H106L176 402H239L291 350H395'] as path,i}
          <g class={{gold:reverse?i===2||i===5:i===0||i===3}}>
            <path d={path} stroke="currentColor" stroke-width={i%2?2.5:1.6}/>
            <circle cx={[202,358,187,315,183,205,395][i]} cy={[126,218,221,318,306,349,350][i]} r={i%3?5:7} fill="#061c47" stroke="currentColor" stroke-width="3"/>
          </g>
        {/each}
      </svg>
    {/each}
    <div class="floor"></div>
    <div class="platform" aria-hidden="true"><div></div></div>
    <h1><span>Imersão em</span><b>Robótica</b></h1>
    <div class="intro">
      <p>Oficina de robô seguidor de linha</p>
      <a class="primary" href="#projeto">Conhecer a oficina <ArrowDown size={19} strokeWidth={2.5}/></a>
    </div>
    <a class="scroll items-center gap-2 hidden md:flex" href="#projeto"><Mouse size={19}/>Role para explorar</a>
  </section>
  <section id="projeto" class="chapter wrap">
    <div class="edges" aria-hidden="true"><i></i></div>
    <div class="copy">
      <div class="kicker">UFRPE • Unidade Acadêmica de Belo Jardim</div>
      <h2>Uma linha preta, duas rodas e um desafio.</h2>
      <p>A Imersão em Robótica 2.0 apresenta a robótica competitiva a quem está começando. Na oficina Buzz Line, sua dupla monta e programa um carrinho para percorrer uma faixa preta sobre fundo branco no menor tempo possível.</p>
      <figure><img src="/60.jpeg" alt="Robô seguidor de linha amarelo com rodas, placa e sensores"/><figcaption>Como o robô sabe quando virar? Os sensores leem a pista e o Arduino comanda os motores.</figcaption></figure>
    </div>
    {@render portrait('projeto')}
  </section>
  <section id="oficina" class="chapter wrap">
    <div class="edges" aria-hidden="true"><i></i></div>
    <div class="copy">
      <div class="kicker">A oficina</div><h2>Da bancada à pista</h2>
      <p>Explore cada etapa da construção do robô.</p>
      {#each steps as [title,body,photo,alt],i}
        <div class={['step',{active:i===selected}]}>
          <h3><button aria-expanded={selected===i} aria-controls={'step'+i} onclick={event=>toggleStep(i,event.currentTarget)}>
            <span>0{i+1}</span>{title}<ChevronDown size={21}/>
          </button></h3>
          <div id={'step'+i} hidden={selected!==i}>
            <p>{body}</p>
            {#if photo==='code'}
              <pre><code>{'void loop() {\n  lerSensores();\n  ajustarMotores();\n}'}</code></pre>
            {:else}
              <img loading="lazy" src={'/'+photo+'.jpeg'} {alt}/>
            {/if}
          </div>
        </div>
      {/each}
    </div>
    {@render portrait('oficina')}
  </section>
  <section id="competicao" class="chapter wrap">
    <div class="edges" aria-hidden="true"><i></i></div>
    <div class="copy">
      <div class="kicker"><Flag size={18}/>Competição em duplas</div>
      <h2>Quem completa a pista em menos tempo?</h2>
      <p>Na disputa final, o robô percorre a pista por conta própria. Cada curva mostra como a dupla ajustou os sensores, a velocidade e as decisões do programa.</p>
      <figure><img loading="lazy" src="/339.jpeg" alt="Robô na pista de competição com a linha preta em primeiro plano"/><figcaption>A oficina é um primeiro passo para novas equipes. A robótica também está na Olimpíada Brasileira de Robótica, no REC’n’Play em Caruaru e Recife e na Campus Party Nordeste.</figcaption></figure>
    </div>
    {@render portrait('competicao')}
  </section>
</div>
<section id="programacao">
    <div class="edges" aria-hidden="true"><i></i></div>
  <div class="wrap grid md:grid-cols-2 gap-10 items-center">
    <div><div class="kicker"><CalendarDays size={19}/>Buzz Line</div><h2>Programação</h2><p>Horários de referência da oficina</p></div>
    <div>
      {#each [['14h às 16h30','Montagem, programação e testes'],['16h30 às 17h','Competição e pódio']] as [time,label]}
        <div class="time"><Clock3 size={22}/><div><strong>{time}</strong><p>{label}</p></div></div>
      {/each}
    </div>
  </div>
</section>
<section class="wrap end">
    <div class="edges" aria-hidden="true"><i></i></div>
  <h2>Continue praticando</h2>
  <p>No simulador do Tinkercad, você pode montar circuitos virtuais e experimentar a programação do Arduino em casa.</p>
  <a class="primary" href="https://www.tinkercad.com/circuits" target="_blank" rel="noreferrer">Abrir o Tinkercad <ExternalLink size={18}/></a>
  <h3>Equipe Imersão em Robótica</h3>
  <p>UFRPE • Unidade Acadêmica de Belo Jardim<br/>Engenharias de Computação, de Controle e Automação, Hídrica e Química</p>
  <h3>Apoiadores</h3>
  <div class="partners grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
    {#each sponsors as name,i}
      <img loading="lazy" src={'/'+(116+i*3)+(i%3===0||i===5?'.png':'.jpeg')} alt={name}/>
    {/each}
  </div>
</section>
</main>
<footer class="wrap flex justify-between items-center">{@render logo()}<a class="flex gap-2 items-center" href="#inicio">Voltar ao topo <ArrowUp size={18}/></a></footer>
<button class="pause" aria-label={paused?'Retomar animações':'Pausar animações'} title={paused?'Retomar animações':'Pausar animações'} onclick={()=>paused=!paused}>{#if paused}<Play size={16} fill="currentColor"/>{:else}<Pause size={16} fill="currentColor"/>{/if}</button>
</div>

