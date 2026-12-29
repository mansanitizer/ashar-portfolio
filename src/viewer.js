// Loaded only after an explicit press. Resting, backgrounded and off-screen scenes do no rendering.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export async function makeViewer(el, reduce, onLoss) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(
    Math.min(Math.max(1.2, window.devicePixelRatio || 1), 1.7),
  );
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  el.append(renderer.domElement);
  let scene = new THREE.Scene(),
    envTarget,
    model,
    control,
    frame = 0,
    alive = true,
    visible = true,
    last = 0,
    amount = 0,
    destination = 0,
    observer,
    intersect;
  const cam = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.01, 100);
  const dispose = () => {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(frame);
    intersect?.disconnect();
    observer?.disconnect();
    control?.dispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) for (const m of [].concat(o.material)) m.dispose();
    });
    envTarget?.dispose();
    renderer.domElement.removeEventListener("webglcontextlost", lost);
    renderer.dispose();
    renderer.domElement.remove();
    document.removeEventListener("visibilitychange", onVisible);
  };
  function lost(e) {
    e.preventDefault();
    onLoss?.();
  }
  function onVisible() {
    if (!document.hidden) request();
  }
  function request() {
    if (alive && visible && !document.hidden && !frame)
      frame = requestAnimationFrame(draw);
  }
  function aim() {
    const asp = Math.max(0.2, el.clientWidth / Math.max(1, el.clientHeight)),
      span = Math.max(4.7, 5.65 / asp);
    cam.left = (-span * asp) / 2;
    cam.right = (span * asp) / 2;
    cam.top = span / 2;
    cam.bottom = -span / 2;
    cam.updateProjectionMatrix();
    renderer.setSize(el.clientWidth, Math.max(1, el.clientHeight), false);
    request();
  }
  function draw(t) {
    frame = 0;
    if (!alive || !visible || document.hidden || !model) return;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    amount = reduce()
      ? destination
      : THREE.MathUtils.damp(amount, destination, 9, dt);
    if (Math.abs(amount - destination) < 0.001) amount = destination;
    model.getObjectByName("Board").position.y = -0.5 * amount;
    model.getObjectByName("Top").position.y = -1.22 * amount;
    control.target.y = 0.98 - 0.53 * amount;
    control.update();
    renderer.render(scene, cam);
    if (amount !== destination) request();
  }
  try {
    const generator = new THREE.PMREMGenerator(renderer),
      room = new RoomEnvironment();
    envTarget = generator.fromScene(room, 0, 0.1, 100, { size: 64 });
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    room.dispose();
    generator.dispose();
    scene.add(new THREE.HemisphereLight(0xfff7e5, 0x757a70, 1.05));
    const key = new THREE.DirectionalLight(0xfff3dd, 1.92);
    key.position.set(-4, 9, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    Object.assign(key.shadow.camera, {
      left: -4,
      right: 4,
      top: 4,
      bottom: -4,
      near: 0.1,
      far: 25,
    });
    key.shadow.normalBias = 0.018;
    key.shadow.bias = -0.0005;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe4ebff, 1.15);
    rim.position.set(5, 5, -4);
    scene.add(rim);
    const gltf = await new GLTFLoader().loadAsync("/bench/pocket-terminal.glb");
    model = gltf.scene;
    model.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    scene.add(model);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ color: 0x393c32, opacity: 0.23 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.27;
    floor.receiveShadow = true;
    scene.add(floor);
    if (!model.getObjectByName("Board") || !model.getObjectByName("Top"))
      throw Error("Assembly unavailable");
    cam.position.set(5.2, 6.8, 8.4);
    control = new OrbitControls(cam, renderer.domElement);
    control.target.set(0, 0.98, 0);
    control.enableDamping = false;
    control.enableZoom = false;
    control.enablePan = false;
    control.minPolarAngle = 0.15;
    control.maxPolarAngle = Math.PI * 0.73;
    control.update();
    control.addEventListener("change", request);
    renderer.domElement.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", onVisible);
    observer = new ResizeObserver(aim);
    observer.observe(el);
    intersect = new IntersectionObserver((items) => {
      visible = items.some((i) => i.isIntersecting);
      if (visible) request();
    });
    intersect.observe(el);
    aim();
    renderer.render(scene, cam);
    return {
      assemble(v) {
        destination = v ? 1 : 0;
        request();
      },
      rotate(dir) {
        const rel = cam.position.clone().sub(control.target),
          axis = new THREE.Vector3(0, 1, 0);
        rel.applyAxisAngle(axis, (dir * Math.PI) / 7);
        cam.position.copy(control.target).add(rel);
        control.update();
        request();
      },
      dispose,
    };
  } catch (e) {
    dispose();
    throw e;
  }
}
