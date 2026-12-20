import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/** Solid, bevelled elliptical cross-section swept along a spatial double helix.
 * The two centres remain diametrically opposed, so the strands never intersect.
 */
function ribbonGeometry(phase: number) {
  const segments = 116;
  const sides = 12;
  const positions: number[] = [];
  const indices: number[] = [];
  const center = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const radial = new THREE.Vector3();
  const width = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const turns = Math.PI * 2.5;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const a = turns * t + phase - Math.PI / 2;
    const radius = 0.96;
    center.set((t - .5) * 5.2, radius * Math.sin(a), radius * Math.cos(a));
    tangent.set(5.2, radius * turns * Math.cos(a), -radius * turns * Math.sin(a)).normalize();
    radial.set(0, Math.sin(a), Math.cos(a));
    width.crossVectors(tangent, radial).normalize();
    normal.crossVectors(width, tangent).normalize();
    const twist = .22 * Math.sin(t * Math.PI * 2);
    width.applyAxisAngle(tangent, twist);
    normal.applyAxisAngle(tangent, twist);
    for (let j = 0; j < sides; j++) {
      const q = j * Math.PI * 2 / sides;
      // Rounded rectangular profile, thicker at the bevels than a flat surface.
      const u = Math.sign(Math.cos(q)) * Math.pow(Math.abs(Math.cos(q)), .48) * .32;
      const v = Math.sign(Math.sin(q)) * Math.pow(Math.abs(Math.sin(q)), .48) * .074;
      positions.push(center.x + width.x*u + normal.x*v, center.y + width.y*u + normal.y*v, center.z + width.z*u + normal.z*v);
      if (i < segments) {
        const a = i * sides + j, b = i * sides + (j + 1) % sides;
        indices.push(a,a+sides,b,b,a+sides,b+sides);
      }
    }
  }
  // Close the solid at both ends.
  for (let j = 1; j < sides - 1; j++) {
    indices.push(0,j,j+1);
    const end = segments * sides;
    indices.push(end,end+j+1,end+j);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

type RibbonProps = { focused: number | null; children: React.ReactNode; reducedMotion: boolean };

/** Keep the accessible static illustration mounted until the first WebGL frame
 * succeeds, and restore it on context loss. Canvas never owns page interaction.
 */
export default function RecapRibbon({ focused, children, reducedMotion }: RibbonProps) {
  const host = useRef<HTMLDivElement>(null);
  const focus = useRef(focused);
  const [ready, setReady] = useState(false);
  focus.current = focused;

  useEffect(() => {
    const node = host.current;
    setReady(false);
    if (!node || reducedMotion) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-4, 4, 2.5, -2.5, .1, 50);
    camera.position.set(0, 0, 12);
    camera.lookAt(0, 0, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    node.appendChild(renderer.domElement);
    const group = new THREE.Group();
    scene.add(group);
    const palette = ['#f3cf9b','#b8a2ff'];
    const strands = palette.map((color,i) => {
      const geometry = ribbonGeometry(i * Math.PI);
      const material = new THREE.MeshPhysicalMaterial({
        color, roughness: .39, metalness: .19, clearcoat: .38,
        clearcoatRoughness: .34, side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(geometry,material);
      group.add(mesh);
      return { geometry, material, base: new THREE.Color(color), dim: new THREE.Color(i ? '#55436f' : '#75604c') };
    });
    scene.add(new THREE.HemisphereLight('#f7efe5','#42354f', 1.7));
    const key = new THREE.DirectionalLight('#ffe3c3',3.1);
    key.position.set(-3,5,7);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#c0aaff',1.8);
    rim.position.set(3,-2,-4);
    scene.add(rim);
    const fill = new THREE.DirectionalLight('#f2c5ce',.5);
    fill.position.set(5,2,4);
    scene.add(fill);
    let stopped = false;
    let raf = 0;
    let first = true;
    let last = 0;
    let widthPx = 0;
    let heightPx = 0;
    let origin = 0;
    const contextLost = (event: Event) => {
      event.preventDefault();
      stopped = true;
      cancelAnimationFrame(raf);
      setReady(false);
    };
    renderer.domElement.addEventListener('webglcontextlost',contextLost);
    const resize = () => {
      widthPx = node.clientWidth;
      heightPx = node.clientHeight;
      if (!widthPx || !heightPx) return;
      const aspect = widthPx / heightPx;
      // Fit both dimensions for every viewport; rotation amplitude is bounded.
      const halfHeight = Math.max(1.86, 3.42 / aspect);
      camera.left = -halfHeight * aspect;
      camera.right = halfHeight * aspect;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(widthPx,heightPx,false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    const render = (now: number) => {
      if (stopped) return;
      raf = requestAnimationFrame(render);
      if (document.hidden || !widthPx || !heightPx || (last && now-last < 31)) return;
      if (!origin) origin = now;
      const t = (now-origin)/1000;
      const dt = last ? Math.min(.12,(now-last)/1000) : .04;
      last = now;
      group.rotation.set(.16 + Math.sin(t*.72)*.23, .10 + Math.sin(t*.51)*.13, -.15);
      for (let i=0;i<strands.length;i++) {
        const s = strands[i];
        const target = focus.current === null || focus.current === i ? s.base : s.dim;
        s.material.color.lerp(target,1-Math.exp(-dt*9));
      }
      try {
        renderer.render(scene,camera);
        if(first) { first=false; setReady(true); }
      } catch {
        stopped=true;
        cancelAnimationFrame(raf);
        setReady(false);
      }
    };
    raf=requestAnimationFrame(render);
    return () => {
      stopped=true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost',contextLost);
      strands.forEach(({geometry,material})=>{geometry.dispose();material.dispose();});
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  },[reducedMotion]);

  return <div className={`a1-ribbon-view ${ready && !reducedMotion ? 'a1-ribbon-webgl' : ''}`} aria-hidden="true">
    <div className="a1-ribbon-fallback">{children}</div>
    <div className="a1-ribbon-canvas" ref={host}/>
  </div>;
}

