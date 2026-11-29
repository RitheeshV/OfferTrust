import * as THREE from "three";

export function initThreeScene() {
  const canvas = document.querySelector("#three-canvas");
  const fallback = document.querySelector("#scene-fallback");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (fallback) fallback.hidden = false;
    return null;
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    if (fallback) fallback.hidden = false;
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
  camera.position.set(0, 0, 9);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const ambient = new THREE.AmbientLight(0x7abfff, 1.2);
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0x54d7d0, 2);
  key.position.set(4, 5, 7);
  scene.add(key);

  const group = new THREE.Group();
  group.position.y = .2;
  scene.add(group);

  const documentGroup = new THREE.Group();
  documentGroup.rotation.z = -.08;
  const documentGeometry = new THREE.PlaneGeometry(4.1, 5.2, 1, 1);
  const documentMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xdbefff, transparent: true, opacity: .82, roughness: .28,
    metalness: .08, side: THREE.DoubleSide
  });
  const documentMesh = new THREE.Mesh(documentGeometry, documentMaterial);
  documentGroup.add(documentMesh);

  const lineMaterial = new THREE.LineBasicMaterial({ color: 0x54aee9, transparent: true, opacity: .35 });
  [-1.5, -.9, -.3, .3, .9, 1.5].forEach(y => {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.45, y, .01),
      new THREE.Vector3(1.45 - (Math.abs(y) * .12), y, .01)
    ]);
    documentGroup.add(new THREE.Line(geometry, lineMaterial));
  });
  group.add(documentGroup);

  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(0, 1);
  shieldShape.lineTo(.8, .65);
  shieldShape.lineTo(.68, -.55);
  shieldShape.quadraticCurveTo(0, -1.15, -.68, -.55);
  shieldShape.lineTo(-.8, .65);
  shieldShape.closePath();
  const shield = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shieldShape, { depth: .12, bevelEnabled: true, bevelSize: .08, bevelThickness: .04, bevelSegments: 2 }),
    new THREE.MeshPhysicalMaterial({ color: 0x45c8c1, emissive: 0x12645f, emissiveIntensity: .45, transparent: true, opacity: .58, metalness: .25, roughness: .18 })
  );
  shield.scale.set(.55, .55, .55);
  shield.position.set(2.15, -1.7, .7);
  shield.rotation.y = -.25;
  group.add(shield);

  const scanGeometry = new THREE.PlaneGeometry(4.2, .035);
  const scanMaterial = new THREE.MeshBasicMaterial({ color: 0x62d8ff, transparent: true, opacity: .9 });
  const scan = new THREE.Mesh(scanGeometry, scanMaterial);
  scan.position.z = .16;
  documentGroup.add(scan);

  const particleCount = window.innerWidth < 700 ? 90 : 180;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    positions[i * 3] = (Math.random() - .5) * 8;
    positions[i * 3 + 1] = (Math.random() - .5) * 7;
    positions[i * 3 + 2] = (Math.random() - .5) * 4;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0x65cfff, size: .018, transparent: true, opacity: .65 }));
  scene.add(particles);

  const grid = new THREE.GridHelper(12, 24, 0x1d5d7d, 0x173349);
  grid.position.y = -3.1;
  grid.rotation.x = -.1;
  grid.material.transparent = true;
  grid.material.opacity = .28;
  scene.add(grid);

  let pointerX = 0;
  let pointerY = 0;
  const onPointerMove = event => {
    const rect = canvas.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - .5) * .18;
    pointerY = ((event.clientY - rect.top) / rect.height - .5) * .12;
  };
  canvas.addEventListener("pointermove", onPointerMove);

  let raf = 0;
  let inView = false;
  let pageVisible = !document.hidden;
  const clock = new THREE.Clock();
  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  function start() {
    if (!raf && inView && pageVisible) raf = requestAnimationFrame(animate);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  const visibilityObserver = new IntersectionObserver(entries => {
    inView = entries.some(entry => entry.isIntersecting);
    if (inView) start();
    else stop();
  });
  visibilityObserver.observe(canvas);
  const onVisibilityChange = () => {
    pageVisible = !document.hidden;
    if (pageVisible) start();
    else stop();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  function animate() {
    raf = 0;
    const elapsed = clock.getElapsedTime();
    documentGroup.rotation.y = Math.sin(elapsed * .32) * .08 - .08;
    documentGroup.position.y = Math.sin(elapsed * .7) * .12;
    shield.rotation.y += .004;
    shield.position.y = -1.7 + Math.sin(elapsed * .9) * .08;
    scan.position.y = ((elapsed * .55) % 5.2) - 2.6;
    particles.rotation.y = elapsed * .018;
    camera.position.x += (pointerX - camera.position.x) * .025;
    camera.position.y += (-pointerY - camera.position.y) * .025;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (inView && pageVisible) raf = requestAnimationFrame(animate);
  }

  return {
    destroy() {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointermove", onPointerMove);
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
          else object.material.dispose();
        }
      });
      renderer.dispose();
    }
  };
}
