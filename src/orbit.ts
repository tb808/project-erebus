import * as T from 'three'
import { worlds } from './data.ts'

export function sunMaterial() {
  return new T.ShaderMaterial({
    vertexShader: `
      varying vec3 surface;
      varying vec3 facing;
      void main(){
        surface = position;
        facing = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 surface;
      varying vec3 facing;
      void main(){
        vec3 d = normalize(surface);
        float spots = sin(d.x*11. + 3.*sin(d.z*10.))*sin(d.y*18. + 5.*sin(d.x*9.));
        float detail = sin(d.x*56. + 3.*sin(d.z*42.))*sin(d.y*61. + 3.*sin(d.z*57.));
        float heat = smoothstep(-.64, .55, .68*spots + .24*detail);
        float edge = clamp(dot(normalize(facing),vec3(0.,0.,1.)),0.,1.);
        vec3 light = mix(vec3(1.,.28,.063),vec3(1.,.88,.56),.40 + heat*.54);
        gl_FragColor = vec4(light*(.7+.3*edge),1.);
        #include <colorspace_fragment>
      }`,
  })
}

// Generate continents, cloud banks and the thin illuminated atmospheric rim in object space.
export function planetMaterial(p: number, chart = false) {
  const w = worlds[p]
  return new T.ShaderMaterial({
    uniforms: {
      water: { value: new T.Color(w.water) },
      land: { value: new T.Color(w.soil) },
      air: { value: new T.Color(w.sky) },
      offset: { value: p * 12.3 },
      clouds: { value: chart ? [0.54, 0.13, 0.62, 0.68, 0.16, 0.25][p] : 1 },
    },
    vertexShader: `varying vec3 local;varying vec3 N;varying vec3 eye;
  void main(){
   local=normal;N=normalMatrix*normal;
   vec4 mv=modelViewMatrix*vec4(position,1.);eye=-mv.xyz;
   gl_Position=projectionMatrix*mv;
  }`,
    fragmentShader: `varying vec3 local;varying vec3 N;varying vec3 eye;
  uniform vec3 water,land,air;uniform float offset,clouds;
  float hash(vec3 p){
   p=fract(p*.1031);p+=dot(p,p.zyx+33.33);return fract((p.x+p.y)*p.z);
  }
  float n(vec3 p){
   vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec2 a=mix(vec2(hash(i),hash(i+vec3(0,0,1))),vec2(hash(i+vec3(1,0,0)),hash(i+vec3(1,0,1))),f.x);
   vec2 b=mix(vec2(hash(i+vec3(0,1,0)),hash(i+vec3(0,1,1))),vec2(hash(i+vec3(1,1,0)),hash(i+1.)),f.x);
   vec2 v=mix(a,b,f.y);return mix(v.x,v.y,f.z);
  }
  float fb(vec3 p){float a=.5,r=0.;for(int i=0;i<7;i++){r+=n(p)*a;p=p*2.12+41.8;a*=.51;}return r;}
  void main(){
   vec3 d=normalize(local);vec3 p=d*4.6+offset;
   float h=fb(p+fb(p*2.));
   float l=clamp(dot(d,normalize(vec3(.76,.8,-.22))),0.,1.);
   float rim=1.-max(0.,dot(normalize(eye),normalize(N)));
   float cloud=smoothstep(.44,.72,fb(p*1.92+fb(p*2.7)*2.+vec3(22.,d.y*12.,2.)));
   vec3 col=mix(water*.48,land*(.52+fb(p*17.)),smoothstep(.51,.53,h));
   col=mix(col,vec3(.94,.96,1.),(cloud*.84+smoothstep(.83,.99,abs(d.y))*.15)*clouds);
   col=col*(l*1.36+.024)+air*(pow(rim,2.)+.12)*(.23+l)+vec3(.5,.78,1.)*pow(rim,5.)*(l+.14);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`,
  })
}
