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

// Loads a rigged realistic character (GLB, Mixamo skeleton) from the site's models folder.
// Resolves to { root, bones, rest, base } or rejects if the file or loader fails.
async function loadHuman(url) {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const { DRACOLoader } = await import('three/examples/jsm/loaders/DRACOLoader.js');
  // The model is Draco-compressed, so the decoder is needed to read the mesh.
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.152.2/examples/jsm/libs/draco/gltf/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  const gltf = await loader.loadAsync(url);
  const root = gltf.scene;
  const bones = {};
  const rest = {};
  root.traverse((o) => {
    o.frustumCulled = false;
    if (o.isBone) {
      const name = o.name.replace(/^mixamorig\d*[_:]?/, '');
      bones[name] = o;
      rest[name] = o.quaternion.clone();
    }
  });
  // The file already has the right size (about 1.8 m tall, centimetres scaled to metres in the
  // file) and stands on the floor at y = 0, so it is used as-is.
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  return { root, bones, rest, base: 0 };
}

const DOWN = new THREE.Vector3(0, -1, 0);
// Movement planes: legs swing forward/back (around X); arms raise sideways and overhead (around Z).
const LEG_AXIS = new THREE.Vector3(1, 0, 0);
const ARM_AXIS = new THREE.Vector3(0, 0, 1);
const euler = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));

// Turns a bone so that its child points along target (world direction).
// When the target is straight opposite to the current direction (e.g. arm going from
// down to overhead), the turn axis is undefined and the limb can flip. In that case the
// turn is taken around `fallback`, the axis of the real movement plane, so it stays smooth.
function aimBone(bone, child, target, fallback) {
  bone.updateWorldMatrix(true, true);
  const p = bone.getWorldPosition(new THREE.Vector3());
  const c = child.getWorldPosition(new THREE.Vector3());
  const cur = c.sub(p).normalize();
  const want = target.clone().normalize();
  let dq;
  if (cur.dot(want) < -0.98) {
    dq = new THREE.Quaternion().setFromAxisAngle(fallback.clone().normalize(), Math.PI);
  } else {
    dq = new THREE.Quaternion().setFromUnitVectors(cur, want);
  }
  const world = bone.getWorldQuaternion(new THREE.Quaternion());
  const next = dq.multiply(world);
  const parentQ = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.copy(parentQ.invert().multiply(next));
  bone.updateWorldMatrix(true, true);
}

// Poses the loaded character with the same angle conventions as buildRig/applyPose.
function applyHuman(h, pose) {
  const B = h.bones;
  const R = h.rest;
  h.root.rotation.set(pose.rootRot || 0, 0, 0);
  h.root.position.y = h.base + (pose.lift || 0);
  h.root.updateMatrixWorld(true);

  // Spine leans forward from its rest pose.
  const lean = B.Spine2 || B.Spine1 || B.Spine;
  if (B.Spine) B.Spine.quaternion.copy(R.Spine).multiply(euler(pose.lean || 0, 0, 0));
  if (B.Spine1 && B.Spine1 !== lean) B.Spine1.quaternion.copy(R.Spine1);
  if (B.Spine2 && B.Spine2 !== lean) B.Spine2.quaternion.copy(R.Spine2);
  h.root.updateMatrixWorld(true);

  const hipsQ = B.Hips.getWorldQuaternion(new THREE.Quaternion());
  const torsoQ = lean.getWorldQuaternion(new THREE.Quaternion());

  for (const key of ['L', 'R']) {
    const side = key === 'L' ? -1 : 1;
    const sideName = key === 'L' ? 'Left' : 'Right';

    // Leg: thigh aimed by hip flex and abduction, shin by the knee bend.
    const hipRot = euler(-pose[`hip${key}`], 0, side * pose[`hipAb${key}`]);
    const thighDir = DOWN.clone().applyQuaternion(hipRot).applyQuaternion(hipsQ);
    aimBone(B[`${sideName}UpLeg`], B[`${sideName}Leg`], thighDir, LEG_AXIS);
    const kneeRot = euler(pose[`knee${key}`], 0, 0);
    const thighFrame = hipsQ.clone().multiply(hipRot);
    const shinDir = DOWN.clone().applyQuaternion(kneeRot).applyQuaternion(thighFrame);
    aimBone(B[`${sideName}Leg`], B[`${sideName}Foot`], shinDir, LEG_AXIS);

    // Arm: upper arm from shoulder flex and abduction, forearm from elbow bend.
    const shRot = euler(-pose[`sh${key}`], 0, side * pose[`ab${key}`]);
    const upperDir = DOWN.clone().applyQuaternion(shRot).applyQuaternion(torsoQ);
    aimBone(B[`${sideName}Arm`], B[`${sideName}ForeArm`], upperDir, ARM_AXIS);
    const elRot = euler(-pose[`el${key}`], 0, 0);
    const foreDir = DOWN.clone().applyQuaternion(elRot).applyQuaternion(shRot).applyQuaternion(torsoQ);
    aimBone(B[`${sideName}ForeArm`], B[`${sideName}Hand`], foreDir, ARM_AXIS);
  }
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

    // Realistic character: used once it loads; the mannequin stays as the fallback.
    let human = null;
    let disposed = false;
    loadHuman('models/woman.glb')
      .then((h) => {
        if (disposed) return;
        human = h;
        scene.add(h.root);
        rig.root.visible = false;
      })
      .catch((err) => {
        console.warn('Character model not loaded, using mannequin', err);
        // Show the reason on screen, since the phone has no console to read.
        if (disposed) return;
        const note = document.createElement('div');
        note.className = 'figure-note';
        note.textContent = `Model: ${String(err?.message || err).slice(0, 120)}`;
        el.appendChild(note);
      });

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
      if (human) {
        applyHuman(human, pose);
      } else {
        applyPose(rig, pose);
        ground(rig, pose.lift);
      }
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      disposed = true;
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
