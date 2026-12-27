<script>
  import { X, Send } from '@lucide/svelte'
</script>

<button class="launcher" popovertarget="chat" aria-label="Chat da oficina" title="Chat da oficina">
  <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M18 8V5M5 17Q5 8 14 8H22Q31 8 31 17V19Q31 28 22 28H15L8 32V26Q5 24 5 19Z"/>
    <circle cx="18" cy="4" r="2.2" fill="currentColor" stroke="none"/>
    <path d="M11 19q2-5 5 0m4 0q2-5 5 0"/>
  </svg>
</button>
<div id="chat" popover="auto" role="dialog" aria-labelledby="chat-title" aria-describedby="chat-note">
  <div class="bar">
    <img src="./mascote.png" width="52" height="52" alt=""/>
    <div><strong id="chat-title">Chat da oficina</strong><span>Assistente de IA</span></div>
    <button aria-label="Fechar chat" popovertarget="chat" popovertargetaction="hide"><X size={21}/></button>
  </div>
  <div class="conversation">
    <div class="label">Conversa de exemplo</div>
    <p>Oi! Posso ajudar com a montagem e a programação do seu robô.</p>
    <p class="question">Como ele sabe quando virar?</p>
    <p>Os sensores detectam o contraste entre a linha preta e a pista branca. O Arduino usa essa leitura para ajustar a velocidade de cada roda e fazer a curva.</p>
  </div>
  <div class="composer">
    <div class="field">
      <input disabled aria-label="Mensagem" placeholder="Digite sua pergunta…"/>
      <button disabled aria-label="Enviar mensagem"><Send size={18}/></button>
    </div>
    <small id="chat-note">Prévia visual. O envio de mensagens ainda está desativado.</small>
  </div>
</div>

<style>
  .launcher,#chat{
    --gap:clamp(14px,2vw,32px);
    --size:clamp(50px,5vw,60px);
    --base:calc(var(--gap) + env(safe-area-inset-bottom));
    position:fixed;
    right:var(--gap);
    bottom:var(--base);
  }
  .launcher{
    display:grid;place-items:center;z-index:22;
    width:var(--size);height:var(--size);
    color:#03204d;background:#ffd21b;border-radius:50%;
    box-shadow:0 5px 24px #010b2699,0 0 0 4px #ffdb3821;
    transition:transform .18s,background .18s;
  }
  .launcher:hover{background:#ffe66d;transform:translateY(-2px)}
  #chat{
    inset-block-start:auto;inset-inline-start:auto;
    bottom:calc(var(--base) + var(--size) + 14px);
    width:min(376px,100vw - 2 * var(--gap));
    max-height:calc(100dvh - var(--base) - var(--size) - 28px);
    margin:0;padding:0;background:#061737;color:#fff;
    border:1px solid #38629e;border-radius:24px;
    box-shadow:0 18px 70px #000a22ab;
    overscroll-behavior:contain;
  }
  #chat:popover-open{display:flex;flex-direction:column;animation:open-chat .2s ease-out}
  .bar,.field{display:flex;align-items:center;gap:10px}
  .bar{background:linear-gradient(105deg,#114fb0,#082967);padding:14px 14px 14px 18px}
  .bar strong{font:700 17px var(--font-display);letter-spacing:-.035em}
  .bar span{display:block;color:#cbe2ff;font-size:13px}
  .bar button,.field button{margin-left:auto;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;flex:none}
  .bar button:hover{background:#ffffff21}
  .conversation{background:radial-gradient(#38629e40 1px,transparent 1px) 0 0/18px 18px;padding:18px;overflow:auto;min-height:85px}
  .label{font-size:13px;text-align:center;color:#aac4e9;margin-bottom:14px}
  p{padding:12px 15px;width:fit-content;max-width:92%;background:#153462;border-radius:4px 17px 17px;font-size:15px;line-height:1.45}
  .question{margin:14px 0 14px auto;border-radius:17px 4px 17px 17px;background:#dceeff;color:#03204d}
  .composer{padding:0 16px 15px}
  .field{padding:5px 6px 5px 15px;border:1px solid #47638e;background:#03112c;border-radius:26px}
  input{min-width:0;font-size:14px}
  input::placeholder,small{color:#acc1df}
  .field button{cursor:not-allowed;background:#27466f;color:#afc9ed}
  small{display:block;text-align:center;font-size:12px;line-height:1.4;margin:10px 4px 0}
  @keyframes open-chat{from{opacity:0;transform:translateY(8px)}}
  @media(prefers-reduced-motion:reduce){.launcher:hover{transform:none}}
</style>
