// =====================================================================
// Code Dimension — 视觉效果
// 8. Three.js 3D 背景 / 9. Shader GLSL 特效 / 2. Canvas 粒子系统
// =====================================================================

import { useEffect, useRef } from 'react'

// ---- 8. Three.js 3D 宇宙背景 ----
export function ThreeDBackground({ visible }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!visible) return
    const container = containerRef.current
    if (!container) return

    let scene, camera, renderer, particles, cubes = [], animId

    const init = async () => {
      const THREE = await import('three')
      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100)
      camera.position.z = 6

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setSize(container.clientWidth, container.clientHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      container.appendChild(renderer.domElement)

      // Particle field
      const pCount = 1000
      const pg = new THREE.BufferGeometry()
      const pos = new Float32Array(pCount * 3)
      for (let i = 0; i < pCount * 3; i += 3) {
        pos[i] = (Math.random() - 0.5) * 20
        pos[i + 1] = (Math.random() - 0.5) * 20
        pos[i + 2] = (Math.random() - 0.5) * 20
      }
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      const pm = new THREE.PointsMaterial({ color: 0x818cf8, size: 0.04, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending })
      particles = new THREE.Points(pg, pm)
      scene.add(particles)

      // Floating cubes
      for (let i = 0; i < 8; i++) {
        const g = new THREE.BoxGeometry(0.15, 0.15, 0.15)
        const m = new THREE.MeshBasicMaterial({
          color: [0x818cf8, 0xa78bfa, 0x34d399, 0xf472b6][Math.floor(Math.random() * 4)],
          wireframe: true, transparent: true, opacity: 0.3,
        })
        const cube = new THREE.Mesh(g, m)
        cube.position.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4)
        cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0)
        scene.add(cube)
        cubes.push(cube)
      }

      const animate = () => {
        if (particles) particles.rotation.y += 0.001
        cubes.forEach((c, i) => {
          c.rotation.x += 0.005 + i * 0.001
          c.rotation.y += 0.008 + i * 0.002
        })
        if (renderer && scene && camera) renderer.render(scene, camera)
        animId = requestAnimationFrame(animate)
      }
      animate()
    }
    init()

    return () => {
      if (animId) cancelAnimationFrame(animId)
      if (renderer) {
        renderer.dispose()
        if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement)
      }
    }
  }, [visible])

  if (!visible) return null
  return <div ref={containerRef} className="fixed inset-0 z-0 pointer-events-none" style={{ opacity: 0.3 }} />
}

// ---- 9. Shader GLSL 波纹效果 ----
export function ShaderOverlay({ active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const vs = gl.createShader(gl.VERTEX_SHADER)
    gl.shaderSource(vs, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}')
    gl.compileShader(vs)

    const fs = gl.createShader(gl.FRAGMENT_SHADER)
    gl.shaderSource(fs, `
      precision highp float;
      uniform float uT; uniform vec2 uR;
      void main(){
        vec2 uv=gl_FragCoord.xy/uR;
        float d=distance(uv,vec2(0.5));
        float w=sin(d*20.0-uT*2.0)*0.5+0.5;
        float w2=sin(d*30.0+uT*1.5)*0.5+0.5;
        vec3 c=mix(vec3(0.5,0.55,0.97),vec3(0.65,0.5,0.96),w);
        c=mix(c,vec3(0.2,0.8,0.9),w2);
        gl_FragColor=vec4(c,(1.0-d)*0.15*w);
      }
    `)
    gl.compileShader(fs)

    const prog = gl.createProgram()
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog)
    gl.useProgram(prog)

    const verts = new Float32Array([-1,-1,1,-1,-1,1,1,1])
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uT = gl.getUniformLocation(prog, 'uT'), uR = gl.getUniformLocation(prog, 'uR')
    let animId
    const render = () => {
      gl.uniform1f(uT, performance.now() / 1000)
      gl.uniform2f(uR, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      animId = requestAnimationFrame(render)
    }
    render()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs); gl.deleteBuffer(buf)
    }
  }, [active])

  if (!active) return null
  return <canvas ref={canvasRef} className="fixed inset-0 z-[1] pointer-events-none" style={{ opacity: 0.6 }} />
}
