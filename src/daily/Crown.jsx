import { useEffect, useRef } from 'react';
import { CROWN, GOLD, RUBIES, RUBY } from '../shared/crownModel';
import { all, makeProgram, move, readVoxels, rotX, rotY, size } from '../shared/gl';
import { boxes } from '../shared/voxels';
import './crown.css';

const LAP = 5; // ثواني اللفة، زي الصندوق اللي تحته
const VS = `attribute vec3 p,n,c;uniform mat4 m,v;varying vec3 k;
void main(){vec3 w=normalize((m*vec4(n,0.)).xyz);k=c*(.66+.36*max(0.,dot(w,normalize(vec3(-.45,.75,.65))))+.14*w.y);gl_Position=v*m*vec4(p,1.);}`;
const FS = 'precision mediump float;varying vec3 k;void main(){gl_FragColor=vec4(min(k*1.14,1.),1.);}';

// التاج الـ3D اللي فوق راس البطل، بلف لحاله
export function Crown() {
  const box = useRef(null);
  useEffect(() => {
    const canvas = document.createElement('canvas');
    box.current.append(canvas);
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) return () => canvas.remove();
    const sharp = Math.min(3, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * sharp);
    canvas.height = Math.round(canvas.clientHeight * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const program = makeProgram(gl, VS, FS);
    gl.useProgram(program);
    const data = new Float32Array([...boxes(CROWN, GOLD), ...boxes(RUBIES, RUBY)]);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    readVoxels(gl, program);
    gl.enable(gl.DEPTH_TEST);
    // بتطلّع من فوق شوي، عشان يبين إنه فاضي من جوا
    const wide = 2 / 14.6;
    const view = all(size(wide, (wide * canvas.width) / canvas.height, -0.04), rotX(0.42), move(0, -2.3, 0));
    gl.uniformMatrix4fv(gl.getUniformLocation(program, 'v'), false, view);
    const turn = gl.getUniformLocation(program, 'm');
    const still = document.documentElement.dataset.motion === 'less';
    let frame;
    const draw = (now) => {
      gl.uniformMatrix4fv(turn, false, rotY(still ? 0.5 : (now / 1000 / LAP) * Math.PI * 2));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 9);
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, []);
  return <span ref={box} className="daily-crown" />;
}
