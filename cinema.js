import * as T from "./node_modules/three/build/three.module.js";
import { glow } from "./daylight.js";
import { pack } from "./buffers.js";

// Bake eight elevations once. A single atlas keeps the number of draws
// proportional to visible city sectors, independent of the window count.
export function glazing(scene) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  function rect(color,x,y,w,h) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  for(let i=0;i<8;i++){
    ctx.save();
    ctx.translate(i%4*256, Math.floor(i/4)*256);
    const metal = ["#35261f","#353939","#bba886","#583625"][i%4];
    rect("#261e1b",0,0,256,256);
    const sky=ctx.createLinearGradient(0,0,0,240);
    sky.addColorStop(0,"#202931");
    sky.addColorStop(.49,i%3===0?"#d7b488":"#79929e");
    sky.addColorStop(1,"#34373b");
    rect(sky,10,10,236,236);
    for(let j=0;j<7;j++){
      const top=102+((j*29+i*73)%61);
      rect("#242a2ed9",j*37,top,38,246-top);
      rect("#342f2eaa",j*37+6,top-10,12,15);
    }
    if(i%2===0){
      for(let j=0;j<8;j++){
        rect(j%2?"#dbbd8a99":"#73504099",12+j*10,14,10,224);
      }
    }
    const shade=ctx.createLinearGradient(0,0,0,80);
    shade.addColorStop(0,"#0f0805d9");
    shade.addColorStop(1,"#16090800");
    rect(shade,0,0,256,90);
    for(const x of [6,124,242]){
      rect(metal,x,4,9,248);
      rect("#d3bea98c",x,4,2,247);
    }
    for(const y of [5,56,242]){
      rect(metal,5,y,246,9);
      rect("#ffdbad8c",5,y,246,2);
    }
    if(i>=4)for(let j=24;j<243;j+=22)rect("#191919cc",7,j,241,3);
    rect("#cdb398",2,249,252,5);
    ctx.restore();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.18,metalness:0,envMapIntensity:1.35,emissive:0xffffff,emissiveMap:lit()});
  glow(material,0,.95);
  const points=[],uv=[];
  return {
    pane(x,y,z,dx,dz,high=1.35){
      const i=Math.abs(Math.floor(x*11+z*17+y*13))%8;
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        points.push(x+(a*2-1)*dx,y+high*b,z+(a*2-1)*dz);
        uv.push((i%4+.015+a*.97)/4,(1-Math.floor(i/4)+.015+b*.97)/2);
      }
    },
    flush(){
      if(!points.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(points,3));
      g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();
      const mesh=new T.Mesh(pack(g),material);
      mesh.receiveShadow=true;
      scene.add(mesh);
      points.length=uv.length=0;
    }
  };
}

// The same eight elevations at night: some rooms lit, some dark.
function lit(){
  const canvas=document.createElement("canvas");
  canvas.width=512;
  canvas.height=256;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#000";
  ctx.fillRect(0,0,512,256);
  for(const [i,tint] of [[0,"#ffcf8a"],[2,"#ffe0b0"],[5,"#f4f0e2"],[7,"#ffb866"]]){
    ctx.save();
    ctx.translate(i%4*128,Math.floor(i/4)*128);
    const room=ctx.createLinearGradient(0,20,0,124);
    room.addColorStop(0,tint);
    room.addColorStop(1,"#5a3a1c");
    ctx.fillStyle=room;
    ctx.fillRect(6,32,115,89);
    ctx.fillStyle="#1a0f08";
    for(const x of [2,61,120])ctx.fillRect(x,2,6,124);
    ctx.fillStyle="#3b2413bb";
    ctx.fillRect(8+i*6,70,16,51);
    ctx.fillRect(86-i*3,58,13,63);
    ctx.restore();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}
