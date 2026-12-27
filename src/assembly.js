import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const ease=(t,start=0,end=1)=>T.MathUtils.smoothstep(t,start,end)
const point=(x,y,z)=>new T.Vector3(x,y,z)

export function assembly(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(31,1,.1,100)
  scene.add(new T.HemisphereLight(0xffffff,0x90bafa,1.65))
  for(const [x,y,z,c,power] of [[4,8,4,0xfff7df,2.2],[-5,4,-4,0x77dfff,3]]){
    const light=new T.DirectionalLight(c,power)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const material=(color,metalness=.12)=>new T.MeshStandardMaterial({color,metalness,roughness:.42})
  const gold=material(0xffb511),yellow=material(0xffd321),black=material(0x101723),gray=material(0x283249)
  const silver=material(0xc9def4,.45),blue=material(0x0862bf),red=material(0xde2036),white=material(0xe8efff)
  const led=new T.MeshBasicMaterial()
  const group=(parent,x=0,y=0,z=0)=>{
    const obj=new T.Group()
    parent.add(obj)
    obj.position.set(x,y,z)
    return obj
  }
  const mesh=(parent,geo,mat,x,y,z)=>{
    const obj=new T.Mesh(geo,mat)
    parent.add(obj)
    obj.position.set(x,y,z)
    return obj
  }
  const box=(parent,mat,x,y,z,w,h,d,r=.025)=>mesh(parent,new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z)
  const cylinder=(parent,mat,x,y,z,r,h)=>mesh(parent,new T.CylinderGeometry(r,r,h,36),mat,x,y,z)
  const vehicle=group(scene), parts=[],wheels=[],cables=[]
  // Every part has a kit position and a final position. Scrubbing never depends on the previous frame.
  function part(pos,offset,at){
    const obj=group(vehicle,...pos)
    parts.push({obj,end:obj.position.clone(),offset:point(...offset),at})
    return obj
  }
  const base=part([0,0,0],[0,0,0],0)
  box(base,gold,0,0,0,2.65,.16,3.55,.08)
  box(base,yellow,0,.08,0,2.6,.04,3.5)
  cylinder(base,gray,0,-.27,1.27,.24,.43)
  mesh(base,new T.SphereGeometry(.21,24,16),silver,0,-.53,1.27)
  for(const s of [-1,1]){
    for(const z of [-1.5,-1.25,.42,.67,.92,1.17,1.42])
      cylinder(base,gray,s*1.15,.106,z,.055,.015)
    const motor=part([s*.92,-.25,-.42],[s*1.02,-.26,-.78],.04)
    box(motor,yellow,0,0,0,.53,.43,1.16,.07)
    cylinder(motor,silver,0,0,-.56,.188,.5).rotation.x=Math.PI/2
    cylinder(motor,white,s*.32,0,0,.11,.5).rotation.z=Math.PI/2
    const wheel=part([s*1.54,-.16,-.42],[s*1.28,.24,.32],.35)
    wheels.push(wheel)
    const axle=group(wheel)
    axle.rotation.z=-s*Math.PI/2
    cylinder(axle,black,0,0,0,.56,.37)
    cylinder(axle,yellow,0,.19,0,.415,.04)
    cylinder(axle,gray,0,.21,0,.128,.06)
    cylinder(axle,silver,0,.25,0,.075,.035)
    for(let n=0;n<28;n++){
      const a=n*Math.PI/14
      box(axle,gray,Math.sin(a)*.554,0,Math.cos(a)*.554,.079,.385,.04,.009).rotation.y=a
      if(n%4===0)cylinder(axle,black,Math.sin(a)*.285,.218,Math.cos(a)*.285,.083,.025)
    }
    const sensor=part([s*.46,-.13,1.65],[s*.73,.5,.72],.69)
    box(sensor,blue,0,0,0,.39,.1,.75)
    box(sensor,black,0,-.11,.25,.29,.2,.2)
    cylinder(sensor,led,0,.07,.21,.05,.05)
    const screw=part([s*.93,.12,-.41],[0,2.6,0],.6)
    cylinder(screw,silver,0,0,0,.085,.065)
    box(screw,gray,0,.034,0,.12,.01,.02)
  }
  const battery=part([0,.14,-1.17],[0,.35,-1.36],.58)
  box(battery,black,0,.15,0,1.73,.32,.91)
  for(const z of [-.21,.21]){
    cylinder(battery,blue,0,.31,z,.178,1.54).rotation.z=Math.PI/2
    cylinder(battery,gold,.54,.31,z,.18,.35).rotation.z=Math.PI/2
  }
  const board=part([-.38,.22,.18],[0,1.24,.12],.72)
  box(board,blue,0,0,0,1.15,.095,1.49)
  box(board,silver,-.28,.16,.64,.36,.25,.39)
  box(board,black,.12,.1,.02,.3,.115,.79)
  box(board,led,-.25,.09,.19,.12,.075,.07)
  for(const s of [-1,1]){
    box(board,black,s*.49,.093,0,.102,.13,1.33)
    for(let n=0;n<12;n++){
      box(board,silver,s*.49,.166,-.56+n*.1,.052,.02,.052)
      box(board,silver,.12+s*.177,.09,-.33+n*.06,.055,.04,.027)
    }
  }
  const driver=part([.66,.19,.22],[.92,1.25,.46],.78)
  box(driver,red,0,0,0,.73,.09,1.16)
  box(driver,black,0,.14,0,.49,.19,.48)
  for(let n=-2;n<=2;n++)box(driver,gray,n*.096,.29,0,.042,.23,.45)
  for(const z of [-.42,.42])box(driver,blue,0,.13,z,.63,.23,.22)
  const bread=part([0,.19,1.36],[-1.52,1.26,.28],.81)
  box(bread,white,0,0,0,1.6,.17,.49)
  for(let i=0;i<15;i++)for(const z of [-.14,0,.14])box(bread,gray,-.7+i*.1,.09,z,.04,.012,.045)
  const wireColors=[0xff4033,0xffc300,0x00d7ff,0x35ef7d,0xff6640,0xf6e224,0xffffff]
  const routes=[
    [[.57,.48,-.86],[.48,.37,-.2]], [[-.59,.48,-.86],[-.87,.38,-.34]],
    [[.11,.39,.06],[.69,.37,-.19]], [[.11,.39,.32],[.82,.37,.63]],
    [[.91,.37,-.2],[1.38,-.23,-.86]], [[-.87,.39,.52],[-.46,.28,1.48]],
    [[.1,.39,.62],[.46,.28,1.48]]
  ]
  routes.forEach(([a,b],i)=>{
    const curve=new T.CatmullRomCurve3([point(...a),point(a[0],.74+i*.035,a[2]),point(b[0],.88+i*.05,b[2]),point(...b)])
    const geo=new T.TubeGeometry(curve,48,.034,8,false)
    const cable=mesh(vehicle,geo,material(wireColors[i]),0,0,0)
    const plug=box(vehicle,black,0,0,0,.083,.15,.083)
    cables.push({curve,cable,plug})
  })
  // A curved strip on a white surface, with the front sensors following its centre.
  const track=group(scene,0,-.745,0)
  box(track,white,0,-.08,0,10,.15,19,.07)
  const bend=z=>1.72*Math.sin(.53*z)
  const vertices=[]
  for(let n=0;n<=190;n++){
    const z=n/10-9.5
    for(const s of [-1,1])vertices.push(bend(z)+s*.17,0,z)
  }
  const strip=new T.BufferGeometry()
  strip.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  const indices=[]
  for(let n=0;n<380;n+=2)indices.push(n,n+2,n+1,n+1,n+2,n+3)
  strip.setIndex(indices)
  strip.computeVertexNormals()
  mesh(track,strip,black,0,0,0)
  function draw(stage,t){
    const z=stage===4?-5+10*ease(t,.03,.98):0
    const yaw=stage===4?Math.atan((bend(z+1.8)-bend(z))/1.8):0
    vehicle.position.set(bend(z),0,z)
    vehicle.rotation.y=yaw
    track.visible=stage===4
    for(const {obj,end,offset,at} of parts){
      const amount=stage===0?1:stage===1?1-ease(t,at,at+.19):0
      obj.position.copy(end).addScaledVector(offset,amount)
    }
    wheels.forEach((wheel,i)=>wheel.rotation.x=stage===4?(z+5+(i?1:-1)*yaw*1.54)/.58:0)
    cables.forEach(({curve,cable,plug},i)=>{
      const pct=stage<2?0:stage>2?1:ease(t,.03+i*.115,.28+i*.115)
      cable.geometry.setDrawRange(0,Math.floor(pct*48)*48)
      plug.visible=pct>0
      plug.position.copy(curve.getPointAt(pct))
    })
    led.color.set(stage===4||stage===3&&t>.46&&(t>.88||Math.sin(t*73)>0)?0x28ff71:0x333c50)
    const distance=[13,13-4*ease(t),9-.7*ease(t),8.3-.6*ease(t),11][stage]
    const angle=[.53+.34*ease(t),.87-.33*ease(t),.54-.89*ease(t),-.35+.69*ease(t),.28][stage]
    const elevation=[.68,.68-.23*Math.sin(Math.PI*t),.65+.28*ease(t),.93+.23*ease(t),1.01][stage]
    const target=vehicle.position.clone()
    target.y=stage===0?.43:stage===1?.43*(1-ease(t)):0
    if(stage===3)target.z=.4
    camera.position.setFromSphericalCoords(distance,Math.PI/2-elevation,angle).add(target)
    camera.lookAt(target)
    renderer.render(scene,camera)
  }
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    camera.updateProjectionMatrix()
  }
  return {draw,resize,dispose(){
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    renderer.dispose()
  }}
}
