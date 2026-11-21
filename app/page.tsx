'use client';

import { useEffect, useRef } from 'react';
import { Orbitron, Share_Tech_Mono } from 'next/font/google';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const orbitron = Orbitron({ subsets: ['latin'], weight: '900' });
const shareTechMono = Share_Tech_Mono({ subsets: ['latin'], weight: '400' });

const FONT_SIZE = 26;
const MIN_DROP_SPEED = 15;
const MAX_DROP_SPEED = 50;
const SIDE_BAND = 0.2;
const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789';
const WORLD_HEIGHT = 2.5;
const CAPYBARA_FRACTION = 0.8;

type RainColumn = { x: number; y: number; speed: number; acc: number };

export default function Page() {
  const matrixRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const canvas = matrixRef.current!;
    const stage = stageRef.current!;
    const ctx = canvas.getContext('2d')!;

    /* --- MATRIX RAIN --- */
    let rainColumns: RainColumn[] = [];

    function buildRain() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const rows = Math.ceil(height / FONT_SIZE);
      const bandWidth = Math.floor(width * SIDE_BAND);
      canvas.width = width;
      canvas.height = height;
      rainColumns = [];
      const addColumn = (x: number) => {
        rainColumns.push({
          x,
          y: Math.random() * rows * 2 - rows,
          speed: MIN_DROP_SPEED + Math.random() * (MAX_DROP_SPEED - MIN_DROP_SPEED),
          acc: Math.random(),
        });
      };
      for (let x = 0; x < bandWidth; x += FONT_SIZE) addColumn(x);
      for (let x = width - bandWidth; x < width; x += FONT_SIZE) addColumn(x);
    }

    function drawRain(dt: number) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${FONT_SIZE}px ${shareTechMono.style.fontFamily}`;
      ctx.textBaseline = 'top';
      const rows = canvas.height / FONT_SIZE;
      for (const column of rainColumns) {
        column.acc += dt * column.speed;
        while (column.acc >= 1) {
          column.acc -= 1;
          column.y += 1;
          if (column.y * FONT_SIZE > canvas.height + FONT_SIZE) {
            column.y = -Math.random() * rows * 0.5;
            column.speed = MIN_DROP_SPEED + Math.random() * (MAX_DROP_SPEED - MIN_DROP_SPEED);
          }
          ctx.fillStyle = Math.random() < 0.08 ? '#b6ffb6' : '#00ff00';
          ctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], column.x, column.y * FONT_SIZE);
        }
      }
    }

    buildRain();

    /* --- CENA 3D --- */
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, stage.clientWidth / stage.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    renderer.setClearColor(0x000000, 0);
    stage.appendChild(renderer.domElement);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(
      new UnrealBloomPass(new THREE.Vector2(stage.clientWidth, stage.clientHeight), 1.5, 0.4, 0.1),
    );

    let capybara: THREE.Group | null = null;
    let frame = 0;
    let disposed = false;

    new GLTFLoader().load('/capybara_low_poly.glb', (gltf) => {
      if (disposed) return;

      const model = gltf.scene;
      model.updateMatrixWorld(true);

      const linesGroup = new THREE.Group();

      // Aplicar a matriz na GEOMETRIA (applyMatrix4), não como matriz local
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const edges = new THREE.LineSegments(
            new THREE.EdgesGeometry(child.geometry, 15),
            new THREE.LineBasicMaterial({ color: 0x00ff00 }),
          );
          edges.geometry.applyMatrix4(child.matrixWorld); // assa a transformação nos vértices
          linesGroup.add(edges);
        }
      });

      // Centralizar
      const box = new THREE.Box3().setFromObject(linesGroup, true);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      linesGroup.position.copy(center).multiplyScalar(-1);

      // Escala: fixa o modelo em um tamanho de mundo previsível (2.5 unidades de altura)
      linesGroup.scale.setScalar((WORLD_HEIGHT * 0.8) / size.y);

      capybara = new THREE.Group();
      capybara.add(linesGroup);
      capybara.rotation.y = Math.PI / 2;

      // Grid como filho do grupo (flutua junto com a capivara)
      const grid = new THREE.GridHelper(20, 200, 0x00ff00, 0x004400);
      grid.material.opacity = 0.15;
      grid.material.transparent = true;
      grid.position.y = -WORLD_HEIGHT / 2 - 0.5;
      capybara.add(grid);

      scene.add(capybara);

      // Enquadrar a câmera com base no tamanho de mundo (sem distorção)
      const visibleHeight = WORLD_HEIGHT / CAPYBARA_FRACTION; // capivara ocupa 80% da altura do stage
      const z = visibleHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
      camera.position.set(0, 0, z);
      camera.aspect = renderer.domElement.width / renderer.domElement.height;
      camera.updateProjectionMatrix();
      camera.lookAt(0, 0, 0);

      composer.render(); // primeiro frame já correto
      animate();
    });

    /* --- LOOP --- */
    const timer = new THREE.Timer();

    function animate() {
      frame = requestAnimationFrame(animate);
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const time = timer.getElapsed();

      if (capybara) {
        capybara.rotation.y += 0.5 * dt;
        // desce a capivara ~90 pixels abaixo do centro do stage
        const dropWorld = (90 * (WORLD_HEIGHT / CAPYBARA_FRACTION)) / stage.clientHeight;
        const extraDrop = (45 * (WORLD_HEIGHT / CAPYBARA_FRACTION)) / stage.clientHeight;
        capybara.position.y = Math.sin(time * 1.5) * 0.02 - dropWorld - extraDrop;
      }

      drawRain(dt);
      composer.render(); // única renderização, com bloom ao vivo
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  /* --- ÁUDIO --- */
  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  return (
    <>
      <canvas id="matrix" ref={matrixRef} />
      <main>
        <h1 id="title" className={orbitron.className} onClick={toggleMusic}>
          Capyroca
        </h1>
        <div id="stage" ref={stageRef} />
      </main>
      <div id="crt" />
      <audio ref={audioRef} src="/hacker_music.mp3" loop preload="auto" />
    </>
  );
}
