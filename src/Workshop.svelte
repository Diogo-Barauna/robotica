<script>
  import { onMount } from 'svelte'
  import { Pause,Play,RotateCcw,ChevronDown } from '@lucide/svelte'
  let {steps,paused=$bindable()}=$props()
  const durations=[3995,5185,5058,4122,5483]
  let stage=$state(0),auto=$state(true),t=$state(0),ready=$state(false),fallback=$state(false)
  let viewport,canvas,model,stopped=$state(false)
  const finished=$derived(stage===4 && t===1)
  const caption=$derived(['Peças do kit','Montagem do chassi','Ligação dos componentes',t<.46?'Compilando o programa':t<.88?'Enviando ao Arduino':'Programa carregado','Teste na pista'][stage])
  function start(i,advance){
    stopped=false
    stage=i
    auto=advance
    t=paused||fallback?1:0
    model?.draw(stage,t)
  }
  function select(i){
    start(i,false)
    if(matchMedia('(max-width:767px)').matches && viewport.getBoundingClientRect().top<78)
      viewport.scrollIntoView({block:'start'})
  }
  function control(){
    if(paused){
      paused=false
      if(t===1)start(stage,false)
    }else if(stopped) stopped=false
    else if(finished) start(0,true)
    else if(!auto){
      auto=true
      if(t===1)start(stage+1,true)
    }else stopped=true
  }
  function staticMode(){
    fallback=true
    ready=false
    auto=false
    t=1
  }
  onMount(()=>{
    let closed=false,active=false,last=0,frame
    const resize=new ResizeObserver(()=>{model?.resize();model?.draw(stage,t)})
    resize.observe(canvas)
    function animate(now){
      const elapsed=last?Math.min(now-last,350):0
      last=now
      if(active && !paused && !stopped && !fallback && model && !document.hidden){
        if(t<1){
          t=Math.min(1,t+elapsed/durations[stage])
          model.draw(stage,t)
        }else if(auto && stage<4)start(stage+1,true)
      }
      frame=requestAnimationFrame(animate)
    }
    async function load(){
      if(!canvas.getContext('webgl2',{alpha:true,antialias:true})){staticMode();return}
      try{
        const {assembly}=await import('./assembly.js')
        if(closed)return
        model=assembly(canvas)
        model.resize()
        if(paused)t=1
        model.draw(stage,t)
        ready=true
        frame=requestAnimationFrame(animate)
      }catch(error){console.warn('Montagem 3D indisponível',error);staticMode()}
    }
    let loaded=false
    const observer=new IntersectionObserver(([entry])=>{
      active=entry.intersectionRatio>=.35
      if(entry.isIntersecting&&!loaded){loaded=true;load()}
    },{threshold:[0,.35]})
    observer.observe(viewport)
    return ()=>{closed=true;observer.disconnect();resize.disconnect();cancelAnimationFrame(frame);model?.dispose()}
  })
</script>

<section id="oficina" class="chapter wrap">
  <div class="edges" aria-hidden="true"><i></i></div>
  <div class="copy">
    <div class="kicker">A oficina</div>
    <h2>Da bancada à pista</h2>
    <p>Veja o carrinho ganhar forma ou escolha uma etapa para explorar.</p>
    {#each steps as [title,body,photo,alt],i}
      <div class={['step',{active:i===stage}]}>
        <h3><button aria-expanded={stage===i} aria-controls={'step'+i} onclick={()=>select(i)}>
          <span>0{i+1}</span>{title}<ChevronDown size={21}/>
        </button></h3>
        <div class="detail" id={'step'+i} hidden={stage!==i}>
          <p>{body}</p>
          {#if photo==='code'}
            <pre><code>{'void loop() {\n  lerSensores();\n  ajustarMotores();\n}'}</code></pre>
          {:else if !fallback}
            <img src={'./'+photo+'.jpeg'} {alt}/>
          {/if}
        </div>
      </div>
    {/each}
  </div>
  <div class="viewer" bind:this={viewport} data-mode={fallback?'static':finished?'finished':paused||stopped?'paused':auto?'automatic':'manual'} data-stage={stage}>
    <div class="screen">
      <canvas bind:this={canvas} class={{ready}} aria-label={steps[stage][0]} onwebglcontextlost={staticMode}></canvas>
      {#if !ready}
        <img src={'./'+(steps[stage][2]==='code'?'60':steps[stage][2])+'.jpeg'} alt={steps[stage][3]||'Arduino no carrinho'}/>
      {/if}
      {#if stage===3 && ready}
        <div class="upload"><code>{'loop() → lerSensores() → ajustarMotores()'.slice(0,Math.ceil(t*93))}</code>
          <div><i style:width={Math.max(0,Math.min(100,(t-.46)*238))+'%'}></i></div>
        </div>
      {/if}
    </div>
    <div class="caption"><strong>0{stage+1} / 05</strong>{fallback?steps[stage][0]:caption}</div>
    {#if !fallback}
      <div class="timeline" aria-hidden="true">
        {#each steps as _,i}<div><i style:width={(i<stage?100:i===stage?t*100:0)+'%'}></i></div>{/each}
      </div>
      <div class="controls">
        <button onclick={control}>
          {#if !paused&&!stopped&&auto&&!finished}<Pause size={16}/> Pausar
          {:else if finished&&!paused}<RotateCcw size={16}/> Rever montagem
          {:else}<Play size={16}/> Continuar{/if}
        </button>
        <button onclick={()=>{paused=false;start(stage,false)}}><RotateCcw size={16}/> Repetir etapa</button>
      </div>
    {/if}
  </div>
</section>

<style>
  .viewer{width:47%;margin-right:3%;order:-1;position:relative;z-index:1;scroll-margin-top:10px}
  .screen{position:relative;aspect-ratio:1.12;overflow:hidden;border-radius:32px;background:radial-gradient(ellipse,#115ab191,transparent 70%)}
  .screen:before{content:'';position:absolute;inset:0;background:radial-gradient(#63bdff63 1px,transparent 1.4px) 0 0/24px 24px;mask-image:radial-gradient(ellipse,black,transparent 72%)}
  canvas,.screen img{position:absolute;width:100%;height:100%;object-fit:contain}
  .screen img{padding:8%;border-radius:15%}
  .upload{position:absolute;inset:auto 0 4%;text-align:center}
  .upload div{margin:10px auto 0;width:60%;background:#00183b}
  .upload i{display:block;background:#59ffd0;height:3px}
  .upload code{color:#83ffde;font-size:clamp(10px,1vw,14px);background:#02122def;padding:8px;border-radius:6px}
  .caption,.controls,.controls button{display:flex;align-items:center;justify-content:center;gap:12px}
  .caption{font-weight:600;margin:8px 0 16px}
  .caption strong{font-size:14px;color:#67deff}
  .timeline{display:flex;gap:6px;width:85%;margin:auto}
  .timeline div{flex:1;background:#244575;border-radius:5px;overflow:hidden}
  .timeline i{display:block;height:4px;background:#ffd21b}
  .controls{margin-top:18px}
  .controls button{padding:10px 14px;font-weight:650;font-size:14px;gap:7px;border-radius:50px}
  .controls button:first-child{color:#061942;background:#ffd21b}
  .controls button:hover{box-shadow:0 0 0 1px #ffd21b}
  .detail:not([hidden]){display:flex;gap:14px;align-items:center;min-height:138px;padding:0 0 16px}
  .step .detail img{width:26%;height:110px;object-fit:cover;margin:0;border-radius:12px}
  .step .detail pre{margin:0;padding:12px;height:auto;font-size:12px;overflow:auto}
  @media(max-width:1000px){
    .detail:not([hidden]){display:block}
    .step .detail img{display:none}
    .step .detail pre{margin-top:10px}
  }
  @media(max-width:767px){
    .viewer{order:0;width:100%;margin:10px auto 22px;max-width:430px}
    .controls{gap:3px}
    .controls button{font-size:13px;padding:10px 9px}
    .caption{font-size:14px;gap:8px}
    .screen{aspect-ratio:1.18}
  }
</style>
