/**
 * games/3d-checkers/catalog-display.js
 * Custom 3D catalog backdrop for 3D Checkers:
 * Stacked translucent floating checkerboards with red & gold checker discs
 * leaping diagonally between 3D levels.
 */

export function createCatalogDisplay({ THREE, group, accentColor }) {
  const levels = 3;
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0, 2.6, -6.4);
  boardGroup.rotation.x = 0.26;
  group.add(boardGroup);

  const cellGeo = new THREE.BoxGeometry(0.95, 0.06, 0.95);
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e273e,
    transparent: true,
    opacity: 0.58,
    roughness: 0.4,
  });
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0x8aa2c8,
    transparent: true,
    opacity: 0.24,
    roughness: 0.4,
  });

  for (let lv = 0; lv < levels; lv++) {
    const y = (lv - 1) * 1.7;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const isDark = (r + c) % 2 === 1;
        const tile = new THREE.Mesh(cellGeo, isDark ? darkMat : lightMat);
        tile.position.set((c - 1.5) * 1.05, y, (r - 1.5) * 1.05);
        boardGroup.add(tile);
      }
    }
  }

  // Checker discs hopping in 3D diagonal arcs
  const discGeo = new THREE.CylinderGeometry(0.36, 0.38, 0.18, 20);
  const redMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.55,
    roughness: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffd166,
    emissiveIntensity: 0.4,
    roughness: 0.28,
  });

  const jumpers = [];
  const pairs = [
    { from: [-1.57, -1.55, -1.57], to: [0.52, 0.15, 0.52], mat: redMat, phase: 0 },
    { from: [1.57, 1.85, -0.52], to: [-0.52, 0.15, 1.57], mat: goldMat, phase: 1.5 },
    { from: [-0.52, 0.15, -1.57], to: [1.57, 1.85, 0.52], mat: redMat, phase: 3.1 },
    { from: [0.52, -1.55, 1.57], to: [-1.57, 0.15, -0.52], mat: goldMat, phase: 4.6 },
  ];
  for (const p of pairs) {
    const disc = new THREE.Mesh(discGeo, p.mat);
    disc.userData = {
      from: new THREE.Vector3(...p.from),
      to: new THREE.Vector3(...p.to),
      phase: p.phase,
    };
    boardGroup.add(disc);
    jumpers.push(disc);
  }

  return {
    update(dt, t) {
      boardGroup.rotation.y = Math.sin(t * 0.28) * 0.55;
      for (const j of jumpers) {
        const raw = (t * 0.42 + j.userData.phase) % 2;
        const ping = raw <= 1 ? raw : 2 - raw;
        const ease = ping * ping * (3 - 2 * ping);
        j.position.lerpVectors(j.userData.from, j.userData.to, ease);
        j.position.y += Math.sin(ease * Math.PI) * 1.15;
      }
    },
  };
}
