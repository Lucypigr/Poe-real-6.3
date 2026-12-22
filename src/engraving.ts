import * as B from "@babylonjs/core";
import { type P, map } from "./game";

// Spectral inlays. A luminous channel and a charred edge share a single depth-tested surface.
// Source IDs follow Game.emit, including rune children and delayed hits.
export const schools = [
  0, 2, 3, 4, 0, 1, 0, 1, 1, 2, 3, 6, 0, 0, 1, 0, 1, 1, 1, 1, 2, 4, 3, 2, 5, 5,
  7, 5, 6, 6, 2, 6, 1, 7, 8, 8,
];
export const colours = [
  "#ffac55",
  "#c395ff",
  "#ff4810",
  "#56cdff",
  "#bb94ff",
  "#99db38",
  "#3ceaca",
  "#ee456e",
  "#ffdb86",
];
export const imprint = (id: number) =>
  id >= 30 && id < 54
    ? id - 18
    : id >= 11 && id < 17
      ? id - 5
      : id < 6
        ? id
        : -1;
const vertexSource = `
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform mat4 worldViewProjection;
varying vec2 v;
void main(){v=uv*2.-1.;gl_Position=worldViewProjection*vec4(position,1.);}
`;
const fragmentSource = `
precision highp float;
varying vec2 v;
uniform vec3 tint;
uniform float phase;
uniform float kind;
uniform float sealIndex;
float hash(vec2 p){return fract(sin(dot(p,vec2(74.3,153.7)))*2853.73);}
float fog(vec2 p){
 vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float line(float x){return .008/(abs(x)+.008);}
void main(){
 float r=length(v),a=atan(v.y,v.x+.00001), t=phase;
 float n=fog(9.*v+t)+.5*fog(23.*v-t)+.25*fog(v*54.);
 float teeth=3.+mod(sealIndex,5.);
 float fold=abs(fract(a*teeth/6.28318+.5)-.5);
 float edge=0.,core=0.;
 if(kind<.5){
  edge=line(fold-.11*n*(1.-r))*1.5+line(fold-.25*r-.07*n);
  core=line(r-.6+.25*cos(a*2.+t))*(1.-r);
 }else if(kind<1.5){
  edge=line(abs(v.x)-.35*(1.-r)*(.66+sin(9.*v.y+t*4.)))*1.6;
  core=line(fold-.23+.19*sin(r*8.-t*5.));
 }else if(kind<2.5){
  edge=line(r-.25-.36*n+.16*sin(5.*a-8.*t+r*5.))*2.;
  core=smoothstep(.82,1.45,n+.52-r-t*.4);
 }else if(kind<3.5){
  edge=line(fold-.045)+line(fold-abs(r-.59)*1.55);
  core=step(fold,.13*(1.-r))*abs(sin(r*23.+a));
 }else if(kind<4.5){
  edge=line(fold-.09-.18*n)*2.+line(fold-.29*n+.12*r);
  core=.24*pow(abs(sin(t*15.)),4.);
 }else if(kind<5.5){
  edge=line(n-.74+.26*sin(a*3.+7.*r-3.*t));
  core=smoothstep(.72,1.34,n)*(.9-r);
 }else{
  edge=line(r-.68)+line(r-.74)+line(fold-abs(r-.44)*1.52);
  core=line(r-.39-.22*cos(teeth*a+t*2.))+step(.43,fold)*smoothstep(.44,.7,r);
 }
 float lit=max(0.,edge+core);
 float envelope=(1.-smoothstep(.7,.99,r))*smoothstep(t*.88,t*.88+.38,n+.17)*(1.-t*t);
 gl_FragColor=vec4(tint*lit*1.44+vec3(.4)*max(0.,lit-1.),envelope);
}`;
export function engraver(
  scene: B.Scene,
  q: number,
  life: (len: number, fn: (t: number) => void, end: () => void) => void,
) {
  const slots: B.Mesh[] = [];
  const shade = colours.map((c) => B.Color3.FromHexString(c));
  function allocate() {
    const b = B.MeshBuilder.CreateGround(
      "scripture",
      { width: 2, height: 2 },
      scene,
    );
    b.isPickable = false;
    const m = new B.ShaderMaterial(
      "gilding",
      scene,
      { vertexSource, fragmentSource },
      {
        attributes: ["position", "uv"],
        uniforms: ["worldViewProjection", "tint", "phase", "sealIndex", "kind"],
        needAlphaBlending: true,
      },
    );
    m.alphaMode = B.Constants.ALPHA_ADD;
    b.material = m;
    slots.push(b);
    return b;
  }
  return (id: number, p: P, a: number, r: number, span: number) => {
    const b =
      slots.find((s) => !s.isEnabled()) ??
      (slots.length < [6, 10, 14, 18][q] ? allocate() : null);
    if (!b) return; // cosmetic residue only, never suppress core effects
    b.setEnabled(true);
    const m = b.material as B.ShaderMaterial,
      k = schools[id];
    m.setColor3("tint", shade[k]);
    m.setFloat("kind", k);
    m.setFloat("sealIndex", id);
    b.position.set(p.x, map.height(p.z) + 0.092, p.z);
    b.rotation.x = -Math.atan(
      (map.height(p.z + 0.25) - map.height(p.z - 0.25)) * 2,
    );
    b.rotation.y = 0;
    // Rotate UV plane in level areas only to avoid clipping stairs.
    if (!b.rotation.x) b.rotation.y = a;
    life(
      span,
      (t) => {
        m.setFloat("phase", t);
        b.scaling.setAll(r * (0.36 + 0.64 * (1 - (1 - t) ** 6)));
      },
      () => b.setEnabled(false),
    );
  };
}
