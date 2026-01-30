import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
  WORLD_RADIUS: 280,
  MOVE_SPEED: 0.5,
  TURN_SPEED: 0.035,
  SAUCER_HEIGHT: 6,
  CAMERA_HEIGHT: 90,
  CAMERA_DISTANCE: 55,
  FOG_DENSITY: 0.0035,
};

// ============================================
// LANDMARKS DATA
// ============================================
const LANDMARKS = {
  fundomo: {
    x: 0, z: -85,
    name: 'Fundomo',
    category: 'VC Firm',
    description: 'Deep tech venture capital',
    color: '#8b5cf6',
    height: 28,
    type: 'castle'
  },
  atomicSemi: {
    x: 70, z: -55,
    name: 'Atomic Semi',
    category: 'Fundomo Portfolio',
    description: 'Next-gen semiconductor manufacturing',
    color: '#f97316',
    height: 16,
    type: 'factory'
  },
  etched: {
    x: 95, z: -20,
    name: 'Etched',
    category: 'Fundomo Portfolio',
    description: 'AI inference acceleration',
    color: '#3b82f6',
    height: 20,
    type: 'datacenter'
  },
  mercor: {
    x: 80, z: 18,
    name: 'Mercor',
    category: 'Fundomo Portfolio',
    description: 'AI-powered hiring platform',
    color: '#22c55e',
    height: 14,
    type: 'office'
  },
  tutorIntelligence: {
    x: 52, z: -18,
    name: 'Tutor Intelligence',
    category: 'Fundomo Portfolio',
    description: 'AI tutoring technology',
    color: '#ec4899',
    height: 12,
    type: 'school'
  },
  flappingAirplanes: {
    x: 38, z: -48,
    name: 'Flapping Airplanes',
    category: 'Fundomo Portfolio',
    description: 'Bio-inspired aviation',
    color: '#a16207',
    height: 10,
    type: 'hangar'
  },
  sakanaAI: {
    x: 105, z: 38,
    name: 'Sakana AI',
    category: 'Fundomo Portfolio',
    description: 'Nature-inspired AI research',
    color: '#06b6d4',
    height: 18,
    type: 'pagoda'
  },
  circaAI: {
    x: 58, z: 72,
    name: 'Circa.ai',
    category: 'My Company',
    description: 'Supply chain intelligence',
    color: '#10b981',
    height: 16,
    type: 'circular'
  },
  anduril: {
    x: -38, z: 82,
    name: 'Anduril',
    category: 'Angel Investment',
    description: 'Defense technology',
    color: '#ef4444',
    height: 22,
    type: 'tower'
  },
  erebor: {
    x: -75, z: 58,
    name: 'Erebor',
    category: 'Angel Investment',
    description: 'Digital asset infrastructure',
    color: '#fbbf24',
    height: 24,
    type: 'mountain'
  },
  jazaEnergy: {
    x: -55, z: 95,
    name: 'Jaza Energy',
    category: 'Angel Investment',
    description: 'Clean energy access',
    color: '#84cc16',
    height: 14,
    type: 'solar'
  },
  discord: {
    x: 8, z: 95,
    name: 'Discord',
    category: 'Angel Investment',
    description: 'Community communication platform',
    color: '#7c3aed',
    height: 18,
    type: 'gamercastle'
  },
  colossal: {
    x: 30, z: 82,
    name: 'Colossal',
    category: 'Angel Investment',
    description: 'De-extinction & conservation',
    color: '#6b7280',
    height: 16,
    type: 'biodome'
  },
  biofire: {
    x: -15, z: 58,
    name: 'Biofire',
    category: 'Angel Investment',
    description: 'Smart firearm safety',
    color: '#f97316',
    height: 10,
    type: 'security'
  },
  loyal: {
    x: 22, z: 55,
    name: 'Loyal',
    category: 'Angel Investment',
    description: 'Dog longevity science',
    color: '#fb923c',
    height: 10,
    type: 'clinic'
  },
  cotlerLab: {
    x: -95, z: -12,
    name: 'Cotler Lab',
    category: 'Side Quest',
    description: 'Harvard quantum physics research',
    color: '#a855f7',
    height: 16,
    type: 'lab'
  }
};

// ============================================
// REGIONS
// ============================================
const REGIONS = [
  { name: 'The Citadel', centerX: 0, centerZ: -85, radius: 45 },
  { name: 'The Foundry Plains', centerX: 75, centerZ: -10, radius: 70 },
  { name: 'Innovation Quarter', centerX: 58, centerZ: 72, radius: 35 },
  { name: 'Angel Highlands', centerX: -15, centerZ: 75, radius: 60 },
  { name: 'Academy Grove', centerX: -95, centerZ: -12, radius: 40 },
  { name: 'Open Plains', centerX: 0, centerZ: 0, radius: 500 } // Fallback
];

// ============================================
// HELPER FUNCTIONS
// ============================================
function createFlyingSaucer() {
  const group = new THREE.Group();

  // Main disc body
  const discGeometry = new THREE.CylinderGeometry(4, 5, 1.2, 32);
  const discMaterial = new THREE.MeshStandardMaterial({
    color: 0xc0c0c0,
    metalness: 0.9,
    roughness: 0.1,
  });
  const disc = new THREE.Mesh(discGeometry, discMaterial);
  disc.castShadow = true;
  group.add(disc);

  // Upper dome
  const domeGeometry = new THREE.SphereGeometry(2.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMaterial = new THREE.MeshStandardMaterial({
    color: 0xff00ff,
    metalness: 0.3,
    roughness: 0.1,
    transparent: true,
    opacity: 0.6,
  });
  const dome = new THREE.Mesh(domeGeometry, domeMaterial);
  dome.position.y = 0.6;
  dome.castShadow = true;
  group.add(dome);

  // Bottom disc extension
  const bottomGeometry = new THREE.CylinderGeometry(3, 2, 0.8, 32);
  const bottom = new THREE.Mesh(bottomGeometry, discMaterial);
  bottom.position.y = -0.8;
  bottom.castShadow = true;
  group.add(bottom);

  // Ring of lights
  const lightRing = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const lightGeometry = new THREE.SphereGeometry(0.25, 8, 8);
    const lightMaterial = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xffff00 : 0x00ffff,
    });
    const light = new THREE.Mesh(lightGeometry, lightMaterial);
    light.position.x = Math.cos(angle) * 4.5;
    light.position.z = Math.sin(angle) * 4.5;
    light.position.y = 0;
    light.userData.lightIndex = i;
    lightRing.add(light);
  }
  group.add(lightRing);
  group.userData.lightRing = lightRing;

  // Antenna
  const antennaGeometry = new THREE.CylinderGeometry(0.08, 0.08, 1.5, 8);
  const antennaMaterial = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 });
  const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
  antenna.position.y = 2.8;
  group.add(antenna);

  // Antenna light
  const antennaLightGeometry = new THREE.SphereGeometry(0.15, 8, 8);
  const antennaLightMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
  const antennaLight = new THREE.Mesh(antennaLightGeometry, antennaLightMaterial);
  antennaLight.position.y = 3.6;
  group.add(antennaLight);
  group.userData.antennaLight = antennaLight;

  // Point light underneath
  const bottomLight = new THREE.PointLight(0x00ffff, 2, 30);
  bottomLight.position.y = -1.5;
  group.add(bottomLight);

  // Blob shadow
  const shadowGeometry = new THREE.CircleGeometry(4, 32);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -CONFIG.SAUCER_HEIGHT + 0.1;
  group.add(shadow);
  group.userData.shadow = shadow;

  return group;
}

function createGround() {
  const group = new THREE.Group();

  // Main ground
  const groundGeometry = new THREE.CircleGeometry(CONFIG.WORLD_RADIUS, 64);
  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a2e,
    roughness: 0.9,
    metalness: 0.1,
  });
  const ground = new THREE.Mesh(groundGeometry, groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Grid lines
  const gridHelper = new THREE.GridHelper(CONFIG.WORLD_RADIUS * 2, 40, 0x333355, 0x222244);
  gridHelper.position.y = 0.1;
  group.add(gridHelper);

  return group;
}

function createBoundary() {
  const group = new THREE.Group();

  // Glowing boundary ring
  const ringGeometry = new THREE.TorusGeometry(CONFIG.WORLD_RADIUS, 2, 16, 100);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.6,
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1;
  group.add(ring);

  // Outer glow ring
  const glowGeometry = new THREE.TorusGeometry(CONFIG.WORLD_RADIUS, 5, 16, 100);
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    transparent: true,
    opacity: 0.15,
  });
  const glow = new THREE.Mesh(glowGeometry, glowMaterial);
  glow.rotation.x = Math.PI / 2;
  glow.position.y = 1;
  group.add(glow);

  return group;
}

function createLandmark(data) {
  const group = new THREE.Group();
  const color = new THREE.Color(data.color);

  switch (data.type) {
    case 'castle': {
      // Main tower
      const towerGeo = new THREE.CylinderGeometry(4, 5, data.height, 8);
      const towerMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.6 });
      const tower = new THREE.Mesh(towerGeo, towerMat);
      tower.position.y = data.height / 2;
      tower.castShadow = true;
      group.add(tower);

      // Spires
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const spireGeo = new THREE.ConeGeometry(1.5, 8, 6);
        const spire = new THREE.Mesh(spireGeo, towerMat);
        spire.position.set(Math.cos(angle) * 3, data.height + 4, Math.sin(angle) * 3);
        spire.castShadow = true;
        group.add(spire);
      }

      // Central spire
      const centralSpire = new THREE.ConeGeometry(2, 12, 6);
      const centralMesh = new THREE.Mesh(centralSpire, towerMat);
      centralMesh.position.y = data.height + 6;
      centralMesh.castShadow = true;
      group.add(centralMesh);

      // Glowing windows
      const windowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      for (let i = 0; i < 8; i++) {
        const windowGeo = new THREE.BoxGeometry(0.8, 1.2, 0.2);
        const angle = (i / 8) * Math.PI * 2;
        const windowMesh = new THREE.Mesh(windowGeo, windowMat);
        windowMesh.position.set(
          Math.cos(angle) * 4.2,
          data.height * 0.4 + (i % 3) * 3,
          Math.sin(angle) * 4.2
        );
        windowMesh.lookAt(0, windowMesh.position.y, 0);
        group.add(windowMesh);
      }
      break;
    }

    case 'factory': {
      // Main building
      const buildingGeo = new THREE.BoxGeometry(12, data.height, 8);
      const buildingMat = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.8 });
      const building = new THREE.Mesh(buildingGeo, buildingMat);
      building.position.y = data.height / 2;
      building.castShadow = true;
      group.add(building);

      // Smokestacks
      for (let i = 0; i < 3; i++) {
        const stackGeo = new THREE.CylinderGeometry(0.8, 1, 6, 8);
        const stack = new THREE.Mesh(stackGeo, buildingMat);
        stack.position.set(-4 + i * 4, data.height + 3, 2);
        stack.castShadow = true;
        group.add(stack);
      }

      // Orange accent strips
      const accentMat = new THREE.MeshStandardMaterial({ color: color });
      const accent1 = new THREE.BoxGeometry(12.2, 1, 8.2);
      const accentMesh = new THREE.Mesh(accent1, accentMat);
      accentMesh.position.y = data.height - 2;
      group.add(accentMesh);
      break;
    }

    case 'datacenter': {
      // Main structure
      const dcGeo = new THREE.BoxGeometry(14, data.height, 10);
      const dcMat = new THREE.MeshStandardMaterial({ color: 0x2a2a3a, roughness: 0.4, metalness: 0.3 });
      const dc = new THREE.Mesh(dcGeo, dcMat);
      dc.position.y = data.height / 2;
      dc.castShadow = true;
      group.add(dc);

      // LED strips
      const ledMat = new THREE.MeshBasicMaterial({ color: color });
      for (let i = 0; i < 5; i++) {
        const ledGeo = new THREE.BoxGeometry(14.1, 0.3, 0.3);
        const led = new THREE.Mesh(ledGeo, ledMat);
        led.position.set(0, 2 + i * 3.5, 5.1);
        group.add(led);
      }

      // Roof equipment
      for (let i = 0; i < 4; i++) {
        const unitGeo = new THREE.CylinderGeometry(1.5, 1.5, 2, 16);
        const unit = new THREE.Mesh(unitGeo, dcMat);
        unit.position.set(-4 + (i % 2) * 8, data.height + 1, -2 + Math.floor(i / 2) * 4);
        unit.castShadow = true;
        group.add(unit);
      }
      break;
    }

    case 'office': {
      const officeGeo = new THREE.BoxGeometry(10, data.height, 8);
      const officeMat = new THREE.MeshStandardMaterial({ color: 0x3a3a4a, roughness: 0.3, metalness: 0.2 });
      const office = new THREE.Mesh(officeGeo, officeMat);
      office.position.y = data.height / 2;
      office.castShadow = true;
      group.add(office);

      // Green accent
      const accentMat = new THREE.MeshBasicMaterial({ color: color });
      const accent = new THREE.BoxGeometry(10.1, 0.5, 8.1);
      const accentMesh = new THREE.Mesh(accent, accentMat);
      accentMesh.position.y = data.height;
      group.add(accentMesh);

      // Windows
      const windowMat = new THREE.MeshBasicMaterial({ color: 0xaaddff });
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const winGeo = new THREE.BoxGeometry(1.5, 2, 0.2);
          const win = new THREE.Mesh(winGeo, windowMat);
          win.position.set(-3 + col * 2.2, 3 + row * 4, 4.1);
          group.add(win);
        }
      }
      break;
    }

    case 'school': {
      // Main building
      const schoolGeo = new THREE.BoxGeometry(14, data.height, 10);
      const schoolMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.8 });
      const school = new THREE.Mesh(schoolGeo, schoolMat);
      school.position.y = data.height / 2;
      school.castShadow = true;
      group.add(school);

      // Pink roof
      const roofGeo = new THREE.BoxGeometry(15, 1, 11);
      const roofMat = new THREE.MeshStandardMaterial({ color: color });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = data.height + 0.5;
      roof.castShadow = true;
      group.add(roof);

      // Clock
      const clockGeo = new THREE.CircleGeometry(1.5, 32);
      const clockMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const clock = new THREE.Mesh(clockGeo, clockMat);
      clock.position.set(0, data.height - 2, 5.1);
      group.add(clock);
      break;
    }

    case 'hangar': {
      // Quonset hut style
      const hangarGeo = new THREE.CylinderGeometry(6, 6, 16, 16, 1, false, 0, Math.PI);
      const hangarMat = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.7 });
      const hangar = new THREE.Mesh(hangarGeo, hangarMat);
      hangar.rotation.z = Math.PI / 2;
      hangar.rotation.y = Math.PI / 2;
      hangar.position.y = 0;
      hangar.castShadow = true;
      group.add(hangar);

      // End walls
      const wallGeo = new THREE.CircleGeometry(6, 16, 0, Math.PI);
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x4a3a2a });
      const wall1 = new THREE.Mesh(wallGeo, wallMat);
      wall1.position.z = 8;
      wall1.rotation.x = Math.PI;
      group.add(wall1);
      break;
    }

    case 'pagoda': {
      // Tiered structure
      const pagodaMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.5 });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a });

      for (let tier = 0; tier < 4; tier++) {
        const scale = 1 - tier * 0.2;
        const tierHeight = 3;
        const y = tier * tierHeight;

        // Platform
        const platformGeo = new THREE.CylinderGeometry(4 * scale, 4 * scale, tierHeight, 8);
        const platform = new THREE.Mesh(platformGeo, pagodaMat);
        platform.position.y = y + tierHeight / 2;
        platform.castShadow = true;
        group.add(platform);

        // Roof
        const roofGeo = new THREE.ConeGeometry(5 * scale, 2, 8);
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.y = y + tierHeight + 0.5;
        roof.castShadow = true;
        group.add(roof);
      }

      // Top spire
      const spireGeo = new THREE.ConeGeometry(0.5, 4, 8);
      const spire = new THREE.Mesh(spireGeo, new THREE.MeshStandardMaterial({ color: 0xffd700 }));
      spire.position.y = data.height + 2;
      group.add(spire);
      break;
    }

    case 'circular': {
      // Circular HQ
      const circGeo = new THREE.CylinderGeometry(7, 7, data.height, 32);
      const circMat = new THREE.MeshStandardMaterial({ color: 0x3a4a3a, roughness: 0.3, metalness: 0.4 });
      const circ = new THREE.Mesh(circGeo, circMat);
      circ.position.y = data.height / 2;
      circ.castShadow = true;
      group.add(circ);

      // Green accent ring
      const ringGeo = new THREE.TorusGeometry(7, 0.5, 8, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: color });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = data.height;
      group.add(ring);

      // Holographic globe (represented as wireframe)
      const globeGeo = new THREE.SphereGeometry(3, 16, 16);
      const globeMat = new THREE.MeshBasicMaterial({ color: color, wireframe: true, transparent: true, opacity: 0.6 });
      const globe = new THREE.Mesh(globeGeo, globeMat);
      globe.position.y = data.height + 5;
      group.add(globe);
      group.userData.globe = globe;
      break;
    }

    case 'tower': {
      // Watchtower base
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.8 });
      const baseGeo = new THREE.BoxGeometry(8, 4, 8);
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = 2;
      base.castShadow = true;
      group.add(base);

      // Tower
      const towerGeo = new THREE.CylinderGeometry(2, 3, data.height - 4, 8);
      const tower = new THREE.Mesh(towerGeo, baseMat);
      tower.position.y = 4 + (data.height - 4) / 2;
      tower.castShadow = true;
      group.add(tower);

      // Radar dish
      const dishGeo = new THREE.SphereGeometry(3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const dishMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 });
      const dish = new THREE.Mesh(dishGeo, dishMat);
      dish.rotation.x = Math.PI / 4;
      dish.position.y = data.height + 2;
      group.add(dish);
      group.userData.dish = dish;

      // Red warning lights
      const lightMat = new THREE.MeshBasicMaterial({ color: color });
      const light1 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 8), lightMat);
      light1.position.y = data.height + 4;
      group.add(light1);
      break;
    }

    case 'mountain': {
      // Mountain shape
      const mtGeo = new THREE.ConeGeometry(12, data.height, 6);
      const mtMat = new THREE.MeshStandardMaterial({ color: 0x5a5a6a, roughness: 0.9 });
      const mt = new THREE.Mesh(mtGeo, mtMat);
      mt.position.y = data.height / 2;
      mt.castShadow = true;
      group.add(mt);

      // Golden vault door
      const doorGeo = new THREE.BoxGeometry(4, 6, 1);
      const doorMat = new THREE.MeshStandardMaterial({ color: color, metalness: 0.9, roughness: 0.1 });
      const door = new THREE.Mesh(doorGeo, doorMat);
      door.position.set(0, 3, 8);
      group.add(door);

      // Treasure glow
      const glowLight = new THREE.PointLight(color, 2, 20);
      glowLight.position.set(0, 3, 6);
      group.add(glowLight);
      break;
    }

    case 'solar': {
      // Solar panels
      const panelMat = new THREE.MeshStandardMaterial({ color: 0x1a3a5a, metalness: 0.3 });
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const panelGeo = new THREE.BoxGeometry(3, 0.2, 2);
          const panel = new THREE.Mesh(panelGeo, panelMat);
          panel.position.set(-4.5 + col * 3, 2 + row * 0.5, -3 + row * 3);
          panel.rotation.x = -Math.PI / 6;
          panel.castShadow = true;
          group.add(panel);
        }
      }

      // Wind turbine
      const poleMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      const poleGeo = new THREE.CylinderGeometry(0.3, 0.5, data.height, 8);
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(8, data.height / 2, 0);
      pole.castShadow = true;
      group.add(pole);

      // Turbine blades
      const bladeGeo = new THREE.BoxGeometry(0.5, 6, 0.2);
      const blades = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(bladeGeo, poleMat);
        blade.position.y = 3;
        blade.rotation.z = (i / 3) * Math.PI * 2;
        blades.add(blade);
      }
      blades.position.set(8, data.height, 0.5);
      group.add(blades);
      group.userData.turbine = blades;
      break;
    }

    case 'gamercastle': {
      // Whimsical castle
      const castleMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.5 });
      const castleGeo = new THREE.BoxGeometry(10, data.height, 10);
      const castle = new THREE.Mesh(castleGeo, castleMat);
      castle.position.y = data.height / 2;
      castle.castShadow = true;
      group.add(castle);

      // Towers at corners
      for (let i = 0; i < 4; i++) {
        const x = (i % 2 === 0 ? -1 : 1) * 5;
        const z = (i < 2 ? -1 : 1) * 5;
        const towerGeo = new THREE.CylinderGeometry(2, 2, data.height + 4, 8);
        const tower = new THREE.Mesh(towerGeo, castleMat);
        tower.position.set(x, (data.height + 4) / 2, z);
        tower.castShadow = true;
        group.add(tower);

        // Tower roof
        const roofGeo = new THREE.ConeGeometry(2.5, 4, 8);
        const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x5865f2 }));
        roof.position.set(x, data.height + 6, z);
        group.add(roof);
      }

      // Neon lights
      const neonMat = new THREE.MeshBasicMaterial({ color: 0x5865f2 });
      const neon = new THREE.BoxGeometry(10.2, 0.3, 10.2);
      const neonMesh = new THREE.Mesh(neon, neonMat);
      neonMesh.position.y = data.height / 2;
      group.add(neonMesh);
      break;
    }

    case 'biodome': {
      // Glass dome
      const domeGeo = new THREE.SphereGeometry(8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      const domeMat = new THREE.MeshStandardMaterial({
        color: 0xaaaaaa,
        transparent: true,
        opacity: 0.4,
        metalness: 0.2,
        roughness: 0.1,
      });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.castShadow = true;
      group.add(dome);

      // Base
      const baseGeo = new THREE.CylinderGeometry(8, 8, 2, 32);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x4a4a5a });
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = -1;
      base.castShadow = true;
      group.add(base);

      // Internal "mammoth" shape (simple representation)
      const mammothGeo = new THREE.SphereGeometry(2, 8, 8);
      const mammothMat = new THREE.MeshStandardMaterial({ color: 0x8b7355 });
      const mammoth = new THREE.Mesh(mammothGeo, mammothMat);
      mammoth.position.set(0, 2, 0);
      mammoth.scale.set(1.5, 1, 1);
      group.add(mammoth);
      break;
    }

    case 'security': {
      // Security building
      const buildGeo = new THREE.BoxGeometry(8, data.height, 6);
      const buildMat = new THREE.MeshStandardMaterial({ color: 0x4a4a4a, roughness: 0.7 });
      const build = new THREE.Mesh(buildGeo, buildMat);
      build.position.y = data.height / 2;
      build.castShadow = true;
      group.add(build);

      // Orange accent
      const accentMat = new THREE.MeshStandardMaterial({ color: color });
      const accent = new THREE.BoxGeometry(8.1, 1, 6.1);
      const accentMesh = new THREE.Mesh(accent, accentMat);
      accentMesh.position.y = data.height - 1;
      group.add(accentMesh);

      // Security camera
      const camGeo = new THREE.BoxGeometry(0.5, 0.5, 1);
      const cam = new THREE.Mesh(camGeo, new THREE.MeshStandardMaterial({ color: 0x222222 }));
      cam.position.set(4.2, data.height - 2, 0);
      group.add(cam);
      break;
    }

    case 'clinic': {
      // Main building
      const clinicGeo = new THREE.BoxGeometry(10, data.height, 8);
      const clinicMat = new THREE.MeshStandardMaterial({ color: 0xfff5e6, roughness: 0.8 });
      const clinic = new THREE.Mesh(clinicGeo, clinicMat);
      clinic.position.y = data.height / 2;
      clinic.castShadow = true;
      group.add(clinic);

      // Orange roof
      const roofGeo = new THREE.BoxGeometry(11, 1, 9);
      const roofMat = new THREE.MeshStandardMaterial({ color: color });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = data.height + 0.5;
      group.add(roof);

      // Heart cross symbol
      const crossMat = new THREE.MeshBasicMaterial({ color: 0xff6b6b });
      const crossV = new THREE.BoxGeometry(0.5, 3, 0.2);
      const crossH = new THREE.BoxGeometry(2, 0.5, 0.2);
      const cv = new THREE.Mesh(crossV, crossMat);
      const ch = new THREE.Mesh(crossH, crossMat);
      cv.position.set(0, data.height / 2, 4.1);
      ch.position.set(0, data.height / 2, 4.1);
      group.add(cv, ch);
      break;
    }

    case 'lab': {
      // Harvard-style building
      const labGeo = new THREE.BoxGeometry(14, data.height, 10);
      const labMat = new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.7 });
      const lab = new THREE.Mesh(labGeo, labMat);
      lab.position.y = data.height / 2;
      lab.castShadow = true;
      group.add(lab);

      // White columns
      const colMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      for (let i = 0; i < 4; i++) {
        const colGeo = new THREE.CylinderGeometry(0.5, 0.5, data.height - 2, 8);
        const col = new THREE.Mesh(colGeo, colMat);
        col.position.set(-4.5 + i * 3, (data.height - 2) / 2, 5.2);
        col.castShadow = true;
        group.add(col);
      }

      // Observatory dome
      const obsGeo = new THREE.SphereGeometry(3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const obsMat = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.5 });
      const obs = new THREE.Mesh(obsGeo, obsMat);
      obs.position.y = data.height;
      group.add(obs);
      break;
    }

    default: {
      // Generic building
      const geo = new THREE.BoxGeometry(8, data.height, 8);
      const mat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.6 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = data.height / 2;
      mesh.castShadow = true;
      group.add(mesh);
    }
  }

  // Add blob shadow
  const shadowGeo = new THREE.CircleGeometry(8, 32);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  group.add(shadow);

  // Name label (3D text substitute - floating marker)
  const markerGeo = new THREE.SphereGeometry(1, 8, 8);
  const markerMat = new THREE.MeshBasicMaterial({ color: color });
  const marker = new THREE.Mesh(markerGeo, markerMat);
  marker.position.y = data.height + 8;
  group.add(marker);

  group.position.set(data.x, 0, data.z);
  group.userData.landmarkData = data;

  return group;
}

function createParticles() {
  const particleCount = 200;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * CONFIG.WORLD_RADIUS * 2;
    positions[i * 3 + 1] = Math.random() * 50 + 5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * CONFIG.WORLD_RADIUS * 2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x8b5cf6,
    size: 0.5,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
  });

  return new THREE.Points(geometry, material);
}

function createTrees() {
  const group = new THREE.Group();
  const treePositions = [];

  // Generate random tree positions avoiding landmarks
  for (let i = 0; i < 80; i++) {
    let valid = false;
    let x, z;

    while (!valid) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 30 + Math.random() * (CONFIG.WORLD_RADIUS - 50);
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius;

      valid = true;
      for (const key of Object.keys(LANDMARKS)) {
        const lm = LANDMARKS[key];
        const dist = Math.sqrt((x - lm.x) ** 2 + (z - lm.z) ** 2);
        if (dist < 25) {
          valid = false;
          break;
        }
      }
    }

    treePositions.push({ x, z });
  }

  // Create trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3728 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1a5a1a });

  treePositions.forEach((pos, i) => {
    const tree = new THREE.Group();
    const isPine = Math.random() > 0.5;

    if (isPine) {
      // Pine tree
      const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 3, 8);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.5;
      trunk.castShadow = true;
      tree.add(trunk);

      for (let tier = 0; tier < 3; tier++) {
        const coneGeo = new THREE.ConeGeometry(2.5 - tier * 0.6, 3, 8);
        const cone = new THREE.Mesh(coneGeo, pineMat);
        cone.position.y = 4 + tier * 2;
        cone.castShadow = true;
        tree.add(cone);
      }
    } else {
      // Oak tree
      const trunkGeo = new THREE.CylinderGeometry(0.4, 0.6, 4, 8);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 2;
      trunk.castShadow = true;
      tree.add(trunk);

      const canopyGeo = new THREE.SphereGeometry(3, 8, 8);
      const canopy = new THREE.Mesh(canopyGeo, leafMat);
      canopy.position.y = 6;
      canopy.castShadow = true;
      tree.add(canopy);
    }

    tree.position.set(pos.x, 0, pos.z);
    tree.scale.setScalar(0.8 + Math.random() * 0.4);
    group.add(tree);
  });

  return group;
}

// ============================================
// MAIN APP COMPONENT
// ============================================
export default function App() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const saucerRef = useRef(null);
  const clockRef = useRef(new THREE.Clock());
  const mouseRef = useRef({ x: 0, y: 0 });
  const playerRef = useRef({
    position: new THREE.Vector3(0, CONFIG.SAUCER_HEIGHT, 0),
    rotation: 0,
    velocity: new THREE.Vector3(),
  });
  const landmarksRef = useRef({});
  const animatedObjectsRef = useRef([]);

  const [isPaused, setIsPaused] = useState(false);
  const [currentRegion, setCurrentRegion] = useState('');
  const [showRegionLabel, setShowRegionLabel] = useState(false);
  const [landmarkDistances, setLandmarkDistances] = useState({});
  const lastRegionRef = useRef('');

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current) return;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f0f1a);
    scene.fog = new THREE.FogExp2(0x1a1a2e, CONFIG.FOG_DENSITY);
    sceneRef.current = scene;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, CONFIG.CAMERA_HEIGHT, CONFIG.CAMERA_DISTANCE);
    cameraRef.current = camera;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x4338ca, 0.5);
    scene.add(ambientLight);

    const moonLight = new THREE.DirectionalLight(0x818cf8, 1.0);
    moonLight.position.set(50, 100, -50);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 2048;
    moonLight.shadow.mapSize.height = 2048;
    moonLight.shadow.camera.near = 10;
    moonLight.shadow.camera.far = 300;
    moonLight.shadow.camera.left = -150;
    moonLight.shadow.camera.right = 150;
    moonLight.shadow.camera.top = 150;
    moonLight.shadow.camera.bottom = -150;
    scene.add(moonLight);

    const fillLight = new THREE.DirectionalLight(0x7c3aed, 0.4);
    fillLight.position.set(-50, 50, 50);
    scene.add(fillLight);

    const hemiLight = new THREE.HemisphereLight(0x6366f1, 0x1e1b4b, 0.4);
    scene.add(hemiLight);

    // Ground
    const ground = createGround();
    scene.add(ground);

    // Boundary
    const boundary = createBoundary();
    scene.add(boundary);

    // Flying saucer
    const saucer = createFlyingSaucer();
    saucer.position.copy(playerRef.current.position);
    scene.add(saucer);
    saucerRef.current = saucer;

    // Landmarks
    Object.entries(LANDMARKS).forEach(([key, data]) => {
      const landmark = createLandmark(data);
      scene.add(landmark);
      landmarksRef.current[key] = landmark;

      // Track animated objects
      if (landmark.userData.globe) {
        animatedObjectsRef.current.push({ type: 'globe', object: landmark.userData.globe });
      }
      if (landmark.userData.dish) {
        animatedObjectsRef.current.push({ type: 'dish', object: landmark.userData.dish });
      }
      if (landmark.userData.turbine) {
        animatedObjectsRef.current.push({ type: 'turbine', object: landmark.userData.turbine });
      }
    });

    // Trees
    const trees = createTrees();
    scene.add(trees);

    // Particles
    const particles = createParticles();
    scene.add(particles);
    animatedObjectsRef.current.push({ type: 'particles', object: particles });

    // Event listeners
    const handleMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      }
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  // Animation loop
  useEffect(() => {
    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      const delta = clockRef.current.getDelta();
      const elapsed = clockRef.current.getElapsedTime();

      if (!isPaused && saucerRef.current && cameraRef.current && sceneRef.current) {
        const player = playerRef.current;
        const saucer = saucerRef.current;
        const camera = cameraRef.current;

        // Steering based on mouse position
        const turnAmount = -mouseRef.current.x * CONFIG.TURN_SPEED;
        player.rotation += turnAmount;

        // Forward movement
        const moveX = Math.sin(player.rotation) * CONFIG.MOVE_SPEED;
        const moveZ = Math.cos(player.rotation) * CONFIG.MOVE_SPEED;
        player.position.x += moveX;
        player.position.z += moveZ;

        // Boundary collision
        const distFromCenter = Math.sqrt(
          player.position.x ** 2 + player.position.z ** 2
        );
        if (distFromCenter > CONFIG.WORLD_RADIUS - 10) {
          // Reflect
          const normal = new THREE.Vector2(
            -player.position.x,
            -player.position.z
          ).normalize();
          const velocity = new THREE.Vector2(moveX, moveZ);
          const dot = velocity.dot(normal);
          const reflection = velocity.sub(normal.multiplyScalar(2 * dot));

          player.rotation = Math.atan2(reflection.x, reflection.y);

          // Push back inside
          const pushBack = CONFIG.WORLD_RADIUS - 15;
          player.position.x = (player.position.x / distFromCenter) * pushBack;
          player.position.z = (player.position.z / distFromCenter) * pushBack;
        }

        // Bobbing animation
        const bobHeight = Math.sin(elapsed * 2) * 0.3;
        player.position.y = CONFIG.SAUCER_HEIGHT + bobHeight;

        // Update saucer position and rotation
        saucer.position.copy(player.position);
        saucer.rotation.y = player.rotation;

        // Saucer tilt based on turning
        saucer.rotation.z = -turnAmount * 5;

        // Animate saucer lights
        if (saucer.userData.lightRing) {
          const lightPhase = Math.floor(elapsed * 4) % 2;
          saucer.userData.lightRing.children.forEach((light, i) => {
            const isOn = (i + lightPhase) % 2 === 0;
            light.material.opacity = isOn ? 1 : 0.3;
          });
        }

        // Animate antenna light
        if (saucer.userData.antennaLight) {
          saucer.userData.antennaLight.material.opacity = Math.sin(elapsed * 6) > 0 ? 1 : 0.2;
        }

        // Update shadow position
        if (saucer.userData.shadow) {
          saucer.userData.shadow.position.y = -player.position.y + 0.1;
        }

        // Camera follow
        const cameraTargetX = player.position.x - Math.sin(player.rotation) * CONFIG.CAMERA_DISTANCE;
        const cameraTargetZ = player.position.z - Math.cos(player.rotation) * CONFIG.CAMERA_DISTANCE;

        camera.position.x += (cameraTargetX - camera.position.x) * 0.05;
        camera.position.z += (cameraTargetZ - camera.position.z) * 0.05;
        camera.position.y = CONFIG.CAMERA_HEIGHT;

        const lookAtPoint = new THREE.Vector3(
          player.position.x + Math.sin(player.rotation) * 20,
          player.position.y,
          player.position.z + Math.cos(player.rotation) * 20
        );
        camera.lookAt(lookAtPoint);

        // Region detection
        let detectedRegion = 'Open Plains';
        for (const region of REGIONS) {
          const dist = Math.sqrt(
            (player.position.x - region.centerX) ** 2 +
            (player.position.z - region.centerZ) ** 2
          );
          if (dist < region.radius && region.name !== 'Open Plains') {
            detectedRegion = region.name;
            break;
          }
        }

        if (detectedRegion !== lastRegionRef.current) {
          lastRegionRef.current = detectedRegion;
          setCurrentRegion(detectedRegion);
          setShowRegionLabel(true);
          setTimeout(() => setShowRegionLabel(false), 2500);
        }

        // Animate objects
        animatedObjectsRef.current.forEach((item) => {
          if (item.type === 'globe') {
            item.object.rotation.y += 0.01;
          }
          if (item.type === 'dish') {
            item.object.rotation.y += 0.02;
          }
          if (item.type === 'turbine') {
            item.object.rotation.z += 0.05;
          }
          if (item.type === 'particles') {
            const positions = item.object.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
              positions[i + 1] += 0.02;
              if (positions[i + 1] > 60) positions[i + 1] = 5;
            }
            item.object.geometry.attributes.position.needsUpdate = true;
          }
        });
      }

      // Update landmark distances for pause menu
      if (isPaused) {
        const distances = {};
        const player = playerRef.current;

        Object.entries(LANDMARKS).forEach(([key, data]) => {
          const dx = data.x - player.position.x;
          const dz = data.z - player.position.z;
          const distance = Math.sqrt(dx * dx + dz * dz);
          const angle = Math.atan2(dx, dz) - player.rotation;

          let direction = '';
          const normalizedAngle = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (normalizedAngle < Math.PI / 4 || normalizedAngle > Math.PI * 7 / 4) direction = 'ahead';
          else if (normalizedAngle < Math.PI * 3 / 4) direction = 'right';
          else if (normalizedAngle < Math.PI * 5 / 4) direction = 'behind';
          else direction = 'left';

          distances[key] = { distance: Math.round(distance), direction };
        });

        setLandmarkDistances(distances);
      }

      rendererRef.current?.render(sceneRef.current, cameraRef.current);
    };

    animate();

    return () => cancelAnimationFrame(animationId);
  }, [isPaused]);

  // Group landmarks by category for pause menu
  const groupedLandmarks = Object.entries(LANDMARKS).reduce((acc, [key, data]) => {
    if (!acc[data.category]) acc[data.category] = [];
    acc[data.category].push({ key, ...data });
    return acc;
  }, {});

  const categoryOrder = ['VC Firm', 'Fundomo Portfolio', 'My Company', 'Angel Investment', 'Side Quest'];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {/* Minimap */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          right: 20,
          width: 150,
          height: 150,
          borderRadius: '50%',
          background: 'rgba(26, 26, 46, 0.85)',
          backdropFilter: 'blur(10px)',
          border: '2px solid rgba(99, 102, 241, 0.5)',
          overflow: 'hidden',
          boxShadow: '0 0 20px rgba(99, 102, 241, 0.3)',
        }}
      >
        <svg width="150" height="150" viewBox="-150 -150 300 300">
          {/* World boundary */}
          <circle cx="0" cy="0" r="140" fill="none" stroke="rgba(99, 102, 241, 0.3)" strokeWidth="2" />

          {/* Landmarks */}
          {Object.entries(LANDMARKS).map(([key, data]) => (
            <circle
              key={key}
              cx={(data.x / CONFIG.WORLD_RADIUS) * 140}
              cy={(data.z / CONFIG.WORLD_RADIUS) * 140}
              r="4"
              fill={data.color}
            />
          ))}

          {/* Player */}
          <g
            transform={`translate(${(playerRef.current.position.x / CONFIG.WORLD_RADIUS) * 140}, ${(playerRef.current.position.z / CONFIG.WORLD_RADIUS) * 140}) rotate(${(playerRef.current.rotation * 180) / Math.PI})`}
          >
            <circle r="5" fill="#fbbf24" />
            <polygon points="0,-8 3,-2 -3,-2" fill="#fbbf24" />
          </g>
        </svg>
      </div>

      {/* Controls hint */}
      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          padding: '12px 20px',
          background: 'rgba(26, 26, 46, 0.85)',
          backdropFilter: 'blur(10px)',
          borderRadius: 12,
          border: '1px solid rgba(99, 102, 241, 0.3)',
          color: '#a5a5c0',
          fontSize: 14,
          fontFamily: 'monospace',
        }}
      >
        <div style={{ marginBottom: 6 }}>
          <span style={{ color: '#fbbf24' }}>⟡ MOUSE</span> steer
        </div>
        <div>
          <span style={{ color: '#fbbf24' }}>⟡ SPACE</span> menu
        </div>
      </div>

      {/* Region label */}
      {showRegionLabel && (
        <div
          style={{
            position: 'absolute',
            top: 30,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '10px 30px',
            background: 'linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.3), transparent)',
            borderRadius: 8,
            color: '#c4b5fd',
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: 3,
            textTransform: 'uppercase',
            animation: 'fadeInOut 2.5s ease-in-out',
          }}
        >
          ✦ {currentRegion} ✦
        </div>
      )}

      {/* Pause menu */}
      {isPaused && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(15, 15, 26, 0.92)',
            backdropFilter: 'blur(20px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 40,
            overflowY: 'auto',
          }}
        >
          <h1
            style={{
              color: '#c4b5fd',
              fontSize: 32,
              fontWeight: 700,
              marginBottom: 8,
              letterSpacing: 4,
            }}
          >
            ✦ COREY'S WORLD ✦
          </h1>
          <p
            style={{
              color: '#8b8ba3',
              fontSize: 16,
              marginBottom: 30,
              textAlign: 'center',
            }}
          >
            Fly over the terrain to explore investments & projects
          </p>

          <div
            style={{
              width: '100%',
              maxWidth: 800,
              display: 'grid',
              gap: 30,
            }}
          >
            {categoryOrder.map((category) => (
              groupedLandmarks[category] && (
                <div key={category}>
                  <h2
                    style={{
                      color: '#6366f1',
                      fontSize: 14,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: 2,
                      marginBottom: 12,
                      paddingBottom: 8,
                      borderBottom: '1px solid rgba(99, 102, 241, 0.2)',
                    }}
                  >
                    {category}
                  </h2>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {groupedLandmarks[category].map((landmark) => (
                      <div
                        key={landmark.key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '10px 16px',
                          background: 'rgba(99, 102, 241, 0.08)',
                          borderRadius: 8,
                          border: '1px solid rgba(99, 102, 241, 0.15)',
                        }}
                      >
                        <div
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            background: landmark.color,
                            marginRight: 14,
                            boxShadow: `0 0 10px ${landmark.color}`,
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              color: '#e2e2f0',
                              fontSize: 15,
                              fontWeight: 600,
                            }}
                          >
                            {landmark.name}
                          </div>
                          <div
                            style={{
                              color: '#6b6b85',
                              fontSize: 12,
                              marginTop: 2,
                            }}
                          >
                            {landmark.description}
                          </div>
                        </div>
                        {landmarkDistances[landmark.key] && (
                          <div
                            style={{
                              textAlign: 'right',
                              color: '#8b8ba3',
                              fontSize: 12,
                            }}
                          >
                            <div>{landmarkDistances[landmark.key].distance}m</div>
                            <div style={{ color: '#6366f1', fontSize: 11 }}>
                              {landmarkDistances[landmark.key].direction}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>

          <div
            style={{
              marginTop: 40,
              color: '#6b6b85',
              fontSize: 14,
            }}
          >
            Press <span style={{ color: '#fbbf24' }}>SPACE</span> to continue
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeInOut {
          0% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
          20% { opacity: 1; transform: translateX(-50%) translateY(0); }
          80% { opacity: 1; transform: translateX(-50%) translateY(0); }
          100% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
