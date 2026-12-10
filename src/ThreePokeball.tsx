import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ThreePokeball() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
    camera.position.set(0, 0, 8.4)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      mount.classList.add('webgl-fallback')
      return () => mount.classList.remove('webgl-fallback')
    }
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    mount.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xffffff, 0x202938, 2.0))
    const key = new THREE.DirectionalLight(0xffffff, 3.2)
    key.position.set(-3.5, 5, 7)
    scene.add(key)
    const fill = new THREE.PointLight(0xc8d9ff, 42, 18)
    fill.position.set(4, -1, 4)
    scene.add(fill)
    const rim = new THREE.PointLight(0xff3934, 28, 16)
    rim.position.set(-4, 1, -2)
    scene.add(rim)

    const ball = new THREE.Group()
    scene.add(ball)
    const radius = 1.62
    const white = new THREE.MeshPhysicalMaterial({ color: 0xf3f5f8, metalness: 0.18, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 })
    const black = new THREE.MeshPhysicalMaterial({ color: 0x10141c, metalness: 0.42, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.1 })
    const red = new THREE.MeshPhysicalMaterial({ color: 0xe52d32, metalness: 0.38, roughness: 0.2, clearcoat: 1 })
    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xcbd2dc, metalness: 0.82, roughness: 0.16, clearcoat: 1 })
    const dark = new THREE.MeshPhysicalMaterial({ color: 0x080b11, metalness: 0.45, roughness: 0.2, clearcoat: 1 })

    const upper = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64, 0, Math.PI * 2, 0, Math.PI / 2), white)
    const lower = new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), black)
    ball.add(upper, lower)

    const belt = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.995, 0.105, 24, 144), red)
    belt.rotation.x = Math.PI / 2
    ball.add(belt)
    const beltEdge = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.995, 0.026, 12, 144), chrome)
    beltEdge.rotation.x = Math.PI / 2
    beltEdge.position.y = 0.105
    ball.add(beltEdge)

    const buttonGroup = new THREE.Group()
    buttonGroup.position.set(0, 0, radius * 0.985)
    ball.add(buttonGroup)
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.075, 24, 96), dark)
    buttonGroup.add(outerRing)
    const chromeRing = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.035, 16, 96), chrome)
    buttonGroup.add(chromeRing)
    const buttonBase = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.11, 64), chrome)
    buttonBase.rotation.x = Math.PI / 2
    buttonBase.position.z = 0.015
    buttonGroup.add(buttonBase)
    const buttonFace = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.075, 64), white)
    buttonFace.rotation.x = Math.PI / 2
    buttonFace.position.z = 0.075
    buttonGroup.add(buttonFace)
    const buttonCore = new THREE.Mesh(new THREE.SphereGeometry(0.105, 40, 28), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.12, roughness: 0.12, emissive: 0x242b35, emissiveIntensity: 0.18 }))
    buttonCore.position.z = 0.13
    buttonGroup.add(buttonCore)

    const resize = () => {
      const width = Math.max(1, mount.clientWidth)
      const height = Math.max(1, mount.clientHeight)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    let scrollProgress = 0
    const updateScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / max))
    }
    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll)

    const clock = new THREE.Clock()
    let frame = 0
    const animate = () => {
      frame = window.requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      ball.rotation.y = scrollProgress * Math.PI * 4 + Math.sin(elapsed * 0.22) * 0.035
      ball.rotation.x = 0.08 + Math.sin(scrollProgress * Math.PI * 2) * 0.12
      ball.rotation.z = Math.sin(scrollProgress * Math.PI * 2) * 0.045
      ball.position.y = Math.sin(elapsed * 1.35) * 0.075
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach(material => material.dispose())
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={mountRef} className="three-pokeball" role="img" aria-label="Poké Ball tridimensional renderizada en 3D" />
}
