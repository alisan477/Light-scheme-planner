// Organic procedural human model.
// Built from a lathed torso, capsules and spheres — no box geometry — so the
// silhouette is smooth and natural instead of cubic.
// The face keeps the structures that matter for Rembrandt lighting:
// brow ridge, projecting nose, cheekbones, rounded jaw and chin.
// Character faces +Z, Y-up, ~1.78 m tall.

export function createHuman(THREE) {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc8a08a, roughness: 0.55 });
  const clothMat = new THREE.MeshStandardMaterial({ color: 0x2a2a35, roughness: 0.95 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.3 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.2 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0x9a5a4a, roughness: 0.6 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.7 });

  function bone(name, parent, x, y, z) {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(x, y, z);
    parent.add(b);
    return b;
  }

  function part(geometry, material, parent, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  // ── Skeleton ──────────────────────────────────────────────────────────────
  const hips = bone('hips', root, 0, 0.95, 0);
  const spine = bone('spine', hips, 0, 0.12, 0);
  const chest = bone('chest', spine, 0, 0.18, 0);
  const neck = bone('neck', chest, 0, 0.20, 0);
  const head = bone('head', neck, 0, 0.08, 0);

  const shoulderL = bone('upperarm_L', chest, 0.17, 0.16, 0);
  const elbowL = bone('forearm_L', shoulderL, 0, -0.28, 0);
  const wristL = bone('hand_L', elbowL, 0, -0.25, 0);

  const shoulderR = bone('upperarm_R', chest, -0.17, 0.16, 0);
  const elbowR = bone('forearm_R', shoulderR, 0, -0.28, 0);
  const wristR = bone('hand_R', elbowR, 0, -0.25, 0);

  const hipL = bone('thigh_L', hips, 0.10, -0.05, 0);
  const kneeL = bone('shin_L', hipL, 0, -0.42, 0);
  const ankleL = bone('foot_L', kneeL, 0, -0.42, 0);

  const hipR = bone('thigh_R', hips, -0.10, -0.05, 0);
  const kneeR = bone('shin_R', hipR, 0, -0.42, 0);
  const ankleR = bone('foot_R', kneeR, 0, -0.42, 0);

  // Rest pose: arms slightly down and out (A-pose)
  shoulderL.rotation.z = -0.10;
  shoulderR.rotation.z = 0.10;
  hipL.rotation.z = 0.02;
  hipR.rotation.z = -0.02;

  // ── Torso — one continuous lathed volume (hips → neck base) ───────────────
  // Profile in spine-local coordinates; flattened front-to-back afterwards.
  const profile = [
    [0.02, -0.19], [0.11, -0.185], [0.15, -0.15], [0.15, -0.08],
    [0.135, 0.0], [0.14, 0.08], [0.165, 0.18], [0.17, 0.24],
    [0.15, 0.31], [0.12, 0.36], [0.08, 0.39], [0.03, 0.40],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const torso = part(new THREE.LatheGeometry(profile, 32), clothMat, spine);
  torso.scale.z = 0.62;

  // Deltoids blend the torso into the arms
  for (const side of [-1, 1]) {
    part(new THREE.SphereGeometry(0.06, 20, 14), clothMat, chest, side * 0.155, 0.13, 0);
  }

  part(new THREE.CapsuleGeometry(0.055, 0.08, 6, 20), skinMat, neck, 0, 0.04, 0);

  // ── Head ──────────────────────────────────────────────────────────────────
  const skull = part(new THREE.SphereGeometry(0.105, 32, 24), skinMat, head, 0, 0.10, 0);
  skull.scale.set(0.92, 1.05, 1.0);

  const jaw = part(new THREE.SphereGeometry(0.078, 24, 18), skinMat, head, 0, 0.02, 0.022);
  jaw.scale.set(0.88, 0.8, 0.95);

  const brow = part(new THREE.CapsuleGeometry(0.014, 0.10, 6, 16), skinMat, head, 0, 0.112, 0.076);
  brow.rotation.z = Math.PI / 2;
  brow.rotation.x = -0.15;
  brow.scale.z = 0.7;

  const noseBridge = part(new THREE.CapsuleGeometry(0.012, 0.05, 6, 16), skinMat, head, 0, 0.078, 0.090);
  noseBridge.rotation.x = 0.25;
  part(new THREE.SphereGeometry(0.014, 16, 12), skinMat, head, 0, 0.048, 0.102);

  for (const side of [-1, 1]) {
    const cheek = part(new THREE.SphereGeometry(0.030, 16, 12), skinMat, head, side * 0.058, 0.052, 0.050);
    cheek.scale.set(1, 0.6, 0.7);
  }

  for (const side of [-1, 1]) {
    const socket = part(new THREE.SphereGeometry(0.018, 16, 12), eyeWhiteMat, head, side * 0.036, 0.088, 0.076);
    socket.scale.z = 0.4;
    part(new THREE.SphereGeometry(0.008, 12, 10), irisMat, head, side * 0.036, 0.088, 0.084);
  }

  const lips = part(new THREE.CapsuleGeometry(0.008, 0.032, 6, 16), lipMat, head, 0, 0.005, 0.092);
  lips.rotation.z = Math.PI / 2;
  lips.scale.z = 0.6;

  for (const side of [-1, 1]) {
    const ear = part(new THREE.SphereGeometry(0.025, 16, 12), skinMat, head, side * 0.10, 0.08, 0);
    ear.scale.set(0.4, 1, 0.7);
  }

  const hair = part(
    new THREE.SphereGeometry(0.108, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat, head, 0, 0.11, -0.005
  );
  hair.scale.set(0.95, 1.0, 1.02);

  // ── Arms ──────────────────────────────────────────────────────────────────
  function buildArm(shoulder, elbow, wrist, side) {
    part(new THREE.CapsuleGeometry(0.048, 0.20, 8, 20), clothMat, shoulder, 0, -0.14, 0);
    part(new THREE.SphereGeometry(0.04, 16, 12), clothMat, elbow, 0, 0, 0);
    part(new THREE.CapsuleGeometry(0.036, 0.19, 8, 20), skinMat, elbow, 0, -0.12, 0);
    const hand = part(new THREE.CapsuleGeometry(0.030, 0.065, 6, 16), skinMat, wrist, 0, -0.055, 0);
    hand.scale.set(0.85, 1, 0.55);
    const thumb = part(new THREE.CapsuleGeometry(0.011, 0.025, 6, 12), skinMat, wrist, side * 0.022, -0.035, 0.012);
    thumb.rotation.z = side * 0.6;
  }
  buildArm(shoulderL, elbowL, wristL, 1);
  buildArm(shoulderR, elbowR, wristR, -1);

  // ── Legs ──────────────────────────────────────────────────────────────────
  function buildLeg(hip, knee, ankle) {
    part(new THREE.CapsuleGeometry(0.062, 0.34, 8, 20), clothMat, hip, 0, -0.20, 0);
    part(new THREE.SphereGeometry(0.06, 16, 12), clothMat, knee, 0, 0, 0);
    part(new THREE.CapsuleGeometry(0.048, 0.36, 8, 20), clothMat, knee, 0, -0.20, 0);
    const foot = part(new THREE.SphereGeometry(0.06, 20, 14), shoeMat, ankle, 0, -0.025, 0.05);
    foot.scale.set(0.8, 0.65, 1.45);
  }
  buildLeg(hipL, kneeL, ankleL);
  buildLeg(hipR, kneeR, ankleR);

  root.traverse(o => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; }
  });
  root.updateMatrixWorld(true);

  // ── Rest data for the posing system ───────────────────────────────────────
  const bones = {};
  root.traverse(o => {
    if (o.isBone) {
      bones[o.name] = {
        bone: o,
        rest: o.quaternion.clone(),
        parentWorldQuat: o.parent.getWorldQuaternion(new THREE.Quaternion()),
      };
    }
  });
  const hipHeight = bones.thigh_L.bone.getWorldPosition(new THREE.Vector3()).y;

  return { group: root, bones, hipHeight };
}
