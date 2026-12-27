import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function createModel() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(30,1,.1,50)
  camera.position.z=10
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group()
    parent.add(g)
    g.position.set(x,y,z)
    return g
  }
  const root=group(scene)
  const head=group(root,0,.66)
  function shell(color,shine=46) {
    const mat=new T.MeshPhongMaterial({color,shininess:shine,specular:0x53658a})
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float edge = pow(1.0-max(0.0,dot(normal,normalize(vViewPosition))),2.6);
        outgoingLight += edge * mix(vec3(.025,.42,1.3),vec3(.24,.88,1.5),normal.y*.5+.5);
        #include <opaque_fragment>`)
    }
    return mat
  }
  const blue=shell(0x0756de),navy=shell(0x022675),white=shell(0xe2efff),joint=shell(0x092149)
  const light=new T.MeshBasicMaterial({color:0x8bf9ff})
  const gold=new T.MeshPhongMaterial({color:0xffb500,emissive:0xffa000,emissiveIntensity:.65,specular:0xfff69c})
  function mesh(parent,geometry,material,x,y,z) {
    const m=new T.Mesh(geometry,material)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  const sphere=new T.SphereGeometry(1,40,28)
  function ball(parent,mat,x,y,z,w,h=w,d=w) {
    const m=mesh(parent,sphere,mat,x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  const box=(parent,mat,x,y,z,w,h,d,r)=>mesh(parent,new RoundedBoxGeometry(w,h,d,6,r),mat,x,y,z)
  function line(parent,mat,r,pts){
    const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
    mesh(parent,new T.TubeGeometry(path,28,r,12,false),mat,0,0,0)
    for(const p of [pts[0],pts.at(-1)])ball(parent,mat,...p,r)
  }
  // Recessed faceplate and separate ceramic housing.
  box(head,blue,0,0,0,2.57,1.89,1.62,.72)
  box(head,navy,0,-.015,.39,2.19,1.47,1.02,.49)
  box(head,white,0,0,.47,2.12,1.39,.94,.46)
  const ink=new T.MeshBasicMaterial({color:0x062456})
  const arms=[]
  for(const s of [-1,1]){
    const eye=group(head,s*.425,0,.942)
    line(eye,ink,.061,Array.from({length:13},(_,i)=>{
      const a=.17+i*(Math.PI-.34)/12
      return [.208*Math.cos(a),.224*Math.sin(a)-.115,0]
    }))
    ball(head,navy,s*1.24,-.035,0,.245,.426,.42)
    ball(head,light,s*1.345,-.035,0,.18,.361,.355)
    ball(head,blue,s*1.4,-.035,0,.19,.35,.35)
    ball(head,gold,s*1.566,-.035,0,.033,.14,.14)
    const arm=group(root,s*.72,-.59)
    arms.push(arm)
    ball(arm,navy,0,0,0,.26)
    ball(arm,white,0,-.325,0,.205,.404,.218)
    ball(arm,joint,0,-.59,0,.199,.137,.21)
    ball(arm,light,0,-.65,0,.202,.068,.218)
    ball(arm,blue,0,-.87,0,.284,.31,.278)
    ball(arm,blue,-s*.196,-.8,.14,.122,.162,.14)
    const leg=group(root,s*.39,-1.27)
    leg.rotation.z=s*.17
    ball(leg,white,0,-.21,0,.211,.333,.218)
    ball(leg,navy,0,-.51,.083,.347,.237,.432)
    ball(leg,blue,0,-.455,.11,.35,.228,.438)
  }
  ball(root,joint,0,-.315,0,.4,.26,.39)
  ball(root,navy,0,-.91,0,.714,.552,.62)
  ball(root,blue,0,-.757,0,.787,.619,.665)
  const badge=box(root,white,0,-.72,.65,.315,.315,.092,.045)
  badge.rotation.z=Math.PI/4
  ball(head,navy,0,.94,0,.21,.096,.21)
  line(head,navy,.055,[[0,.96,0],[0,1.23,0],[0,1.33,0]])
  ball(head,gold,0,1.38,0,.165)
  const glow=document.createElement('canvas')
  glow.height=glow.width=96
  const ctx=glow.getContext('2d'),gradient=ctx.createRadialGradient(48,48,0,48,48,48)
  gradient.addColorStop(0,'#ffdf56');gradient.addColorStop(.36,'#ffbe0055');gradient.addColorStop(1,'#ffa00000')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96)
  const texture=new T.CanvasTexture(glow)
  const halo=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  halo.position.set(0,1.38,0);head.add(halo)
  scene.add(new T.HemisphereLight(0xecfaff,0x3b69ff,1.56))
  function lamp(color,strength,x,y,z){
    const l=new T.DirectionalLight(color,strength)
    l.position.set(x,y,z);scene.add(l)
  }
  lamp(0xfff6eb,2.13,-4,6,5)
  lamp(0x42cfff,4,4,3,-3)
  lamp(0x007aff,3,-3,-4,0)
  return {scene,camera,root,arms,head,texture,group,box,line,mesh,ball,shell,white,navy,blue,joint,light}
}

export function createRobot(canvas, state) {
  const renderer = new T.WebGLRenderer({ canvas, alpha:true, antialias:true })
  const {scene,camera,root,arms,head,texture}=createModel()
  let t=0,last=0,frame
  const resize=new ResizeObserver(()=>{
    const size=canvas.clientWidth
    renderer.setSize(Math.min(1150,Math.round(size*devicePixelRatio)),Math.min(1150,Math.round(size*devicePixelRatio)),false)
    draw()
  })
  function draw(){
    const wave=Math.max(0,1-t/3)
    root.position.y=-.125+.073*Math.sin(t*2.25)
    root.rotation.y=-.17+.105*Math.sin(t*1.4)
    root.rotation.z=.046*Math.sin(t*1.7)-.035
    head.rotation.z=.113+.065*Math.sin(t*1.65)
    head.rotation.y=.085*Math.cos(t*1.25)
    head.rotation.x=.038*Math.sin(t*2)
    arms[0].rotation.z=-.54+.09*Math.sin(t*2)
    arms[0].rotation.x=-.36
    arms[1].rotation.z=1.97+.22*Math.sin(t*2.4)+wave*.34*Math.sin(t*7)
    arms[1].rotation.x=-.58
    renderer.render(scene,camera)
  }
  function animate(now){
    if(!state().paused){
      t+=Math.min((now-last)/1000,.05)
      draw()
    }
    last=now
    frame=requestAnimationFrame(animate)
  }
  resize.observe(canvas);draw();frame=requestAnimationFrame(animate)
  return ()=>{
    cancelAnimationFrame(frame);resize.disconnect()
    scene.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()})
    texture.dispose();renderer.dispose()
  }
}
