// الكاميرا نفسها اللي انرسمت فيها صورة الصفحة، عشان المجسمات تركب عليها بالضبط
export const EYE = [190.01, 40.01, 250];
export const LEVEL = 16; // سطح المي
const DROP = EYE[1] - LEVEL;
export const RINGS = 8;

export const WATER_VS = 'attribute vec2 q;varying vec2 uv;void main(){uv=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}';
// الصورة، والمي فيها بتتموج. sun: قديش في ضو عالمي (بالليل أقل). ring: [x, z, عمرها, قوتها]
export const WATER_FS = `precision highp float;varying vec2 uv;uniform sampler2D pic,shore;uniform float t,tall,wide,sun;uniform vec4 ring[${RINGS}];uniform vec2 low;
void main(){
float s=texture2D(shore,vec2(uv.x,.5)).r*low.y+low.x;float under=uv.y-s;
if(under<=0.){gl_FragColor=vec4(texture2D(pic,uv).rgb,1.);return;}
float calm=smoothstep(0.,.045,under);
float d=clamp((uv.y-.635)/.365,0.,1.);float p=1./(d+.13);
float w=sin(p*8.+t*1.5+uv.x*7.)*.5+sin(p*15.-t*2.1+uv.x*12.)*.3+sin(uv.y*150.+t*1.4+sin(uv.x*9.+t*.6)*2.)*.34;
float h=sin(p*6.-t*1.1+uv.x*5.)*.6+sin(uv.x*21.+t*.9+p*4.)*.4;
float far=${DROP.toFixed(2)}/max(.01,(uv.y-.55)*wide);vec2 at=vec2(${EYE[0]}+(uv.x-.5)*wide/tall*far,${EYE[2].toFixed(1)}-far);
float a=0.;
for(int i=0;i<${RINGS};i++){vec4 r=ring[i];if(r.w<=0.)continue;float l=length(at-r.xy)-.6-r.z*4.6;a+=sin(l*2.5)*exp(-l*l*.3)*max(0.,1.-r.z/2.4)*r.w;}
vec2 to=uv+vec2(w*(.004+.013*d)+a*.007,h*(.001+.006*d)+a*.004)*calm;to.y=max(to.y,s+.001);
vec3 c=texture2D(pic,to).rgb*(1.+h*.045*calm);
vec2 n=vec2(64.,120.*tall);vec2 k=(floor(uv*n)+.5)/n;float kd=clamp((k.y-.635)/.365,0.,1.);float kp=1./(kd+.13);
float g=sin(kp*19.+k.x*9.+t*.9)*sin(k.x*41.-t*.7+kp*6.)*sin(k.x*13.+t*.37+k.y*50.);
c+=vec3(.75,.95,1.)*smoothstep(.55,.85,g)*(.2-.15*d)*calm*sun+vec3(.8,.97,1.)*max(0.,a)*.34*sun;
gl_FragColor=vec4(c,1.);}`;

// الفأس والجزيرة: عمق بس، بدون لون
export const SOLID_VS = 'attribute vec3 p;uniform mat4 v;void main(){gl_Position=v*vec4(p,1.);}';
export const SOLID_FS = 'void main(){gl_FragColor=vec4(0.);}';

// اللي بيسبحوا. اللي تحت المي ما ببين
export const BODY_VS = `attribute vec3 p,n,c;uniform mat4 v,m;varying vec3 k;varying float y;
void main(){vec4 w=m*vec4(p,1.);vec3 o=normalize((m*vec4(n,0.)).xyz);float l=.66+.46*max(0.,dot(o,normalize(vec3(-.5,.8,.5))))+.08*o.y;k=c*l;y=w.y-${LEVEL}.;gl_Position=v*w;}`;
export const BODY_FS = 'precision mediump float;varying vec3 k;varying float y;uniform vec3 lit;void main(){if(y<0.)discard;gl_FragColor=vec4(mix(vec3(.62,.86,.95),min(k,1.),smoothstep(0.,.9,y)*.5+.5)*lit,1.);}';
