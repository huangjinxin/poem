import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ThreeDScene() {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000)
    camera.position.z = 5

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    const ambient = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambient)
    const point1 = new THREE.PointLight(0x818cf8, 2, 10)
    point1.position.set(2, 3, 4)
    scene.add(point1)
    const point2 = new THREE.PointLight(0xf472b6, 2, 10)
    point2.position.set(-2, -1, 3)
    scene.add(point2)

    const geo = new THREE.TorusKnotGeometry(1, 0.3, 100, 16)
    const mat = new THREE.MeshPhongMaterial({
      color: 0x818cf8, emissive: 0x6366f1, emissiveIntensity: 0.2,
      metalness: 0.5, roughness: 0.3,
    })
    const knot = new THREE.Mesh(geo, mat)
    scene.add(knot)

    const wireGeo = new THREE.TorusKnotGeometry(1.03, 0.33, 100, 16)
    const wireMat = new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: 0.2 })
    const wire = new THREE.Mesh(wireGeo, wireMat)
    scene.add(wire)

    const pCount = 1500
    const pGeo = new THREE.BufferGeometry()
    const pos = new Float32Array(pCount * 3)
    for (let i = 0; i < pCount * 3; i += 3) {
      const r = 2 + Math.random() * 2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i] = r * Math.sin(phi) * Math.cos(theta)
      pos[i + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i + 2] = r * Math.cos(phi)
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const pMat = new THREE.PointsMaterial({ color: 0xa78bfa, size: 0.04, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending })
    const particles = new THREE.Points(pGeo, pMat)
    scene.add(particles)

    let mouseX = 0, mouseY = 0
    const onMouse = (e) => {
      const rect = container.getBoundingClientRect()
      mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1
      mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1
    }
    container.addEventListener('mousemove', onMouse)

    let animId
    const animate = () => {
      knot.rotation.x += 0.008
      knot.rotation.y += 0.012
      wire.rotation.x = knot.rotation.x
      wire.rotation.y = knot.rotation.y
      particles.rotation.y += 0.001
      particles.rotation.x += 0.0005

      camera.position.x += (mouseX * 2 - camera.position.x) * 0.05
      camera.position.y += (-mouseY * 2 - camera.position.y) * 0.05
      camera.lookAt(0, 0, 0)

      renderer.render(scene, camera)
      animId = requestAnimationFrame(animate)
    }
    animate()

    const onResize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      container.removeEventListener('mousemove', onMouse)
      renderer.dispose()
      geo.dispose()
      mat.dispose()
      wireGeo.dispose()
      wireMat.dispose()
      pGeo.dispose()
      pMat.dispose()
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={containerRef} className="w-full rounded-xl overflow-hidden border border-indigo-200" style={{ height: 300 }} />
}
