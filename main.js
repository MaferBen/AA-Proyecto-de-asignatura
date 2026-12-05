import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Renderizar el canvas
const canvas = document.querySelector('#canvas');

// Crear la escena
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x3cb371);

// Crear la cámara
const camara = new THREE.PerspectiveCamera(
    60, // FOV es el ángulo de visión vertical de arriba hacia abajo en grados
    window.innerWidth / window.innerHeight, // Visión en amplitud y altitud, ancho y alto de la ventana del navegador
    0.1, // Distancia de la cámara al objeto más cercano
    1000 // Distancia de la cámara al objeto más lejano
);
camara.position.set(0, 5, 15); // Posición en y 5 unidades y en z 15 unidades

// Crear el renderizador. Toma toda esa información matemática y realiza millones de cálculos
// por segundo para determinar cómo debe verse cada píxel de la pantalla
// (calculando perspectiva, iluminación, sombras y profundidad).
const renderizador = new THREE.WebGLRenderer({ canvas, antialias: true }); // Suavizar bordes.
renderizador.setSize(window.innerWidth, window.innerHeight); // Tamaño del renderizador
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Para evitar que se pixelee

renderizador.shadowMap.enabled = true; // Habilitar sombras
renderizador.shadowMap.type = THREE.PCFShadowMap; // Tipo de sombra básica, la más rápida

// Luz ambiental
const luzAmb = new THREE.AmbientLight(0xffffff, 0.4); // Luz blanca con intensidad al 40%

escena.add(luzAmb);

const luzSol = new THREE.DirectionalLight(0xffffff, 0.8); // Luz blanca con intensidad al 80%
luzSol.position.set(5, 10, 2);
luzSol.castShadow = true; // Habilitar sombras para la luz direccional
luzSol.shadow.mapSize.width = 2048; // Resolución a 2048
luzSol.shadow.mapSize.height = 2048; // Resolución a 2048
luzSol.shadow.bias = -0.0005; // bias negativo para evitar errores visuales en las sombras

escena.add(luzSol);

const control = new OrbitControls(camara, renderizador.domElement);
control.enableDamping = true;
control.dampingFactor = 0.05;

const textureLoader = new THREE.TextureLoader();

const geometriaCubo = new THREE.BoxGeometry(1, 1, 1);
const materialCubo = new THREE.MeshStandardMaterial({
    color: 0xffffff, // Color base, que se mezcla con la textura
    map: textureLoader.load('https://threejs.org/examples/textures/crate.gif'), // Textura de madera
    roughness: 0.7, // Qué tan áspera es la superficie (entre 0 y 1)
    metalness: 0.1, // Qué tan metálica es la superficie (entre 0 y 1)
});

const cubo = new THREE.Mesh(geometriaCubo, materialCubo);
escena.add(cubo);
cubo.castShadow = true;

const pedestalArriba = 0.8;
const pedestalFondo = 1.0;
const pedestalAltura = 0.2;
const separacionpedestal = 0.8;
const pedestalSegmentos = 6; // Número de segmentos para el cilindro

const geometriaPedestal = new THREE.CylinderGeometry(
    pedestalArriba,
    pedestalFondo,
    pedestalAltura,
    pedestalSegmentos
);

const materialPedestal = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
const pedestal = new THREE.Mesh(geometriaPedestal, materialPedestal);
pedestal.position.y = 0;
pedestal.castShadow = true;
pedestal.receiveShadow = true;
escena.add(pedestal);

const esferaRadio = 0.3;
const esferaSegmentos = 32;
const geometriaEsfera = new THREE.SphereGeometry(esferaRadio, esferaSegmentos, esferaSegmentos);
const materialEsfera = new THREE.MeshLambertMaterial({ color: 0xff0000 });
const esfera = new THREE.Mesh(geometriaEsfera, materialEsfera);
esfera.position.y = 2.5;
esfera.castShadow = true;
esfera.receiveShadow = true;
escena.add(esfera);

cubo.position.y = 0.2 + separacionpedestal;

window.addEventListener('resize', () => {
    camara.aspect = window.innerWidth / window.innerHeight;
    camara.updateProjectionMatrix();
    renderizador.setSize(window.innerWidth, window.innerHeight);
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

function animar() {
    requestAnimationFrame(animar);

    // cubo.rotation.x += 0.01;
    cubo.rotation.y += 0.01;
    esfera.rotation.x += 0.01;

    control.update();
    renderizador.render(escena, camara);
}

animar();
