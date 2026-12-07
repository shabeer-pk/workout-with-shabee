import * as THREE from 'three';
import { useEffect, useRef, useState } from 'react';
import { poseFor, PERIOD } from '../engine/poses.js';
import Figure2D from './Figure2D.jsx';

const BODY_COLOR = 0xf5b83d;
const JOINT_COLOR = 0x3a332b;

// Builds a simple mannequin: torso, head, two arms, two legs, each limb on a pivot.
// Units are roughly metres for a ~1.9 tall figure. Figure faces +z.
function buildRig() {
  const body = new THREE.MeshStandardMaterial({ color: BODY_COLOR, roughness: 0.45, metalness: 0.05 });
  const joint = new THREE.MeshStandardMaterial({ color: JOINT_COLOR, roughness: 0.6 });
  const capsule = (r, len) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 12), body);
  const ball = (r) => new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), joint);

  const root = new THREE.Group(); // hips
  const torso = new THREE.Group(); // leans forward
  root.add(torso);

  const chest = capsule(0.14, 0.42);
  chest.position.y = 0.3;
  torso.add(chest);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), body);
  head.position.y = 0.82;
  torso.add(head);

  const legs = {};
  const arms = {};
  for (const [key, side] of [['L', -1], ['R', 1]]) {
    // Leg: hip pivot -> thigh (0.42) -> knee pivot -> shin (0.42)
    const hip = new THREE.Group();
    hip.position.set(side * 0.11, 0, 0);
    root.add(hip);
    const thigh = capsule(0.085, 0.25);
    thigh.position.y = -0.21;
    hip.add(thigh);
    hip.add(ball(0.08));
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);
    const shin = capsule(0.075, 0.27);
    shin.position.y = -0.21;
    knee.add(shin);
    knee.add(ball(0.07));
    legs[key] = { side, hip, knee };

    // Arm: shoulder pivot -> upper arm (0.30) -> elbow pivot -> forearm (0.28)
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.19, 0.55, 0);
    torso.add(shoulder);
    const upper = capsule(0.055, 0.19);
    upper.position.y = -0.15;
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.3;
    shoulder.add(elbow);
    const fore = capsule(0.05, 0.17);
    fore.position.y = -0.14;
    elbow.add(fore);
    elbow.add(ball(0.06));
    arms[key] = { side, shoulder, elbow };
  }

  return { root, torso, legs, arms };
}

// Sets every joint from a pose. Signs follow the conventions in engine/poses.js.
function applyPose(rig, pose) {
  rig.root.rotation.set(pose.rootRot, 0, 0);
  rig.torso.rotation.set(pose.lean, 0, 0);
  for (const key of ['L', 'R']) {
    const { side, hip, knee } = rig.legs[key];
    hip.rotation.set(-pose[`hip${key}`], 0, side * pose[`hipAb${key}`]);
    knee.rotation.set(pose[`knee${key}`], 0, 0);

    const { shoulder, elbow } = rig.arms[key];
    shoulder.rotation.set(-pose[`sh${key}`], 0, side * pose[`ab${key}`]);
    elbow.rotation.set(-pose[`el${key}`], 0, 0);
  }
}

// Lowers or raises the whole figure so the lowest hand or foot touches the floor.
function ground(rig, lift) {
  rig.root.position.y = 0;
  rig.root.updateMatrixWorld(true);
  let lowest = Infinity;
  const tips = [
    [rig.legs.L.knee, -0.495],
    [rig.legs.R.knee, -0.495],
    [rig.arms.L.elbow, -0.33],
    [rig.arms.R.elbow, -0.33],
  ];
  for (const [obj, y] of tips) {
    const p = obj.localToWorld(new THREE.Vector3(0, y, 0));
    lowest = Math.min(lowest, p.y);
  }
  rig.root.position.y = -lowest + lift;
}

// Animated 3D figure. Pass one exercise, or a list that it cycles through.
export default function Figure3D({ exercises, cycleSeconds = 0, height = 260, fallback = '' }) {
  const mountRef = useRef(null);
  const propsRef = useRef({ exercises, cycleSeconds });
  propsRef.current = { exercises, cycleSeconds };
  const [failed, setFailed] = useState(null); // holds the reason 3D did not start

  useEffect(() => {
    const el = mountRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      // No WebGL on this device or viewer: show a text fallback instead of breaking the page.
      console.warn('3D not available', err);
      setFailed(String(err?.message || err));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(2.4, 1.5, 3.6); // three-quarter view: shows the side and front
    camera.lookAt(0, 0.85, 0);

    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1a1408, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2, 4, 3);
    scene.add(key);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.1, 48),
      new THREE.MeshBasicMaterial({ color: 0x2b2722, transparent: true, opacity: 0.6 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const rig = buildRig();
    scene.add(rig.root);

    const resize = () => {
      const w = el.clientWidth || 300;
      renderer.setSize(w, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = `${height}px`;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);

    const t0 = performance.now();
    let frame;
    const loop = (now) => {
      const t = (now - t0) / 1000;
      const { exercises: list, cycleSeconds: cycle } = propsRef.current;
      const ids = list && list.length ? list : ['rest'];
      const id = ids.length > 1 && cycle > 0 ? ids[Math.floor(t / cycle) % ids.length] : ids[0];
      const phase = t / (PERIOD[id] ?? 2);
      const pose = poseFor(id, phase);
      applyPose(rig, pose);
      ground(rig, pose.lift);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.dispose();
      renderer.forceContextLoss();
      el.removeChild(renderer.domElement);
    };
  }, [height]);

  // No WebGL here: show the same exercises as a 2D stick figure instead.
  if (failed) {
    return <Figure2D exercises={exercises} cycleSeconds={cycleSeconds} height={height} note={`3D: ${failed}`} />;
  }

  return <div ref={mountRef} className="figure" style={{ height }} />;
}
