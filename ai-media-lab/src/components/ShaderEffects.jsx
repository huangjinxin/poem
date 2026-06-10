import { useEffect, useRef, useState } from 'react'

const shaders = {
  '宇宙星云': `
    precision highp float;
    uniform float uTime;
    uniform vec2 uResolution;
    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);
      float t = uTime * 0.15;
      vec3 col = vec3(0.0);
      for (int i = 0; i < 4; i++) {
        vec2 p = uv * (1.5 + float(i) * 1.5);
        p += vec2(sin(t * (0.5 + float(i) * 0.2)), cos(t * (0.3 + float(i) * 0.2)));
        float v = sin(p.x * 3.0 + p.y * 2.0 + t * (1.0 + float(i) * 0.5)) * 0.5 + 0.5;
        v *= sin(p.y * 2.0 - p.x * 3.0 + t * 0.7) * 0.5 + 0.5;
        col += vec3(v * 0.3, v * 0.2, v * 0.5);
      }
      col = pow(col * 0.6, vec3(1.0));
      gl_FragColor = vec4(col, 1.0);
    }
  `,
  '流光波纹': `
    precision highp float;
    uniform float uTime;
    uniform vec2 uResolution;
    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution;
      float t = uTime * 0.6;
      float d = distance(uv, vec2(0.5 + 0.3 * sin(t * 0.3), 0.5 + 0.3 * cos(t * 0.4)));
      float wave = sin(d * 20.0 - t * 3.0) * 0.5 + 0.5;
      float wave2 = sin(d * 30.0 + t * 2.0) * 0.5 + 0.5;
      vec3 col1 = vec3(0.50, 0.55, 0.97);
      vec3 col2 = vec3(0.65, 0.50, 0.96);
      vec3 col3 = vec3(0.20, 0.80, 0.90);
      vec3 col = mix(col1, col2, wave);
      col = mix(col, col3, wave2);
      col *= (1.0 - d * 0.5);
      gl_FragColor = vec4(col, 1.0);
    }
  `,
  '赛博网格': `
    precision highp float;
    uniform float uTime;
    uniform vec2 uResolution;
    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution;
      float t = uTime * 0.2;
      vec2 grid = fract(uv * 20.0 + vec2(t * 0.1, t * 0.15));
      float line = min(grid.x, 1.0 - grid.x);
      line = min(line, min(grid.y, 1.0 - grid.y));
      float v = 1.0 - smoothstep(0.0, 0.06, line);
      float pulse = sin(uv.x * 30.0 + uv.y * 20.0 + t * 5.0) * 0.5 + 0.5;
      vec3 col = mix(vec3(0.85, 0.9, 1.0), vec3(0.50, 0.55, 0.97), v * 0.8);
      col += vec3(0.6, 0.4, 0.8) * pulse * 0.15;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
}

function compile(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  return s
}

export default function ShaderEffects() {
  const canvasRef = useRef(null)
  const [active, setActive] = useState('宇宙星云')
  const animRef = useRef(null)
  const t0Ref = useRef(Date.now())

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect()
      canvas.width = rect.width - 32
      canvas.height = 260
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const vs = compile(gl, gl.VERTEX_SHADER, `
      attribute vec2 aP;
      void main() { gl_Position = vec4(aP, 0.0, 1.0); }
    `)
    const fs = compile(gl, gl.FRAGMENT_SHADER, shaders[active])
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS) || !gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      return
    }

    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const verts = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW)

    const loc = gl.getAttribLocation(prog, 'aP')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uRes = gl.getUniformLocation(prog, 'uResolution')

    const render = () => {
      const t = (Date.now() - t0Ref.current) / 1000
      gl.uniform1f(uTime, t)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      animRef.current = requestAnimationFrame(render)
    }
    render()

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      gl.deleteBuffer(buf)
    }
  }, [active])

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {Object.keys(shaders).map(name => (
          <button key={name} onClick={() => { t0Ref.current = Date.now(); setActive(name) }}
            className={`px-3 py-1 text-xs rounded-full border transition ${
              active === name ? 'bg-purple-500 text-white border-purple-500' : 'border-gray-300 text-gray-600 hover:border-purple-400 hover:text-purple-600'
            }`}>{name}</button>
        ))}
      </div>
      <canvas ref={canvasRef} className="w-full rounded-xl border border-purple-200" style={{ height: 260 }} />
    </div>
  )
}
