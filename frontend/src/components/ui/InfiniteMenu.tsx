"use client";

import { useEffect, useRef, useState } from 'react';
import { mat4, quat, vec2, vec3 } from 'gl-matrix';
import './InfiniteMenu.css';

// ============ WebGL Shaders & Engine (compressed from original) ============

const VERT = `#version 300 es
uniform mat4 uWorldMatrix, uViewMatrix, uProjectionMatrix;
uniform vec3 uCameraPosition;
uniform vec4 uRotationAxisVelocity;
in vec3 aModelPosition, aModelNormal;
in vec2 aModelUvs;
in mat4 aInstanceMatrix;
out vec2 vUvs;
out float vAlpha;
flat out int vInstanceId;
void main() {
  vec4 wp = uWorldMatrix * aInstanceMatrix * vec4(aModelPosition, 1.);
  vec3 cp = (uWorldMatrix * aInstanceMatrix * vec4(0.,0.,0.,1.)).xyz;
  float r = length(cp);
  if (gl_VertexID > 0) {
    vec3 ra = uRotationAxisVelocity.xyz;
    float rv = min(.15, uRotationAxisVelocity.w * 15.);
    vec3 sd = normalize(cross(cp, ra));
    vec3 rvp = normalize(wp.xyz - cp);
    float s = dot(sd, rvp);
    float inv = min(0., abs(s) - 1.);
    s = rv * sign(s) * abs(inv*inv*inv + 1.);
    wp.xyz += sd * s;
  }
  wp.xyz = r * normalize(wp.xyz);
  gl_Position = uProjectionMatrix * uViewMatrix * wp;
  vAlpha = smoothstep(0.5, 1., normalize(wp.xyz).z) * .9 + .1;
  vUvs = aModelUvs;
  vInstanceId = gl_InstanceID;
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform int uItemCount, uAtlasSize;
out vec4 outColor;
in vec2 vUvs;
in float vAlpha;
flat in int vInstanceId;
void main() {
  int ii = vInstanceId % uItemCount;
  int cpr = uAtlasSize;
  vec2 cs = vec2(1.) / vec2(float(cpr));
  vec2 co = vec2(float(ii % cpr), float(ii / cpr)) * cs;
  ivec2 ts = textureSize(uTex, 0);
  float ia = float(ts.x) / float(ts.y);
  float sc = max(ia / 1., 1. / ia);
  vec2 st = (vec2(vUvs.x, 1. - vUvs.y) - .5) * sc + .5;
  st = clamp(st, 0., 1.) * cs + co;
  outColor = texture(uTex, st);
  outColor.a *= vAlpha;
}`;

// ============ Geometry builders (minimal) ============

function makeIcosahedronPositions(r: number) {
  const t = (1 + Math.sqrt(5)) / 2;
  const raw = [-1,t,0, 1,t,0, -1,-t,0, 1,-t,0, 0,-1,t, 0,1,t, 0,-1,-t, 0,1,-t, t,0,-1, t,0,1, -t,0,-1, -t,0,1];
  const faces = [0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
  const verts: number[] = [];
  for (const i of faces) verts.push(raw[i*3], raw[i*3+1], raw[i*3+2]);
  // Normalize to sphere
  const result: number[] = [];
  for (let i = 0; i < verts.length; i += 3) {
    const len = Math.sqrt(verts[i]**2 + verts[i+1]**2 + verts[i+2]**2);
    result.push(verts[i]/len*r, verts[i+1]/len*r, verts[i+2]/len*r);
  }
  // Deduplicate
  const seen = new Map<string, number>();
  const uniq: number[][] = [];
  for (let i = 0; i < result.length; i += 3) {
    const key = result.slice(i, i+3).map(v => v.toFixed(6)).join(',');
    if (!seen.has(key)) { seen.set(key, uniq.length); uniq.push([result[i], result[i+1], result[i+2]]); }
  }
  return uniq;
}

interface ToolItem { image: string; link: string; title: string; description: string; }

export default function InfiniteMenu({ items = [] as ToolItem[] }: { items: ToolItem[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeItem, setActiveItem] = useState<ToolItem | null>(null);
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || items.length === 0) return;

    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl) return;
    let animId: number;
    let control: any;
    let atlasSize: number;
    let tex: WebGLTexture;
    let discVAO: WebGLVertexArrayObject;
    let discIndexCount: number;
    let instanceCount: number;
    let instanceBuf: WebGLBuffer;
    let instanceMats: Float32Array;
    const positions = makeIcosahedronPositions(2);
    instanceCount = positions.length;
    let prog: WebGLProgram;
    const locs: Record<string, any> = {};

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio);
      const w = Math.round(canvas!.clientWidth * dpr);
      const h = Math.round(canvas!.clientHeight * dpr);
      if (canvas!.width !== w || canvas!.height !== h) {
        canvas!.width = w; canvas!.height = h;
        gl!.viewport(0, 0, w, h);
      }
    }

    function mkShader(type: number, src: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src); gl!.compileShader(s);
      return s;
    }

    // Build program
    prog = gl.createProgram()!;
    gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, 'aModelPosition');
    gl.bindAttribLocation(prog, 1, 'aModelNormal');
    gl.bindAttribLocation(prog, 2, 'aModelUvs');
    gl.bindAttribLocation(prog, 3, 'aInstanceMatrix');
    gl.linkProgram(prog);
    locs.uWorldMatrix = gl.getUniformLocation(prog, 'uWorldMatrix');
    locs.uViewMatrix = gl.getUniformLocation(prog, 'uViewMatrix');
    locs.uProjectionMatrix = gl.getUniformLocation(prog, 'uProjectionMatrix');
    locs.uCameraPosition = gl.getUniformLocation(prog, 'uCameraPosition');
    locs.uRotationAxisVelocity = gl.getUniformLocation(prog, 'uRotationAxisVelocity');
    locs.uTex = gl.getUniformLocation(prog, 'uTex');
    locs.uItemCount = gl.getUniformLocation(prog, 'uItemCount');
    locs.uAtlasSize = gl.getUniformLocation(prog, 'uAtlasSize');

    // Disc geometry (flat circle)
    const steps = 32;
    const discVerts: number[] = [0,0,0, 0.5,0.5];
    for (let i = 0; i <= steps; i++) {
      const a = 2*Math.PI*i/steps;
      discVerts.push(Math.cos(a), Math.sin(a), 0, Math.cos(a)*0.5+0.5, Math.sin(a)*0.5+0.5);
    }
    const discIdx: number[] = [];
    for (let i = 1; i <= steps; i++) discIdx.push(0, i, i+1);
    discIndexCount = discIdx.length;

    const vbuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(discVerts), gl.STATIC_DRAW);
    const ibuf = gl.createBuffer()!;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(discIdx), gl.STATIC_DRAW);
    discVAO = gl.createVertexArray()!;
    gl.bindVertexArray(discVAO);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbuf);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);

    // Instance matrices
    instanceMats = new Float32Array(instanceCount * 16);
    instanceBuf = gl.createBuffer()!;
    gl.bindVertexArray(discVAO);
    gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuf);
    gl.bufferData(gl.ARRAY_BUFFER, instanceMats.byteLength, gl.DYNAMIC_DRAW);
    for (let j = 0; j < 4; j++) {
      const loc = 3 + j;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 64, j * 16);
      gl.vertexAttribDivisor(loc, 1);
    }

    // Texture atlas
    atlasSize = Math.ceil(Math.sqrt(items.length));
    tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const cellSize = 256;
    const atlasCanvas = document.createElement('canvas');
    atlasCanvas.width = atlasSize * cellSize;
    atlasCanvas.height = atlasSize * cellSize;
    const ctx = atlasCanvas.getContext('2d')!;

    let loadedCount = 0;
    items.forEach((item, i) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const x = (i % atlasSize) * cellSize;
        const y = Math.floor(i / atlasSize) * cellSize;
        ctx.drawImage(img, x, y, cellSize, cellSize);
        loadedCount++;
        if (loadedCount === items.length) {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
          gl.generateMipmap(gl.TEXTURE_2D);
        }
      };
      img.onerror = () => {
        // Fallback: colored square
        ctx.fillStyle = `hsl(${(i * 60) % 360}, 50%, 30%)`;
        ctx.fillRect((i % atlasSize) * cellSize, Math.floor(i / atlasSize) * cellSize, cellSize, cellSize);
        ctx.fillStyle = '#fff';
        ctx.font = '48px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.title.slice(0, 2), (i % atlasSize) * cellSize + cellSize/2, Math.floor(i / atlasSize) * cellSize + cellSize/2 + 16);
        loadedCount++;
        if (loadedCount === items.length) {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
          gl.generateMipmap(gl.TEXTURE_2D);
        }
      };
      img.src = item.image;
    });

    // Arcball control
    const orient = quat.create();
    const pointerRot = quat.create();
    const comb = quat.create();
    let isDown = false;
    let prevX = 0, prevY = 0;
    let rotVel = 0;
    const rotAxis = vec3.fromValues(1, 0, 0);
    let snapTarget: vec3 | null = null;
    const snapDir = vec3.fromValues(0, 0, -1);

    function project(px: number, py: number) {
      const w = canvas!.clientWidth, h = canvas!.clientHeight;
      const s = Math.max(w, h) - 1;
      const x = (2*px - w - 1) / s, y = (2*py - h - 1) / s;
      const xySq = x*x + y*y;
      const z = xySq <= 2 ? Math.sqrt(4 - xySq) : 4 / Math.sqrt(xySq);
      return vec3.fromValues(-x, y, z);
    }

    canvas.addEventListener('pointerdown', (e: PointerEvent) => { isDown = true; prevX = e.clientX; prevY = e.clientY; });
    canvas.addEventListener('pointerup', () => { isDown = false; });
    canvas.addEventListener('pointerleave', () => { isDown = false; });
    canvas.style.touchAction = 'none';

    function findNearest() {
      const n = snapTarget || snapDir;
      const inv = quat.conjugate(quat.create(), orient);
      const nt = vec3.transformQuat(vec3.create(), n, inv);
      let maxD = -1, idx = 0;
      for (let i = 0; i < positions.length; i++) {
        const d = vec3.dot(nt, positions[i] as any);
        if (d > maxD) { maxD = d; idx = i; }
      }
      return idx;
    }

    let cameraZ = 3;
    let frames = 0;

    function frame(time: number) {
      frames++;
      const dt = Math.min(32, 16) / 16;
      resize();
      const gl2 = gl!;

      // Pointer rotation
      if (isDown) {
        const mid = project((prevX + (prevX)) / 2, (prevY + (prevY)) / 2);
        const qq = project(prevX, prevY);
        const a = vec3.normalize(vec3.create(), mid);
        const b = vec3.normalize(vec3.create(), qq);
        const axis = vec3.cross(vec3.create(), a, b);
        vec3.normalize(axis, axis);
        const d = Math.max(-1, Math.min(1, vec3.dot(a, b)));
        const angle = Math.acos(d) * 0.3;
        const q = quat.setAxisAngle(quat.create(), axis, angle);
        quat.multiply(pointerRot, q, pointerRot);
        quat.normalize(pointerRot, pointerRot);
        cameraZ = Math.min(cameraZ + rotVel * 20 + 0.1, 8);
      } else {
        quat.slerp(pointerRot, pointerRot, quat.create(), 0.1);
        if (snapTarget) {
          const ax2 = vec3.cross(vec3.create(), snapTarget, snapDir);
          vec3.normalize(ax2, ax2);
          const d2 = Math.max(-1, Math.min(1, vec3.dot(snapTarget, snapDir)));
          const a2 = Math.acos(d2) * 0.2;
          quat.setAxisAngle(comb, ax2, a2);
          quat.multiply(pointerRot, comb, pointerRot);
        }
        cameraZ += (3 - cameraZ) / 7;
      }
      quat.multiply(orient, pointerRot, orient);
      quat.normalize(orient, orient);

      // Rotation velocity
      const rad = Math.acos(comb[3]) * 2;
      const s2 = Math.sin(rad/2);
      if (s2 > 0.000001) { rotAxis[0] = comb[0]/s2; rotAxis[1] = comb[1]/s2; rotAxis[2] = comb[2]/s2; }
      rotVel += (rad/(2*Math.PI) - rotVel) * 0.5;

      // Nearest item tracking
      if (!isDown) {
        const idx = findNearest();
        setActiveItem(items[idx % items.length]);
        const pos = positions[idx] as number[];
        snapTarget = vec3.transformQuat(vec3.create(), vec3.normalize(vec3.create(), vec3.fromValues(pos[0], pos[1], pos[2])), orient);
      }
      setIsMoving(isDown || Math.abs(rotVel) > 0.01);

      // Camera
      const camPos = vec3.fromValues(0, 0, cameraZ);
      const view = mat4.create();
      mat4.targetTo(view, camPos, [0,0,0], [0,1,0]);
      const proj = mat4.create();
      const aspect = canvas!.clientWidth / canvas!.clientHeight;
      mat4.perspective(proj, Math.PI/4, aspect, 0.1, 40);

      // Update instances
      for (let i = 0; i < instanceCount; i++) {
        const p = positions[i] as number[];
        const wp = vec3.transformQuat(vec3.create(), vec3.fromValues(p[0], p[1], p[2]), orient);
        const scale = 0.2;
        const m = mat4.create();
        mat4.multiply(m, m, mat4.fromTranslation(mat4.create(), vec3.negate(vec3.create(), wp)));
        mat4.multiply(m, m, mat4.targetTo(mat4.create(), [0,0,0], wp, [0,1,0]));
        mat4.multiply(m, m, mat4.fromScaling(mat4.create(), [scale, scale, scale]));
        mat4.multiply(m, m, mat4.fromTranslation(mat4.create(), [0,0,-2]));
        instanceMats.set(m, i * 16);
      }
      gl2.bindBuffer(gl.ARRAY_BUFFER, instanceBuf);
      gl2.bufferSubData(gl.ARRAY_BUFFER, 0, instanceMats);

      // Render
      gl2.clearColor(0,0,0,0);
      gl2.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl2.enable(gl.CULL_FACE);
      gl2.enable(gl.DEPTH_TEST);
      gl2.useProgram(prog);
      gl2.uniformMatrix4fv(locs.uWorldMatrix, false, mat4.create());
      gl2.uniformMatrix4fv(locs.uViewMatrix, false, view);
      gl2.uniformMatrix4fv(locs.uProjectionMatrix, false, proj);
      gl2.uniform3f(locs.uCameraPosition, camPos[0], camPos[1], camPos[2]);
      gl2.uniform4f(locs.uRotationAxisVelocity, rotAxis[0], rotAxis[1], rotAxis[2], rotVel*1.1);
      gl2.uniform1i(locs.uItemCount, items.length);
      gl2.uniform1i(locs.uAtlasSize, atlasSize);
      gl2.uniform1i(locs.uTex, 0);
      gl2.activeTexture(gl.TEXTURE0);
      gl2.bindTexture(gl.TEXTURE_2D, tex);
      gl2.bindVertexArray(discVAO);
      gl2.drawElementsInstanced(gl.TRIANGLES, discIndexCount, gl.UNSIGNED_SHORT, 0, instanceCount);

      animId = requestAnimationFrame(frame);
    }

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [items]);

  return (
    <div className="infinite-menu-container">
      <canvas ref={canvasRef} className="infinite-menu-canvas" />
      {activeItem && (
        <>
          <h2 className={`inf-menu-title ${isMoving ? 'inactive' : 'active'}`}>{activeItem.title}</h2>
          <p className={`inf-menu-desc ${isMoving ? 'inactive' : 'active'}`}>{activeItem.description}</p>
          <div onClick={() => activeItem.link && window.open(activeItem.link, '_blank')}
            className={`inf-menu-btn ${isMoving ? 'inactive' : 'active'}`}>
            ↗
          </div>
        </>
      )}
    </div>
  );
}
