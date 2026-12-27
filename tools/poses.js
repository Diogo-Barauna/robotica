import * as T from 'three'
import {createModel} from '../src/robot.js'

// Offline stills share the hero's geometry, materials and studio lights.
export function render(id){
  const {scene,camera,root,head,arms,group,box,ball,mesh,line,white,navy,blue,joint,light}=createModel()
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  renderer.setSize(1024,1024)
  const yellow=new T.MeshPhongMaterial({color:0xffb600,specular:0xffed94,emissive:0x592300,shininess:26})
  const silver=new T.MeshPhongMaterial({color:0xb2c9e8,specular:0xffffff,shininess:18})
  const rubber=new T.MeshPhongMaterial({color:0x10182a})
  const red=new T.MeshPhongMaterial({color:0xff3921})
  function cylinder(parent,mat,x,y,z,r,h,r2=r){
    return mesh(parent,new T.CylinderGeometry(r,r2,h,48),mat,x,y,z)
  }
  function hand(i,x,y,z){
    const dir=new T.Vector3(x,y,z).normalize()
    arms[i].quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),dir)
    const p=dir.multiplyScalar(.87).add(arms[i].position)
    return group(root,p.x,p.y,p.z)
  }
  root.position.y=-.08
  if(id==='projeto'){
    root.position.x=.22
    root.rotation.y=-.16
    head.rotation.set(.14,-.22,.16)
    hand(1,-.24,-.53,.86)
    const car=group(hand(0,-.58,-.65,.62),.12,.51,.53)
    car.rotation.set(.32,-.49,-.08)
    car.scale.setScalar(.86)
    box(car,yellow,0,0,0,1.28,.095,1.69,.045)
    box(car,navy,0,.11,.22,.86,.15,.73,.035)
    box(car,blue,0,.21,.28,.75,.07,.52,.025)
    box(car,rubber,0,.28,.3,.22,.07,.32,.02)
    box(car,rubber,0,.15,-.48,.95,.24,.45,.03)
    box(car,joint,0,-.09,.81,1.04,.135,.16,.02)
    for(const s of [-1,1]){
      const wheel=group(car,s*.71,-.025,-.1)
      wheel.rotation.z=-s*Math.PI/2
      cylinder(wheel,rubber,0,0,0,.39,.25)
      cylinder(wheel,yellow,0,.128,0,.295,.04)
      cylinder(wheel,silver,0,.158,0,.083,.04)
      for(let n=0;n<6;n++){
        const a=n*Math.PI/3
        cylinder(wheel,rubber,.193*Math.sin(a),.15,.193*Math.cos(a),.05,.01)
      }
      ball(car,light,s*.33,-.09,.9,.047)
      line(car,s<0?red:yellow,.027,[[s*.3,.26,.28],[s*.47,.52,0],[s*.33,.55,-.37],[s*.2,.27,-.5]])
    }
  }else if(id==='oficina'){
    root.rotation.y=.26
    head.rotation.set(.035,.12,-.14)
    const wrench=hand(1,.68,-.45,.69)
    wrench.rotation.z=-.36
    box(wrench,silver,0,.26,.02,.18,1.35,.13,.06)
    box(wrench,navy,0,.42,.09,.07,.38,.02,.01)
    mesh(wrench,new T.TorusGeometry(.24,.11,24,48,Math.PI*1.5),silver,0,1.07,0).rotation.z=2.1
    const driver=hand(0,-.57,-.58,.62)
    driver.rotation.z=.48
    cylinder(driver,yellow,0,0,0,.16,.79)
    cylinder(driver,navy,0,.36,0,.175,.09)
    cylinder(driver,silver,0,.72,0,.05,.66)
    cylinder(driver,silver,0,1.12,0,.018,.16,.075)
  }else{
    root.position.x=.28
    root.rotation.z=.09
    head.rotation.z=-.21
    hand(1,.87,.52,.26)
    const cup=hand(0,-.93,.35,.24)
    cup.rotation.z=.04
    cylinder(cup,navy,0,.24,0,.33,.18,.38)
    cylinder(cup,yellow,0,.37,0,.29,.08)
    cylinder(cup,yellow,0,.55,0,.107,.33,.18)
    const profile=[[0,.63],[.12,.64],[.31,.76],[.43,.98],[.49,1.39],[.43,1.39],[.37,1.05],[0,.78]]
    mesh(cup,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64),yellow,0,0,0)
    mesh(cup,new T.TorusGeometry(.47,.045,16,64),yellow,0,1.4,0).rotation.x=Math.PI/2
    for(const s of [-1,1])line(cup,yellow,.053,[[s*.44,1.29,0],[s*.68,1.29,0],[s*.64,1.05,0],[s*.31,.82,0]])
    box(cup,white,0,1.13,.45,.2,.2,.055,.024).rotation.z=.785
  }
  renderer.render(scene,camera)
  const url=renderer.domElement.toDataURL('image/webp',.95)
  renderer.dispose()
  return url
}
