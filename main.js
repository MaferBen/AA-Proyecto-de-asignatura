import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const FICHA_INSTITUCIONAL = {
    proyecto: 'Museo Virtual del Patrimonio Arqueológico de la Zona Maya',
    alumno: 'María Fernanda Benítez Constantino',
    matricula: '251K0035',
    asignatura: 'Graficación / Entornos Virtuales',
    semestre: '3er Semestre',
    grupo: 'Grupo B',
    carrera: 'Ingeniería en Sistemas Computacionales',
    docente: 'MTI. Paloma Gongora Sabido',
    ubicacion: 'Zona Maya, Quintana Roo',
    logoCarreraUrl: './public/assets/logo-carrera.jpg',
    logoInstitucionUrl: './public/assets/logo-institucio.png'
};
 
const ESTACIONES = [
    {
        id: 'estacion-1',
        nombre: 'Estación 1: Pirámide Escalonada y Templete',
        posicionCamara: new THREE.Vector3(-10.5, 4.6, 8.2),
        objetivoCamara: new THREE.Vector3(-10.5, 1.7, -2.2),
        focoPos: new THREE.Vector3(-10.5, 7.5, 0.8),
        objetivoFoco: new THREE.Vector3(-10.5, 1.4, -2.2),
        tituloCedula: 'Basamento Piramidal y Templete Superior',
        epoca: 'Clásico Tardío (600 – 900 d.C.)',
        descripcion:
            'Estructura piramidal escalonada con cuerpos superpuestos, escalinata frontal, alfardas inclinadas y santuario superior. Haz clic sobre el templete para alternar su giro.'
    },
    {
        id: 'estacion-2',
        nombre: 'Estación 2: Sala de Glifos y Pieza Ritual',
        posicionCamara: new THREE.Vector3(0, 4.2, 7.8),
        objetivoCamara: new THREE.Vector3(0, 1.7, -2.6),
        focoPos: new THREE.Vector3(0, 6.8, 1.0),
        objetivoFoco: new THREE.Vector3(0, 1.5, -2.7),
        tituloCedula: 'Retablo Ceremonial y Esfera Ritual',
        epoca: 'Posclásico Temprano (900 – 1200 d.C.)',
        descripcion:
            'Espacio dedicado a las piezas ceremoniales. Incluye base de madera, pedestal hexagonal, vitrina de vidrio, retablo de piedra asentado al piso y una esfera con oscilación armónica.'
    },
    {
        id: 'estacion-3',
        nombre: 'Estación 3: Cosmograma y Observación Solar',
        posicionCamara: new THREE.Vector3(10.5, 4.4, 7.5),
        objetivoCamara: new THREE.Vector3(10.5, 1.6, -2.2),
        focoPos: new THREE.Vector3(10.5, 7.2, 0.3),
        objetivoFoco: new THREE.Vector3(10.5, 1.2, -2.2),
        tituloCedula: 'Cosmograma y Anillos Solares',
        epoca: 'Tradición Astronómica Maya',
        descripcion:
            'Plataforma circular con doble anillo metálico en movimiento continuo que simboliza la observación de ciclos solares y calendarios.'
    }
];

// TEXTURAS
function crearTexturaPiedraCaliza(baseHex = '#cbbba0', detalleHex = '#8d7d65', repeticion = 2) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4500; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const r = Math.random() * 2.5 + 0.5;
        ctx.fillStyle = i % 2 === 0 ? detalleHex : '#dfd4be';
        ctx.globalAlpha = Math.random() * 0.25;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#5c503e';
    ctx.lineWidth = 2;
    for (let fila = 0; fila < 4; fila++) {
        const y = fila * 128;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();

        const offset = (fila % 2) * 128;
        for (let col = 0; col < 3; col++) {
            const x = (col * 256 + offset) % 512;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 128);
            ctx.stroke();
        }
    }

    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeticion, repeticion);
    return tex;
}

function dibujarImagenProporcional(ctx, img, x, y, ancho, alto, margen = 16) {
    const maxW = ancho - margen * 2;
    const maxH = alto - margen * 2;
    const escala = Math.min(maxW / img.width, maxH / img.height);
    const drawW = img.width * escala;
    const drawH = img.height * escala;
    const offsetX = x + (ancho - drawW) / 2;
    const offsetY = y + (alto - drawH) / 2;
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function dibujarMamparaRectangular(canvas, datos, imgCarrera = null, imgInstitucion = null) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#0e1d18';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 12;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(38, 38, w - 76, h - 76);

    ctx.fillStyle = '#e5be49';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('PROYECTO DE ASIGNATURA 3D', 64, 102);

    ctx.fillStyle = '#9fd3be';
    ctx.font = '26px sans-serif';
    ctx.fillText(datos.proyecto, 64, 144);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 168);
    ctx.lineTo(w - 64, 168);
    ctx.stroke();

    const maxAnchoTexto = 840;
    const campos = [
        { etiqueta: 'Carrera:', valor: datos.carrera },
        { etiqueta: 'Asignatura:', valor: datos.asignatura },
        { etiqueta: 'Semestre / Grupo:', valor: `${datos.semestre} - ${datos.grupo}` },
        { etiqueta: 'Alumno:', valor: datos.alumno },
        { etiqueta: 'Matrícula:', valor: datos.matricula },
        { etiqueta: 'Docente:', valor: datos.docente },
        { etiqueta: 'Región:', valor: datos.ubicacion }
    ];

    campos.forEach((item, i) => {
        const y = 224 + i * 64;
        ctx.fillStyle = '#e5be49';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(item.etiqueta, 64, y);

        const anchoEtiqueta = ctx.measureText(item.etiqueta + ' ').width;
        ctx.fillStyle = '#f5f2eb';
        ctx.font = '28px sans-serif';
        ctx.fillText(item.valor, 64 + anchoEtiqueta, y, maxAnchoTexto - anchoEtiqueta);
    });

    const boxX = 950;
    const boxW = 380;
    const boxH = 215;
    const box1Y = 195;
    const box2Y = 440;

    function dibujarRecuadroLogo(x, y, ancho, alto, etiqueta, imagen) {
        ctx.fillStyle = '#142921';
        ctx.fillRect(x, y, ancho, alto);
        ctx.strokeStyle = '#79c2a0';
        ctx.lineWidth = 4;
        ctx.strokeRect(x, y, ancho, alto);

        if (imagen) {
            dibujarImagenProporcional(ctx, imagen, x, y, ancho, alto, 18);
        } else {
            ctx.fillStyle = '#8ad6b4';
            ctx.font = 'bold 24px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(etiqueta, x + ancho / 2, y + alto / 2 + 8);
            ctx.textAlign = 'left';
        }
    }

    dibujarRecuadroLogo(boxX, box1Y, boxW, boxH, 'LOGO CARRERA', imgCarrera);
    dibujarRecuadroLogo(boxX, box2Y, boxW, boxH, 'LOGO INSTITUCIÓN', imgInstitucion);
}

function cargarLogoEnCanvas(url, etiqueta, alCargar) {
    if (!url) return;
    const img = new Image();
    img.onload = () => alCargar(img);
    img.onerror = () => {
        console.warn(`No se pudo cargar ${etiqueta} desde: ${url}`);
    };
    img.src = url;
}

function crearTexturaMamparaRectangular(datos) {
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 720;

    let imgCarrera = null;
    let imgInstitucion = null;

    dibujarMamparaRectangular(canvas, datos, imgCarrera, imgInstitucion);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    cargarLogoEnCanvas(datos.logoCarreraUrl, 'LOGO CARRERA', (img) => {
        imgCarrera = img;
        dibujarMamparaRectangular(canvas, datos, imgCarrera, imgInstitucion);
        tex.needsUpdate = true;
    });

    cargarLogoEnCanvas(datos.logoInstitucionUrl, 'LOGO INSTITUCIÓN', (img) => {
        imgInstitucion = img;
        dibujarMamparaRectangular(canvas, datos, imgCarrera, imgInstitucion);
        tex.needsUpdate = true;
    });

    return tex;
}

// ESCENA, CÁMARA Y RENDERIZADOR
const canvas = document.querySelector('#canvas');

const escena = new THREE.Scene();
escena.background = new THREE.Color(0x1b332b);
escena.fog = new THREE.FogExp2(0x1b332b, 0.012);

const camara = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camara.position.set(0, 5.2, 13.5);

const renderizador = new THREE.WebGLRenderer({ canvas, antialias: true });
renderizador.setSize(window.innerWidth, window.innerHeight);
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
renderizador.toneMapping = THREE.ACESFilmicToneMapping;
renderizador.toneMappingExposure = 1.05;

// Iluminación
const luzAmb = new THREE.AmbientLight(0xdff5ec, 0.45);
escena.add(luzAmb);

const luzSol = new THREE.DirectionalLight(0xfff4d6, 1.35);
luzSol.position.set(9, 17, 11);
luzSol.castShadow = true;
luzSol.shadow.mapSize.set(2048, 2048);
luzSol.shadow.camera.near = 1;
luzSol.shadow.camera.far = 65;
luzSol.shadow.camera.left = -24;
luzSol.shadow.camera.right = 24;
luzSol.shadow.camera.top = 24;
luzSol.shadow.camera.bottom = -24;
luzSol.shadow.bias = -0.0005;
escena.add(luzSol);

const lucesFocales = ESTACIONES.map((est) => {
    const spot = new THREE.SpotLight(0xffdfa0, 20, 22, Math.PI / 5, 0.45, 1.4);
    spot.position.copy(est.focoPos);
    spot.target.position.copy(est.objetivoFoco);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    escena.add(spot);
    escena.add(spot.target);
    return spot;
});

// Bases
const texCaliza = crearTexturaPiedraCaliza('#cbbba0', '#8d7d65', 2);
const texPiso = crearTexturaPiedraCaliza('#8c8275', '#5a5248', 12);

const matPiso = new THREE.MeshStandardMaterial({
    map: texPiso,
    roughness: 0.85,
    metalness: 0.05
});

const matPiedra = new THREE.MeshStandardMaterial({
    map: texCaliza,
    roughness: 0.78,
    metalness: 0.08
});

const matMadera = new THREE.MeshStandardMaterial({
    color: 0x6e3f1d,
    roughness: 0.55,
    metalness: 0.1
});

const matBronce = new THREE.MeshStandardMaterial({
    color: 0xc59b27,
    roughness: 0.28,
    metalness: 0.85
});

const matVidrio = new THREE.MeshPhysicalMaterial({
    color: 0xbfefff,
    transparent: true,
    opacity: 0.25,
    roughness: 0.08,
    metalness: 0.0
});

const matLlama = new THREE.MeshStandardMaterial({
    color: 0xff9f1c,
    emissive: 0xff6b00,
    emissiveIntensity: 0.9,
    roughness: 0.3
});

// Piso y muros
const suelo = new THREE.Mesh(new THREE.PlaneGeometry(46, 32), matPiso);
suelo.rotation.x = -Math.PI / 2;
suelo.receiveShadow = true;
escena.add(suelo);

// Muro trasero
const muroFondo = new THREE.Mesh(new THREE.BoxGeometry(46, 4.6, 0.5), matPiedra);
muroFondo.position.set(0, 2.3, -15.75);
muroFondo.castShadow = true;
muroFondo.receiveShadow = true;
escena.add(muroFondo);

// Dos paredes laterales
const muroIzquierdo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.6, 32), matPiedra);
muroIzquierdo.position.set(-22.75, 2.3, 0);
muroIzquierdo.castShadow = true;
muroIzquierdo.receiveShadow = true;
escena.add(muroIzquierdo);

const muroDerecho = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.6, 32), matPiedra);
muroDerecho.position.set(22.75, 2.3, 0);
muroDerecho.castShadow = true;
muroDerecho.receiveShadow = true;
escena.add(muroDerecho);

// Columnas y cuadros
const posicionesColumnas = [-16.5, -5.5, 5.5, 16.5];
posicionesColumnas.forEach((cx) => {
    const basa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.1), matPiedra);
    basa.position.set(cx, 0.175, -14.6);
    basa.castShadow = true;
    basa.receiveShadow = true;

    const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 3.8, 16), matPiedra);
    fuste.position.set(cx, 2.25, -14.6);
    fuste.castShadow = true;
    fuste.receiveShadow = true;

    const capitel = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 1.0), matPiedra);
    capitel.position.set(cx, 4.3, -14.6);
    capitel.castShadow = true;

    escena.add(basa, fuste, capitel);
});

// Estaciones
const objetosInteractivos = [];

function registrarInteractivo(objeto, info) {
    objeto.userData = { ...objeto.userData, ...info };
    objetosInteractivos.push(objeto);
    objeto.traverse((child) => {
        if (child.isMesh) {
            child.userData = { ...child.userData, ...info };
            objetosInteractivos.push(child);
        }
    });
}

function crearTexturaArteMaya(tipo, colorFondo) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    // Fondo pergamino / estuco antiguo
    ctx.fillStyle = colorFondo;
    ctx.fillRect(0, 0, 512, 512);

    // Textura sutil de grano
    for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(92, 74, 50, 0.08)' : 'rgba(255, 250, 240, 0.12)';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    // Cenefa escalonada maya alrededor del lienzo
    ctx.strokeStyle = '#6e3f1d';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 464, 464);

    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 3;
    ctx.strokeRect(38, 38, 436, 436);

    ctx.save();
    ctx.translate(256, 256);

    if (tipo === 'calendario') {
        // Rueda calendárica Tzolk'in
        ctx.strokeStyle = '#5c3416';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, 0, 165, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#6f1f1f';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 125, 0, Math.PI * 2);
        ctx.stroke();

        // Glifo solar central
        ctx.fillStyle = '#c59b27';
        ctx.beginPath();
        ctx.arc(0, 0, 55, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5c3416';
        ctx.lineWidth = 4;
        ctx.stroke();
    } else if (tipo === 'piramide') {
        // Corte arquitectónico de templo maya
        ctx.fillStyle = '#8b7355';
        const niveles = [
            { w: 290, h: 42, y: 110 },
            { w: 230, h: 42, y: 68 },
            { w: 170, h: 42, y: 26 },
            { w: 110, h: 36, y: -10 }
        ];
        niveles.forEach((n) => {
            ctx.fillRect(-n.w / 2, n.y, n.w, n.h);
            ctx.strokeStyle = '#4a3b28';
            ctx.lineWidth = 3;
            ctx.strokeRect(-n.w / 2, n.y, n.w, n.h);
        });

        // Templete superior y crestería
        ctx.fillStyle = '#a38968';
        ctx.fillRect(-42, -55, 84, 45);
        ctx.strokeRect(-42, -55, 84, 45);
        ctx.fillStyle = '#8b261d';
        ctx.fillRect(-30, -82, 60, 27);

        // Escalinata central
        ctx.fillStyle = '#cbbba0';
        ctx.fillRect(-26, -10, 52, 162);
        ctx.strokeStyle = '#4a3b28';
        for (let y = -4; y <= 146; y += 14) {
            ctx.beginPath();
            ctx.moveTo(-26, y);
            ctx.lineTo(26, y);
            ctx.stroke();
        }
    } else if (tipo === 'jaguar') {
        // Emblema estilizado de Balam (Jaguar) y jade
        ctx.fillStyle = '#1f6f5b';
        ctx.beginPath();
        ctx.arc(0, 0, 145, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#d4af37';
        ctx.beginPath();
        ctx.arc(0, 0, 105, 0, Math.PI * 2);
        ctx.fill();

    } else {
        // Códice y numeración maya (barras y puntos)
        ctx.fillStyle = '#8b261d';
        ctx.fillRect(-130, -120, 260, 18);
        ctx.fillRect(-130, -85, 260, 18);

        // Puntos superiores (valor 1)
        [-65, 0, 65].forEach((px) => {
            ctx.beginPath();
            ctx.arc(px, -150, 14, 0, Math.PI * 2);
            ctx.fill();
        });

        // Un tipo de robot verde
        ctx.strokeStyle = '#1f6f5b';
        ctx.lineWidth = 10;
        ctx.strokeRect(-115, -35, 230, 165);
        ctx.fillStyle = '#1f6f5b';
        ctx.beginPath();
        ctx.arc(-45, 35, 28, 0, Math.PI * 2);
        ctx.arc(45, 35, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-65, 82, 130, 22);
    }

    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
}

function crearCuadroMuseo({ tipo, colorLienzo, titulo, subtitulo, descripcion, x, y, z, rotY, muro }) {
    const grupoCuadro = new THREE.Group();
    grupoCuadro.position.set(x, y, z);
    grupoCuadro.rotation.y = rotY;

    const ancho = 2.6;
    const alto = 2.6;

    // Marco exterior de madera tallada
    const marco = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.32, alto + 0.32, 0.12), matMadera);
    marco.castShadow = true;
    marco.receiveShadow = true;

    // Moldura interior dorada (bronce)
    const molduraDorada = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.12, alto + 0.12, 0.14), matBronce);
    molduraDorada.castShadow = true;

    // Lienzo ilustrado con arte maya
    const lienzo = new THREE.Mesh(
        new THREE.PlaneGeometry(ancho, alto),
        new THREE.MeshStandardMaterial({
            map: crearTexturaArteMaya(tipo, colorLienzo),
            roughness: 0.58,
            metalness: 0.08
        })
    );
    lienzo.position.z = 0.075;

    // Vidrio protector sutil sobre el cuadro
    const cristalCuadro = new THREE.Mesh(
        new THREE.PlaneGeometry(ancho, alto),
        matVidrio
    );
    cristalCuadro.position.z = 0.085;

    grupoCuadro.add(marco, molduraDorada, lienzo, cristalCuadro);
    escena.add(grupoCuadro);

    // Hacer el cuadro clicable para ver su cédula
    registrarInteractivo(grupoCuadro, {
        titulo,
        subtitulo,
        texto: descripcion
    });

    const dirNormal = muro === 'izquierdo' ? 1 : -1;
    const xMuro = muro === 'izquierdo' ? -22.42 : 22.42;

    // Aplique superior de iluminación
    const aplique = new THREE.Group();
    aplique.position.set(xMuro, y + alto / 2 + 0.38, z);
    aplique.rotation.y = rotY;

    const soporteAplique = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.26), matBronce);
    soporteAplique.position.set(0, 0, 0.13);
    soporteAplique.castShadow = true;

    const focoAplique = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.24, 16), matLlama);
    focoAplique.rotation.x = Math.PI / 2;
    focoAplique.position.set(0, -0.06, 0.24);

    aplique.add(soporteAplique, focoAplique);
    escena.add(aplique);

    // Consola inferior con pieza exhibida y cédula de bronce
    const consola = new THREE.Group();
    consola.position.set(xMuro + dirNormal * 0.24, 0, z);
    consola.rotation.y = rotY;

    const mesaConsola = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.48), matMadera);
    mesaConsola.position.y = 0.78;
    mesaConsola.castShadow = true;
    mesaConsola.receiveShadow = true;

    const pataConsolaIzq = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.38), matPiedra);
    pataConsolaIzq.position.set(-0.72, 0.36, 0);
    pataConsolaIzq.castShadow = true;

    const pataConsolaDer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.38), matPiedra);
    pataConsolaDer.position.set(0.72, 0.36, 0);
    pataConsolaDer.castShadow = true;

    // Placa museográfica inclinada sobre la consola
    const placaBronce = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.26), matBronce);
    placaBronce.position.set(-0.42, 0.87, 0.06);
    placaBronce.rotation.x = 0.28;
    placaBronce.castShadow = true;

    // Pequeña urna / vasija decorativa sobre la consola
    const baseUrna = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.28, 16), matPiedra);
    baseUrna.position.set(0.45, 0.98, 0);
    baseUrna.castShadow = true;

    const aroUrna = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 10, 20), matBronce);
    aroUrna.rotation.x = Math.PI / 2;
    aroUrna.position.set(0.45, 1.12, 0);

    consola.add(mesaConsola, pataConsolaIzq, pataConsolaDer, placaBronce, baseUrna, aroUrna);
    escena.add(consola);
}

// Cuadros en pared izquierda
// Cuadros en pared izquierda
crearCuadroMuseo({
    tipo: 'calendario',
    colorLienzo: '#ece3cf',
    titulo: 'Calendario Tzolk’in',
    subtitulo: 'Galería · Epigrafía y Tiempo',
    descripcion: 'Ciclo de los 260 días sagrados del calendario ritual maya y su vínculo solar.',
    x: -22.45, y: 2.35, z: -4.5, rotY: Math.PI / 2, muro: 'izquierdo'
});
crearCuadroMuseo({
    tipo: 'piramide',
    colorLienzo: '#dfd2b8',
    titulo: 'Pintura de Pirámide',
    subtitulo: 'Galería · Arquitectura Maya',
    descripcion: 'Se dice que pudo haber sido los planos de la pirámide actual',
    x: -22.45, y: 2.35, z: 3.5, rotY: Math.PI / 2, muro: 'izquierdo'
});

// Cuadros en pared derecha
crearCuadroMuseo({
    tipo: 'jaguar',
    colorLienzo: '#ece3cf',
    titulo: 'Escudo Balam (Jaguar Sagrado)',
    subtitulo: 'Galería · Iconografía y Poder',
    descripcion: 'Motivo iconográfico asociado al inframundo, la noche y los gobernantes de las ciudades mayas.',
    x: 22.45, y: 2.35, z: -4.5, rotY: -Math.PI / 2, muro: 'derecho'
});
crearCuadroMuseo({
    tipo: 'codice',
    colorLienzo: '#dfd2b8',
    titulo: 'Fragmento de Códice y Numeración',
    subtitulo: 'Galería · Matemática Vigesimal',
    descripcion: 'Ilustración de glifos acompañados por el sistema numérico maya de puntos y barras.',
    x: 22.45, y: 2.35, z: 3.5, rotY: -Math.PI / 2, muro: 'derecho'
});

// Estación 1: Pirámide maya
const grupoEst1 = new THREE.Group();
grupoEst1.position.set(-10.5, 0, -2.2);

const nivelesPiramide = [
    { w: 5.6, h: 0.45, d: 5.6, y: 0.225 },
    { w: 4.4, h: 0.45, d: 4.4, y: 0.675 },
    { w: 3.2, h: 0.45, d: 3.2, y: 1.125 },
    { w: 2.1, h: 0.35, d: 2.1, y: 1.525 }
];

nivelesPiramide.forEach((n) => {
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(n.w, n.h, n.d), matPiedra);
    cuerpo.position.y = n.y;
    cuerpo.castShadow = true;
    cuerpo.receiveShadow = true;
    grupoEst1.add(cuerpo);
});

const numEscalones = 8;
const anchoEscalera = 1.3;
const alturaTotalEscalera = 1.7;
const inicioZ = 2.75;
const finZ = 0.95;

for (let i = 0; i < numEscalones; i++) {
    const t = (i + 1) / numEscalones;
    const altoEscalon = alturaTotalEscalera / numEscalones;
    const profEscalon = 0.34;
    const escalon = new THREE.Mesh(
        new THREE.BoxGeometry(anchoEscalera, altoEscalon, profEscalon),
        matPiedra
    );
    escalon.position.set(
        0,
        t * alturaTotalEscalera - altoEscalon / 2,
        THREE.MathUtils.lerp(inicioZ, finZ, t)
    );
    escalon.castShadow = true;
    escalon.receiveShadow = true;
    grupoEst1.add(escalon);
}

const largoAlfarda = Math.hypot(inicioZ - finZ, alturaTotalEscalera);
const anguloAlfarda = Math.atan2(alturaTotalEscalera, inicioZ - finZ);
const centroZAlfarda = (inicioZ + finZ) / 2;
const centroYAlfarda = alturaTotalEscalera / 2 + 0.06;

[-1, 1].forEach((lado) => {
    const alfarda = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.28, largoAlfarda),
        matPiedra
    );
    alfarda.position.set(lado * (anchoEscalera / 2 + 0.14), centroYAlfarda, centroZAlfarda);
    alfarda.rotation.x = anguloAlfarda;
    alfarda.castShadow = true;
    alfarda.receiveShadow = true;
    grupoEst1.add(alfarda);
});

const templeteGrupo = new THREE.Group();
templeteGrupo.position.set(0, 1.7, -0.35);

const murosTemplete = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.85, 1.15), matPiedra);
murosTemplete.position.y = 0.425;
murosTemplete.castShadow = true;
murosTemplete.receiveShadow = true;

const cornisaTemplete = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.22, 1.35), matPiedra);
cornisaTemplete.position.y = 0.96;
cornisaTemplete.castShadow = true;

const cresteria = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.26), matPiedra);
cresteria.position.set(0, 1.28, -0.15);
cresteria.castShadow = true;

templeteGrupo.add(murosTemplete, cornisaTemplete, cresteria);
grupoEst1.add(templeteGrupo);

// Pebeteros ceremoniales frontales (decoración)
[-2.2, 2.2].forEach((px) => {
    const pebetero = new THREE.Group();
    pebetero.position.set(px, 0, 3.15);

    const pedestalPeb = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.75, 16), matPiedra);
    pedestalPeb.position.y = 0.375;
    pedestalPeb.castShadow = true;
    pedestalPeb.receiveShadow = true;

    const copaPeb = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.24, 0.28, 20), matBronce);
    copaPeb.position.y = 0.89;
    copaPeb.castShadow = true;

    const llamaPeb = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 14), matLlama);
    llamaPeb.position.y = 1.18;

    pebetero.add(pedestalPeb, copaPeb, llamaPeb);
    grupoEst1.add(pebetero);
});

// Braseros laterales en el basamento (decoración)
[-3.25, 3.25].forEach((bx) => {
    const brasero = new THREE.Group();
    brasero.position.set(bx, 0, -0.4);

    const baseBras = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.55, 16), matPiedra);
    baseBras.position.y = 0.275;
    baseBras.castShadow = true;
    baseBras.receiveShadow = true;

    const aroBras = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.05, 12, 24), matBronce);
    aroBras.rotation.x = Math.PI / 2;
    aroBras.position.y = 0.56;

    brasero.add(baseBras, aroBras);
    grupoEst1.add(brasero);
});

escena.add(grupoEst1);

// Elemento principal 1 de 3: Pirámide / Templete
registrarInteractivo(templeteGrupo, {
    titulo: 'Piramide maya',
    subtitulo: 'Estación 1 · Pirámide Maya',
    texto: 'Pirámide Chichen Itzá escala y santuario superior. Haz clic para activar o pausar el giro.'
});

const cargadorGLTF = new GLTFLoader();
function cargarModeloExterno(url, posicion, escala = 0.6) {
    cargadorGLTF.load(
        url,
        (gltf) => {
            const modelo = gltf.scene;
            modelo.position.copy(posicion);
            modelo.scale.setScalar(escala);
            modelo.traverse((n) => {
                if (n.isMesh) {
                    n.castShadow = true;
                    n.receiveShadow = true;
                }
            });
            escena.add(modelo);
        },
        undefined,
        () => {}
    );
}

// Estación 2: Pedestal con esfera y retablo asentado al piso
const grupoEst2 = new THREE.Group();
grupoEst2.position.set(0, 0, -2.2);

const baseMaderaEst2 = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.0, 0.25, 24), matMadera);
baseMaderaEst2.position.y = 0.125;
baseMaderaEst2.castShadow = true;
baseMaderaEst2.receiveShadow = true;

const pedestalEst2 = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.65, 0.85, 6), matPiedra);
pedestalEst2.position.y = 0.675;
pedestalEst2.castShadow = true;
pedestalEst2.receiveShadow = true;

const vitrina = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.2, 24, 1, true), matVidrio);
vitrina.position.y = 2.2;

// Retablo arquitectónico asentado directamente en el suelo (decoración)
const retabloEst2 = new THREE.Group();
retabloEst2.position.set(0, 0, -2.45);

const zocaloRetablo = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.35, 0.9), matPiedra);
zocaloRetablo.position.y = 0.175;
zocaloRetablo.castShadow = true;
zocaloRetablo.receiveShadow = true;

const muroRetablo = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.1, 0.36), matPiedra);
muroRetablo.position.y = 1.9;
muroRetablo.castShadow = true;
muroRetablo.receiveShadow = true;

[-1.85, 1.85].forEach((colX) => {
    const colRet = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.1, 18), matMadera);
    colRet.position.set(colX, 1.9, 0.08);
    colRet.castShadow = true;
    colRet.receiveShadow = true;
    retabloEst2.add(colRet);
});

const cornisaRetablo = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.28, 0.95), matPiedra);
cornisaRetablo.position.y = 3.59;
cornisaRetablo.castShadow = true;
cornisaRetablo.receiveShadow = true;

const medallonRetablo = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.08, 16, 32), matBronce);
medallonRetablo.position.set(0, 2.15, 0.22);
medallonRetablo.castShadow = true;

const centroMedallon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 24), matMadera);
centroMedallon.rotation.x = Math.PI / 2;
centroMedallon.position.set(0, 2.15, 0.21);

retabloEst2.add(zocaloRetablo, muroRetablo, cornisaRetablo, medallonRetablo, centroMedallon);
grupoEst2.add(retabloEst2);

const artefactoFlotante = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.35, metalness: 0.25 })
);
artefactoFlotante.position.set(0, 1.95, 0);
artefactoFlotante.castShadow = true;

// Vasijas ceremoniales en los costados de la estación 2 (decoración)
[-2.55, 2.55].forEach((vx) => {
    const conjuntoVasija = new THREE.Group();
    conjuntoVasija.position.set(vx, 0, -0.4);

    const tarima = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.22, 20), matMadera);
    tarima.position.y = 0.11;
    tarima.castShadow = true;
    tarima.receiveShadow = true;

    const cuerpoVasija = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.26, 0.82, 24), matPiedra);
    cuerpoVasija.position.y = 0.63;
    cuerpoVasija.castShadow = true;
    cuerpoVasija.receiveShadow = true;

    const cuelloVasija = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 12, 24), matBronce);
    cuelloVasija.rotation.x = Math.PI / 2;
    cuelloVasija.position.y = 1.04;

    conjuntoVasija.add(tarima, cuerpoVasija, cuelloVasija);
    grupoEst2.add(conjuntoVasija);
});

// Pedestal escultórico adicional en estación 2 (decoración)
const pedestalEscultura = new THREE.Group();
pedestalEscultura.position.set(2.35, 0, 1.65);

const baseEsc = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.7), matPiedra);
baseEsc.position.y = 0.45;
baseEsc.castShadow = true;
baseEsc.receiveShadow = true;

const piezaEsc = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), matBronce);
piezaEsc.position.y = 1.25;
piezaEsc.castShadow = true;

pedestalEscultura.add(baseEsc, piezaEsc);
grupoEst2.add(pedestalEscultura);

// Banca de madera para visitantes en estación 2 (decoración)
const bancaSala = new THREE.Group();
bancaSala.position.set(-2.45, 0, 2.25);
bancaSala.rotation.y = 0.35;

const asientoBanca = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.48), matMadera);
asientoBanca.position.y = 0.48;
asientoBanca.castShadow = true;
asientoBanca.receiveShadow = true;

const pataBancaIzq = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.42), matMadera);
pataBancaIzq.position.set(-0.62, 0.21, 0);
pataBancaIzq.castShadow = true;

const pataBancaDer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.42), matMadera);
pataBancaDer.position.set(0.62, 0.21, 0);
pataBancaDer.castShadow = true;

bancaSala.add(asientoBanca, pataBancaIzq, pataBancaDer);
grupoEst2.add(bancaSala);

grupoEst2.add(baseMaderaEst2, pedestalEst2, vitrina, artefactoFlotante);
escena.add(grupoEst2);

// Elemento principal 2 de 3: Esfera ritual
registrarInteractivo(artefactoFlotante, {
    titulo: 'Esfera Ritual Flotante',
    subtitulo: 'Estación 2 · Pieza Ceremonial',
    texto: 'Pieza ceremonial en exhibición con oscilación armónica continua impulsada por función seno.'
});

// Estación 3: Cosmograma y anillos solares
const grupoEst3 = new THREE.Group();
grupoEst3.position.set(10.5, 0, -2.2);

const baseCircular = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.35, 32), matPiedra);
baseCircular.position.y = 0.175;
baseCircular.castShadow = true;
baseCircular.receiveShadow = true;

const anilloBaseSolar = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.05, 12, 36), matBronce);
anilloBaseSolar.rotation.x = Math.PI / 2;
anilloBaseSolar.position.y = 0.36;
anilloBaseSolar.castShadow = true;

const anilloSolar = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.09, 16, 48), matBronce);
anilloSolar.position.y = 2.2;
anilloSolar.castShadow = true;

const anilloInterior = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.055, 14, 36), matBronce);
anilloInterior.position.y = 2.2;
anilloInterior.castShadow = true;

const nucleoSolar = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), matBronce);
nucleoSolar.position.y = 2.2;
nucleoSolar.castShadow = true;

// Estelas marcadoras alrededor de la plataforma solar (decoración)
[
    { x: -2.9, z: 0.4 },
    { x: 2.9, z: 0.4 }
].forEach((st) => {
    const estelaGrupo = new THREE.Group();
    estelaGrupo.position.set(st.x, 0, st.z);

    const baseEst = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.55), matPiedra);
    baseEst.position.y = 0.12;
    baseEst.castShadow = true;
    baseEst.receiveShadow = true;

    const pilarEst = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.55, 0.26), matPiedra);
    pilarEst.position.y = 1.015;
    pilarEst.castShadow = true;
    pilarEst.receiveShadow = true;

    const remateEst = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 16), matBronce);
    remateEst.position.y = 1.87;
    remateEst.castShadow = true;

    estelaGrupo.add(baseEst, pilarEst, remateEst);
    grupoEst3.add(estelaGrupo);
});

// Marcadores frontales de orientación en estación 3 (decoración)
[-1.4, 1.4].forEach((mx) => {
    const marcador = new THREE.Group();
    marcador.position.set(mx, 0, 2.55);

    const baseMarc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.22, 16), matPiedra);
    baseMarc.position.y = 0.11;
    baseMarc.castShadow = true;
    baseMarc.receiveShadow = true;

    const esferaMarc = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), matBronce);
    esferaMarc.position.y = 0.34;

    marcador.add(baseMarc, esferaMarc);
    grupoEst3.add(marcador);
});

grupoEst3.add(baseCircular, anilloBaseSolar, anilloSolar, anilloInterior, nucleoSolar);
escena.add(grupoEst3);

// Elemento principal 3 de 3: Cosmograma y anillos solares
registrarInteractivo(anilloSolar, {
    titulo: 'Cosmograma y Anillos Solares',
    subtitulo: 'Estación 3 · Astronomía y Tiempo',
    texto: 'Conjunto metálico de bronce envejecido con movimiento angular continuo en sus anillos y núcleo central.'
});

// Mampara institucional
const grupoMampara = new THREE.Group();
grupoMampara.position.set(-3.8, 0, 8.2);
grupoMampara.rotation.y = 0.15;

const mamparaAncho = 8.8;
const mamparaAlto = mamparaAncho * (720 / 1400);
const mamparaProfundidad = 0.22;
const alturaPatas = 0.72;
const separacionPatas = mamparaAncho * 0.36;

const pataIzq = new THREE.Mesh(new THREE.BoxGeometry(0.36, alturaPatas, 0.68), matMadera);
pataIzq.position.set(-separacionPatas, alturaPatas / 2, 0);
pataIzq.castShadow = true;
pataIzq.receiveShadow = true;

const pataDer = new THREE.Mesh(new THREE.BoxGeometry(0.36, alturaPatas, 0.68), matMadera);
pataDer.position.set(separacionPatas, alturaPatas / 2, 0);
pataDer.castShadow = true;
pataDer.receiveShadow = true;

const baseIzq = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 1.2), matPiedra);
baseIzq.position.set(-separacionPatas, 0.09, 0);
baseIzq.receiveShadow = true;

const baseDer = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 1.2), matPiedra);
baseDer.position.set(separacionPatas, 0.09, 0);
baseDer.receiveShadow = true;

const matFrenteMampara = new THREE.MeshStandardMaterial({
    map: crearTexturaMamparaRectangular(FICHA_INSTITUCIONAL),
    roughness: 0.42,
    metalness: 0.1
});

const materialesMampara = [
    matMadera,
    matMadera,
    matMadera,
    matMadera,
    matFrenteMampara,
    matMadera
];

const panelMampara = new THREE.Mesh(
    new THREE.BoxGeometry(mamparaAncho, mamparaAlto, mamparaProfundidad),
    materialesMampara
);
panelMampara.position.y = alturaPatas + mamparaAlto / 2;
panelMampara.castShadow = true;
panelMampara.receiveShadow = true;

grupoMampara.add(pataIzq, pataDer, baseIzq, baseDer, panelMampara);
escena.add(grupoMampara);

// Navegación
const control = new OrbitControls(camara, renderizador.domElement);
control.enableDamping = true;
control.dampingFactor = 0.05;
control.maxPolarAngle = Math.PI / 2 - 0.03;

let modoGuiado = false;
let indiceEstacion = 0;
let progresoGuia = 0;
const origenCamara = new THREE.Vector3();
const origenObjetivo = new THREE.Vector3();

function irAEstacion(indice) {
    indiceEstacion = ((indice % ESTACIONES.length) + ESTACIONES.length) % ESTACIONES.length;
    const est = ESTACIONES[indiceEstacion];
    modoGuiado = true;
    progresoGuia = 0;
    origenCamara.copy(camara.position);
    origenObjetivo.copy(control.target);
    actualizarUIEstacion(est);
}

const DESTINO_FICHA = {
    posicionCamara: new THREE.Vector3(-2.8, 3.0, 14.5),
    objetivoCamara: new THREE.Vector3(-3.8, 2.9, 8.2)
};

function irAFichaTecnica() {
    indiceEstacion = -1;
    modoGuiado = true;
    progresoGuia = 0;
    origenCamara.copy(camara.position);
    origenObjetivo.copy(control.target);
}

const teclas = {};
window.addEventListener('keydown', (e) => {
    teclas[e.code] = true;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        modoGuiado = false;
    }
});
window.addEventListener('keyup', (e) => {
    teclas[e.code] = false;
});

function moverConTeclado(delta) {
    const velocidad = 7.0 * delta;
    const adelante = new THREE.Vector3();
    camara.getWorldDirection(adelante);
    adelante.y = 0;
    adelante.normalize();

    const derecha = new THREE.Vector3().crossVectors(adelante, camara.up).normalize();
    const desplazamiento = new THREE.Vector3();

    if (teclas['KeyW'] || teclas['ArrowUp']) desplazamiento.add(adelante);
    if (teclas['KeyS'] || teclas['ArrowDown']) desplazamiento.sub(adelante);
    if (teclas['KeyD'] || teclas['ArrowRight']) desplazamiento.add(derecha);
    if (teclas['KeyA'] || teclas['ArrowLeft']) desplazamiento.sub(derecha);

    if (desplazamiento.lengthSq() > 0) {
        desplazamiento.normalize().multiplyScalar(velocidad);
        camara.position.add(desplazamiento);
        control.target.add(desplazamiento);
    }
}

// Interacción ratón
const raycaster = new THREE.Raycaster();
const puntero = new THREE.Vector2();
let estelaRotando = false;

const tarjetaInfo = document.createElement('div');
tarjetaInfo.style.cssText = `
    position: fixed; right: 16px; bottom: 16px; max-width: 350px;
    background: rgba(15, 28, 23, 0.92); color: #f4f1ea;
    border: 1px solid #d4af37; border-radius: 10px; padding: 14px 16px;
    font-family: system-ui, sans-serif; display: none; z-index: 20;
`;
document.body.appendChild(tarjetaInfo);

function mostrarTarjeta(data) {
    tarjetaInfo.style.display = 'block';
    tarjetaInfo.innerHTML = `
        <div style="font-size:12px;color:#d4af37;margin-bottom:4px;">${data.subtitulo || ''}</div>
        <h3 style="margin:0 0 6px;font-size:16px;">${data.titulo}</h3>
        <p style="margin:0;font-size:13px;line-height:1.45;">${data.texto}</p>
    `;
}

const barraControles = document.createElement('div');
barraControles.style.cssText = `
    position: fixed; left: 16px; top: 16px; display: flex; flex-wrap: wrap; gap: 8px;
    font-family: system-ui, sans-serif; z-index: 20;
`;
barraControles.innerHTML = `
    <button id="btn-libre" style="padding:8px 12px;cursor:pointer;">Modo Libre (WASD + Ratón)</button>
    <button id="btn-guiado" style="padding:8px 12px;cursor:pointer;">Recorrido Guiado</button>
    <button id="btn-est1" style="padding:8px 12px;cursor:pointer;">Estación 1</button>
    <button id="btn-est2" style="padding:8px 12px;cursor:pointer;">Estación 2</button>
    <button id="btn-est3" style="padding:8px 12px;cursor:pointer;">Estación 3</button>
    <button id="btn-ficha" style="padding:8px 12px;cursor:pointer;">Ficha Técnica</button>
`;
document.body.appendChild(barraControles);

function actualizarUIEstacion(est) {
    mostrarTarjeta({
        titulo: est.tituloCedula,
        subtitulo: `${est.nombre} · ${est.epoca}`,
        texto: est.descripcion
    });
}

document.getElementById('btn-libre').addEventListener('click', () => {
    modoGuiado = false;
    tarjetaInfo.style.display = 'none';
});
document.getElementById('btn-guiado').addEventListener('click', () => {
    irAEstacion(indiceEstacion < 0 ? 0 : indiceEstacion);
});
document.getElementById('btn-est1').addEventListener('click', () => irAEstacion(0));
document.getElementById('btn-est2').addEventListener('click', () => irAEstacion(1));
document.getElementById('btn-est3').addEventListener('click', () => irAEstacion(2));
document.getElementById('btn-ficha').addEventListener('click', () => {
    irAFichaTecnica();
    mostrarTarjeta({
        titulo: FICHA_INSTITUCIONAL.proyecto,
        subtitulo: `${FICHA_INSTITUCIONAL.carrera} · ${FICHA_INSTITUCIONAL.semestre} ${FICHA_INSTITUCIONAL.grupo}`,
        texto: `Alumno: ${FICHA_INSTITUCIONAL.alumno} (${FICHA_INSTITUCIONAL.matricula}) · Asignatura: ${FICHA_INSTITUCIONAL.asignatura} · Docente: ${FICHA_INSTITUCIONAL.docente}.`
    });
});

window.addEventListener('pointermove', (e) => {
    puntero.x = (e.clientX / window.innerWidth) * 2 - 1;
    puntero.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(puntero, camara);
    const impactos = raycaster.intersectObjects(objetosInteractivos, false);
    canvas.style.cursor = impactos.length > 0 ? 'pointer' : 'grab';
});

window.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    puntero.x = (e.clientX / window.innerWidth) * 2 - 1;
    puntero.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(puntero, camara);
    const impactos = raycaster.intersectObjects(objetosInteractivos, false);
    if (impactos.length > 0) {
        const hit = impactos[0].object;
        if (hit.parent === templeteGrupo || hit === templeteGrupo) {
            estelaRotando = !estelaRotando;
        }
        mostrarTarjeta(hit.userData);
    }
});

// Redimensión y bucle
window.addEventListener('resize', () => {
    camara.aspect = window.innerWidth / window.innerHeight;
    camara.updateProjectionMatrix();
    renderizador.setSize(window.innerWidth, window.innerHeight);
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const reloj = new THREE.Clock();

function animar() {
    requestAnimationFrame(animar);

    const delta = reloj.getDelta();
    const tiempo = reloj.getElapsedTime();

    artefactoFlotante.position.y = 1.95 + Math.sin(tiempo * 2.2) * 0.18;
    artefactoFlotante.rotation.y += 0.8 * delta;

    anilloSolar.rotation.z = tiempo * 0.65;
    anilloSolar.rotation.x = Math.sin(tiempo * 0.5) * 0.35;
    anilloInterior.rotation.y = -tiempo * 0.9;
    nucleoSolar.rotation.y -= 1.2 * delta;
    nucleoSolar.position.x = Math.cos(tiempo * 1.1) * 0.32;

    if (estelaRotando) {
        templeteGrupo.rotation.y += 1.2 * delta;
    }

    if (modoGuiado) {
        const destino = indiceEstacion === -1 ? DESTINO_FICHA : ESTACIONES[indiceEstacion];
        progresoGuia = Math.min(1, progresoGuia + delta * 0.55);
        const suave = progresoGuia * progresoGuia * (3 - 2 * progresoGuia);

        camara.position.lerpVectors(origenCamara, destino.posicionCamara, suave);
        control.target.lerpVectors(origenObjetivo, destino.objetivoCamara, suave);

        if (progresoGuia >= 1) {
            modoGuiado = false;
        }
    } else {
        moverConTeclado(delta);
    }

    control.update();
    renderizador.render(escena, camara);
}

animar();