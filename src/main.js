import './style.css';

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import tesseractTextureImg from './tesseract.jpeg';

/* =========================================================
   SCENE / CAMERA / RENDERER
========================================================= */
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.setZ(30);

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#bg'),
  antialias: true,
});
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);

/* =========================================================
   ROTATING CUBE
========================================================= */
const textureLoader = new THREE.TextureLoader();
const tesseractTexture = textureLoader.load(tesseractTextureImg);

const cubeGeometry = new THREE.BoxGeometry(10, 10, 10);
const cubeMaterial = new THREE.MeshStandardMaterial({ map: tesseractTexture });
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
scene.add(cube);

/* =========================================================
   LIGHTS
========================================================= */
const pointLight = new THREE.PointLight(0xffffff, 1.2);
pointLight.position.set(6, 6, 6);
scene.add(pointLight, new THREE.AmbientLight(0xffffff, 1));

/* =========================================================
   CONTROLS
========================================================= */
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 10;
controls.maxDistance = 100;

/* =========================================================
   STARFIELD BACKGROUND (Point Cloud)
========================================================= */
const starGeometry = new THREE.BufferGeometry();
const starCount = 2000;
const starPositions = new Float32Array(starCount * 3);

for (let i = 0; i < starCount * 3; i++) {
  starPositions[i] = (Math.random() - 0.5) * 800;
}

starGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.8,
  sizeAttenuation: true
});

const starField = new THREE.Points(starGeometry, starMaterial);
scene.add(starField);

/* =========================================================
   PANELS SCROLL TRANSFORM
========================================================= */
const panels = document.querySelectorAll('.panel');
const vh = () => window.innerHeight;

function updatePanels() {
  const centerY = vh() / 2;

  panels.forEach((panel, i) => {
    const rect = panel.getBoundingClientRect();
    const panelCenter = rect.top + rect.height / 2;

    const distance = (panelCenter - centerY) / vh();
    const progress = Math.max(-1, Math.min(1, 1 - Math.abs(distance) * 2));

    const z = -800 * (1 - Math.max(0, progress));
    const rotY = (1 - progress) * (i % 2 ? -30 : 30);

    panel.style.transform = `translateZ(${z}px) rotateY(${rotY}deg)`;
    panel.style.opacity = `${0.5 + progress * 0.5}`;
  });
}

panels.forEach((p) => {
  p.style.transformOrigin = '50% 50%';
  p.style.transform = 'translateZ(-800px)';
  p.style.opacity = '0';
});

/* =========================================================
   SCROLL INTERACTION (star drift)
========================================================= */
let starDrift = { x: 0, targetX: 0 };

window.addEventListener('scroll', () => {
  const scrollY = document.body.getBoundingClientRect().top;

  // stars react to scroll
  starDrift.targetX = scrollY * 0.0004;

  updatePanels();
});

/* =========================================================
   ANIMATION LOOP
========================================================= */
function animate() {
  requestAnimationFrame(animate);

  // cube rotation
  cube.rotation.x += 0.0012;
  cube.rotation.y += 0.001;
  cube.rotation.z += 0.0008;

  // smooth drifting stars
  starDrift.x += (starDrift.targetX - starDrift.x) * 0.06;
  starField.rotation.y = starDrift.x;
  starField.rotation.x = starDrift.x * 0.5;

  controls.update();
  renderer.render(scene, camera);
}

updatePanels();
animate();

/* =========================================================
   RESIZE
========================================================= */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
