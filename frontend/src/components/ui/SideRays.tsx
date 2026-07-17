"use client";

import { useRef, useEffect, useState } from 'react';
import { Renderer, Program, Triangle, Mesh } from 'ogl';
import './SideRays.css';

const hexToRgb = (hex: string): [number, number, number] => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : [1, 1, 1];
};

const originToFlip = (origin: string): [number, number] => {
  switch (origin) {
    case 'top-left': return [1, 0];
    case 'bottom-right': return [0, 1];
    case 'bottom-left': return [1, 1];
    default: return [0, 0];
  }
};

const SideRays = ({
  speed = 2.5,
  rayColor1 = '#059669',
  rayColor2 = '#34d399',
  intensity = 1.8,
  spread = 2,
  origin = 'top-right',
  tilt = 0,
  saturation = 1.5,
  blend = 0.75,
  falloff = 1.6,
  opacity = 0.8,
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const uniformsRef = useRef<any>(null);
  const rendererRef = useRef<any>(null);
  const animationIdRef = useRef<number | null>(null);
  const meshRef = useRef<any>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    observerRef.current = new IntersectionObserver(
      entries => { setIsVisible(entries[0].isIntersecting); },
      { threshold: 0.1 }
    );
    observerRef.current.observe(containerRef.current);
    return () => { observerRef.current?.disconnect(); observerRef.current = null; };
  }, []);

  useEffect(() => {
    if (!isVisible || !containerRef.current) return;
    if (cleanupRef.current) { cleanupRef.current(); cleanupRef.current = null; }

    const init = async () => {
      if (!containerRef.current) return;
      await new Promise(resolve => setTimeout(resolve, 10));
      if (!containerRef.current) return;

      const renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio, 2), alpha: true });
      rendererRef.current = renderer;
      const gl = renderer.gl;
      gl.canvas.style.width = '100%';
      gl.canvas.style.height = '100%';

      while (containerRef.current.firstChild) containerRef.current.removeChild(containerRef.current.firstChild);
      containerRef.current.appendChild(gl.canvas);

      const vert = `attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}`;
      const frag = `precision highp float;
uniform float iTime;uniform vec2 iResolution;uniform float iSpeed;uniform vec3 iRayColor1;uniform vec3 iRayColor2;
uniform float iIntensity;uniform float iSpread;uniform float iFlipX;uniform float iFlipY;
uniform float iTilt;uniform float iSaturation;uniform float iBlend;uniform float iFalloff;uniform float iOpacity;
float rs(vec2 rp,vec2 rd,vec2 c,float sa,float sb,float sp){
  vec2 sc=c-rp;float ca=dot(normalize(sc),rd);
  return clamp((.45+.15*sin(ca*sa+iTime*sp))+(.3+.2*cos(-ca*sb+iTime*sp)),0.,1.)*clamp((iResolution.x-length(sc))/iResolution.x,.5,1.);
}
void main(){
  vec2 fc=gl_FragCoord.xy;
  if(iFlipX>.5)fc.x=iResolution.x-fc.x;if(iFlipY>.5)fc.y=iResolution.y-fc.y;
  vec2 c=vec2(fc.x,iResolution.y-fc.y);
  vec2 rp=vec2(iResolution.x*1.1,-.5*iResolution.y);
  float tr=iTilt*3.14159265/180.,cs=cos(tr),sn=sin(tr);
  vec2 rel=c-rp;vec2 tc=vec2(rel.x*cs-rel.y*sn,rel.x*sn+rel.y*cs)+rp;
  float hs=iSpread*.275;
  vec2 rd1=normalize(vec2(cos(.785398+hs),sin(.785398+hs)));
  vec2 rd2=normalize(vec2(cos(.785398-hs),sin(.785398-hs)));
  vec4 r1=vec4(iRayColor1,1.)*rs(rp,rd1,tc,36.2214,21.11349,iSpeed);
  vec4 r2=vec4(iRayColor2,1.)*rs(rp,rd2,tc,22.3991,18.0234,iSpeed*.2);
  vec4 col=r1*(1.-iBlend)*.9+r2*iBlend*.9;
  float dtl=length(fc.xy-vec2(rp.x,iResolution.y-rp.y))/iResolution.y;
  float b=iIntensity*.4/pow(max(dtl,.001),iFalloff);
  col.rgb*=b;
  float g=dot(col.rgb,vec3(.299,.587,.114));
  col.rgb=mix(vec3(g),col.rgb,iSaturation);
  col.a=max(col.r,max(col.g,col.b))*iOpacity;
  gl_FragColor=col;
}`;

      const [flipX, flipY] = originToFlip(origin);
      const uniforms = {
        iTime: { value: 0 }, iResolution: { value: [1, 1] }, iSpeed: { value: speed },
        iRayColor1: { value: hexToRgb(rayColor1) }, iRayColor2: { value: hexToRgb(rayColor2) },
        iIntensity: { value: intensity }, iSpread: { value: spread },
        iFlipX: { value: flipX }, iFlipY: { value: flipY }, iTilt: { value: tilt },
        iSaturation: { value: saturation }, iBlend: { value: blend },
        iFalloff: { value: falloff }, iOpacity: { value: opacity }
      };
      uniformsRef.current = uniforms;

      const geometry = new Triangle(gl);
      const program = new Program(gl, { vertex: vert, fragment: frag, uniforms });
      const mesh = new Mesh(gl, { geometry, program });
      meshRef.current = mesh;

      const updateSize = () => {
        if (!containerRef.current || !renderer) return;
        renderer.dpr = Math.min(window.devicePixelRatio, 2);
        const { clientWidth: w, clientHeight: h } = containerRef.current;
        renderer.setSize(w, h);
        uniforms.iResolution.value = [w * renderer.dpr, h * renderer.dpr];
      };

      const loop = (t: number) => {
        if (!rendererRef.current || !uniformsRef.current || !meshRef.current) return;
        uniforms.iTime.value = t * 0.001;
        try { renderer.render({ scene: mesh }); animationIdRef.current = requestAnimationFrame(loop); } catch {}
      };

      window.addEventListener('resize', updateSize);
      updateSize();
      animationIdRef.current = requestAnimationFrame(loop);

      cleanupRef.current = () => {
        if (animationIdRef.current) { cancelAnimationFrame(animationIdRef.current); animationIdRef.current = null; }
        window.removeEventListener('resize', updateSize);
        if (renderer) {
          try {
            const loseCtx = renderer.gl.getExtension('WEBGL_lose_context');
            if (loseCtx) loseCtx.loseContext();
            const c = renderer.gl.canvas;
            if (c && c.parentNode) c.parentNode.removeChild(c);
          } catch {}
        }
        rendererRef.current = null; uniformsRef.current = null; meshRef.current = null;
      };
    };

    init();
    return () => { if (cleanupRef.current) { cleanupRef.current(); cleanupRef.current = null; } };
  }, [isVisible, speed, rayColor1, rayColor2, intensity, spread, origin, tilt, saturation, blend, falloff, opacity]);

  return <div ref={containerRef} className={`side-rays-container ${className}`.trim()} />;
};

export default SideRays;
