// Interactive B-DNA helix for the blog index page, rendered with three.js.
//
// Geometry is in angstroms and follows B-DNA: a right-handed helix, about 10.5
// base pairs per turn, 3.4 A rise, and strands that are not directly opposite
// one another, which is what makes the major and minor grooves. Every pair is one
// purine (two rings) and one pyrimidine (one ring), joined by two hydrogen bonds
// for A-T and three for G-C.

const CONFIG = {
    // Size and position (pixels)
    pixelsPerAngstrom: 4.4,   // overall scale of the helix
    centerX: 62,              // helix axis, from the left edge of the container

    // Motion
    scrollSpeed: 20.4,        // pixels per second the sequence travels upwards
    spinSpeed: -0.16,         // radians per second around the axis; negative makes the
                              // strands wind upwards, in step with the scroll

    // Helix shape (angstroms and degrees)
    basePairsPerTurn: 10.5,
    rise: 3.4,                // distance between neighbouring base pairs
    backboneRadius: 9,
    strandAngle: 74,          // each strand's angle from the pair's symmetry axis;
                              // 90 would make both grooves the same size
    viewTilt: 0.32,           // how far we look down onto the pairs (0 = side on)

    // Thickness (angstroms)
    backboneThickness: 0.55,
    phosphateSize: 0.95,
    baseThickness: 1.1,
    strutThickness: 0.3,
    bondThickness: 0.2,

    // Hover
    hoverScale: 1.2,          // how much the pair grows
    hoverRoll: 0.75,          // radians the pair rolls to show its face
    hoverDistance: 10,        // pixels from a pair that still count as hovering
    hoverEase: 10,            // higher = snappier

    // Colours
    // The four base colours are set in custom.css, which the post dates share
    restingTint: 0.18,        // how far resting bases are faded towards white
    strandColors: ['#8B4513', '#b9794a'],
    strutColor: '#c9a58a',
    bondColor: '#8d8d96',
    bondHoverColor: '#222222',
    background: '#fefefe',

    // Matches the breakpoint in custom.css that hides the helix
    hiddenBelow: 641
};

// Octopus vulgaris genome, chromosome 5
const FASTA_HEADER = '>emb|OX597818.1|:17870118-17872219 Octopus vulgaris genome assembly, chromosome: 5';
const SEQUENCE_START = 17870118;
const SEQUENCE =
    'GAACCAATTATTGATATTAATTTATTTCTCTAATTGATCTTTAATTGCCCGTCAATAAATCCATATGATT' +
    'GTTGTATTTGTTTTAAATTAATCTTCCACCGGTTACCTTTCATGGGGTCCGTATCACTGTTTAAAACAAA' +
    'TATTGTCTGCCGTGGTTTACTTCGAGAGGTTCATGTTATTGTGTATGTCTAACATTATCTGCTATGGCTT' +
    'TTCTCACTGCAATGTGGCCAGACAATATCTGCCTGGCTTCACTTACTGAACATTTATTGATACCAATCAA' +
    'AAGAGCTGTGGGTAACACTTTTGGTGTCCTCTTCGCTATTTGTGTACGTCCGCTGATAGGTTGACATAAC' +
    'TGTTCCTGTGATAATTCATCGGAATCGTACAACACACGCAATACCTGTTTCTCTGCCTCTTCTTGACTCA' +
    'GTTCTGTGAAATCTGTTAAAATTCCAATTGCTCTGTGGTAAAGTTTGTTATTACTTAGTTTCAAGTCCAC' +
    'CATAATATTCTGAAAAACTTTCCCCTTTAAAATATGTGCTCCAGTAGAAATTGCGTTGAGGACCAATTTA' +
    'GCAGCAAATTCACAAAATGCTGTTGACCATTCTTTAGCAACTTTACAATTTATTAAATCGGAGATTTCAT' +
    'TCCAAGGCATTTCAAGATTAATAAATGAATTATTTATTTGTAGTTGGGGTTTAGTTTTTCCAAAGGAATT' +
    'TAAATGAATTTGTATTGTTTTACATTTAGATAAAGATGGTGAAGTTAGGGTAACATCTCGTTCGTCGTCG' +
    'TTTAAAACAACAATCAAATCACTTTCTTCGAAATGCTTAGCGACAACTTCATTAAAATATTTCAGCGATA' +
    'TATCTGACCCTCTATTTTGGACACTGAGATCCCCTTCTTGGTTAGCCAATGTATGATAACCCCCATCAAG' +
    'ATATACATTTACATCCGTTGGATCTGACCCAAAAGTTGGACAACACTCCGAGGCGTCAATTAAGCTCATG' +
    'ATACCGATGCTGTCATGACCAATGTAATAGAGATGGCCGTTTGACTGGAGACATGTTCCAGATAATTCTA' +
    'TCGCCTCTGCTATCTGAGCTGACTTAGAATAAACACTCCGACAGACAGCTTGATAGCCAGCAATTATGTT' +
    'AAATATCGAAGGCATCGTTAAAGAATTAAAACCTCCCAGAGACTGCAAAAGAGCTGGAATAAAAATGCTT' +
    'TCTAATATAATTTTTGTAATCGATCCACCTTTCATTCGACTTGAACCACAAATAGCTTCAGGCCCGACAA' +
    'TCGGGTTAATTAGAAAGGCCTTACCTTCTGCAACAACTGGAAGATATGATTTCATAACATCGTAAAAGCT' +
    'CTTCCCTCCCCATTTTTCGATGCTGGTTTTCCTTGACAGGTTGCTAGGATTAAACCCAATTAGAACCGGC' +
    'GTGTACTTTGTCAAATGCTTGATGCAATAGTCCAACTGTCCGGCCACGAACGGCGCTGAAAGTCCACAAG' +
    'TAATGCCTACATATAGTACTTGGCTTTTCTCCACCGTTGCTTTCTCCAGTAAATCCGCACCTAATTGAGG' +
    'ATCATCTTCGTAAAGTTCTTGCGAAGTAAACAGTGCTTCGTCCCCTCCAGCAATTATGTAACGGAAACAC' +
    'GGTTCATTCGATCCCGTTTCTTTCAGTCTGCTGTTCATGGCTCTAGCCAAGAGAAAGGCCAACCTCCCTG' +
    'ACGTACCGCAACCGGAGAGGACAACTGCACTTCGGACAGGGTCTTGCATGAGAGACGTCGCAAGTTGTTG' +
    'TACGGTAGCAATTGTATTCAGTACAACATCGCTGAAAACGTTTTGATCCTTGTATTTTCCCCAACCAGAA' +
    'AATATTTCTGAATCACATGATTCTAAGAGTTTCACTATTTCTTGAGGTGTTGACACATCAATGTTTGTTG' +
    'TAATTGGGTTTCTCCTTTCTGTTACTGGTTTCTCCATGATTCACACGTATTTCATTGAATGTTTAACATA' +
    'TGCTGCAGTAAAATATGACTCCACCCAACAAACGAACTCCCTCTTGATCAATGTGCCCGCCTTTATCAGA' +
    'AACCCGTTCCAAAGGTCACGAACAGTAAATTTCATAAACAAAAATCTATGTGGTGTAAGGGAGGTAACTG' +
    'CA';

const rootStyle = getComputedStyle(document.documentElement);
const BASE_COLORS = Object.fromEntries(
    ['A', 'T', 'C', 'G'].map((base) => [
        base, rootStyle.getPropertyValue(`--base-${base.toLowerCase()}`).trim()
    ])
);

const COMPLEMENT = { A: 'T', T: 'A', G: 'C', C: 'G' };
const isPurine = (base) => base === 'A' || base === 'G';
const mod = (n, m) => ((n % m) + m) % m;

function createFastaFooter() {
    const footer = document.createElement('div');
    footer.className = 'fasta-header';
    const title = document.createElement('span');
    title.className = 'fasta-title';
    title.textContent = FASTA_HEADER;
    const readout = document.createElement('span');
    readout.className = 'fasta-readout';
    footer.append(title, readout);
    document.body.appendChild(footer);
    return readout;
}

function createHelix(THREE, container, readout) {
    const A = CONFIG.pixelsPerAngstrom;
    const RISE = CONFIG.rise * A;
    const TWIST = (2 * Math.PI) / CONFIG.basePairsPerTurn;
    const RADIUS = CONFIG.backboneRadius * A;
    const STRAND_ANGLE = THREE.MathUtils.degToRad(CONFIG.strandAngle);
    const PADDING = 5; // pairs kept off screen above and below
    const BASE_Z = 1.1 * A; // the bases sit close to, but not on, the axis

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const labels = [0, 1].map(() => {
        const label = document.createElement('span');
        label.className = 'dna-label';
        label.setAttribute('aria-hidden', 'true');
        container.appendChild(label);
        return label;
    });

    const scene = new THREE.Scene();
    // Fade the far side of the helix into the page
    const CAMERA_Z = 500;
    scene.fog = new THREE.Fog(CONFIG.background, CAMERA_Z - RADIUS * 0.4, CAMERA_Z + RADIUS * 2.4);
    const camera = new THREE.OrthographicCamera(0, 1, 0, -1, 1, 1000);
    camera.position.z = CAMERA_Z;
    scene.add(new THREE.HemisphereLight('#ffffff', '#d8d0dc', 2.3));
    const sun = new THREE.DirectionalLight('#ffffff', 1.6);
    sun.position.set(-0.5, 1, 1);
    scene.add(sun);

    // Tilting a very long helix would push its ends far away from the camera. A
    // shear gives every pair the same view from slightly above.
    const view = new THREE.Group();
    view.matrixAutoUpdate = false;
    view.matrix.set(
        1, 0, 0, CONFIG.centerX,
        0, 1, -CONFIG.viewTilt, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
    );
    const helix = new THREE.Group();
    view.add(helix);
    scene.add(view);

    // Three-step shading for the cartoon look
    const ramp = new THREE.DataTexture(new Uint8Array([165, 215, 255]), 3, 1, THREE.RedFormat);
    ramp.needsUpdate = true;
    const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: ramp });

    // ---- Shared geometry ----

    // A flat ring system lying in the xz plane, from [centreX, radius, sides]
    function ringGeometry(rings) {
        const shapes = rings.map(([x, radius, sides]) => {
            const points = (r) => Array.from({ length: sides }, (_, i) => {
                const angle = (i / sides) * 2 * Math.PI;
                return new THREE.Vector2((x + r * Math.cos(angle)) * A, r * Math.sin(angle) * A);
            });
            const shape = new THREE.Shape(points(radius));
            shape.holes.push(new THREE.Path(points(radius * 0.55).reverse()));
            return shape;
        });
        const bevel = 0.15 * A;
        const depth = CONFIG.baseThickness * A - 2 * bevel;
        const geometry = new THREE.ExtrudeGeometry(shapes, {
            depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2
        });
        return geometry.translate(0, 0, -depth / 2).rotateX(-Math.PI / 2);
    }

    const geometries = {
        purine: ringGeometry([[4.15, 1.1, 5], [2.45, 1.3, 6]]),
        pyrimidine: ringGeometry([[3.55, 1.35, 6]]),
        cylinder: new THREE.CylinderGeometry(1, 1, 1, 8).rotateZ(Math.PI / 2), // along x
        sphere: new THREE.SphereGeometry(CONFIG.phosphateSize * A, 14, 10)
    };
    const materials = {
        base: toon('#ffffff'),
        bond: toon('#ffffff'),
        strut: toon(CONFIG.strutColor),
        strands: CONFIG.strandColors.map(toon)
    };

    // Point on a strand, `step` base pairs down from the first pair. Strand 0 runs
    // 5' to 3' down the page and strand 1 runs the other way.
    function strandPoint(strand, step, target = new THREE.Vector3()) {
        const angle = (strand === 0 ? STRAND_ANGLE : -STRAND_ANGLE) - step * TWIST;
        return target.set(Math.sin(angle) * RADIUS, -step * RISE, Math.cos(angle) * RADIUS);
    }

    class StrandCurve extends THREE.Curve {
        constructor(strand, steps) {
            super();
            this.strand = strand;
            this.steps = steps;
        }
        getPoint(t, target) {
            return strandPoint(this.strand, t * this.steps, target);
        }
    }

    // ---- Meshes, rebuilt when the window height changes ----

    let count = 0;
    let height = 0;
    let meshes = null;

    function instanced(geometry, material, size) {
        const mesh = new THREE.InstancedMesh(geometry, material, size);
        mesh.frustumCulled = false;
        helix.add(mesh);
        return mesh;
    }

    function build() {
        if (meshes) {
            helix.clear();
            meshes.tubes.forEach((tube) => tube.geometry.dispose());
            meshes.instanced.forEach((mesh) => mesh.dispose());
        }
        const m = {
            purine: instanced(geometries.purine, materials.base, count),
            pyrimidine: instanced(geometries.pyrimidine, materials.base, count),
            bonds: instanced(geometries.cylinder, materials.bond, count * 3),
            struts: instanced(geometries.cylinder, materials.strut, count * 2),
            phosphates: materials.strands.map((mat) => instanced(geometries.sphere, mat, count))
        };
        m.instanced = [m.purine, m.pyrimidine, m.bonds, m.struts, ...m.phosphates];
        m.tubes = materials.strands.map((material, strand) => {
            const geometry = new THREE.TubeGeometry(
                new StrandCurve(strand, count), count * 6, CONFIG.backboneThickness * A, 8
            );
            const tube = new THREE.Mesh(geometry, material);
            tube.frustumCulled = false;
            helix.add(tube);
            return tube;
        });
        meshes = m;

        // Phosphates sit between neighbouring nucleotides and never change
        const matrix = new THREE.Matrix4();
        const point = new THREE.Vector3();
        m.phosphates.forEach((mesh, strand) => {
            for (let slot = 0; slot < count; slot++) {
                strandPoint(strand, slot + 0.5, point);
                mesh.setMatrixAt(slot, matrix.makeTranslation(point.x, point.y, point.z));
            }
        });
    }

    // ---- Placing one base pair ----

    const pairFrame = new THREE.Matrix4();
    const rolled = new THREE.Matrix4();
    const flip = new THREE.Matrix4().makeRotationZ(Math.PI); // strand symmetry
    const work = new THREE.Matrix4();
    const part = new THREE.Object3D();
    const color = new THREE.Color();
    const white = new THREE.Color('#ffffff');
    const colors = Object.fromEntries(
        Object.entries(BASE_COLORS).map(([base, hex]) => [base, new THREE.Color(hex)])
    );
    const bondColor = new THREE.Color(CONFIG.bondColor);
    const bondHoverColor = new THREE.Color(CONFIG.bondHoverColor);
    const X_AXIS = new THREE.Vector3(1, 0, 0);
    const strutVector = new THREE.Vector3();

    const baseAt = (index) => SEQUENCE[mod(index, SEQUENCE.length)];

    // `slot` is the position on screen, `index` the position in the sequence and
    // `heat` how far the pair is into its hover state (0 to 1).
    function placePair(slot, index, heat) {
        const base = baseAt(index);
        const angle = -slot * TWIST;
        pairFrame.makeRotationY(angle).setPosition(0, -slot * RISE, 0);

        // Roll whichever side is nearer the reader so the rings become visible
        const roll = heat * CONFIG.hoverRoll * Math.cos(angle + helix.rotation.y);
        part.position.set(0, 0, BASE_Z);
        part.rotation.set(roll, 0, 0);
        part.scale.setScalar(1 + (CONFIG.hoverScale - 1) * heat);
        part.updateMatrix();
        rolled.multiplyMatrices(pairFrame, part.matrix);

        [base, COMPLEMENT[base]].forEach((letter, strand) => {
            const mesh = isPurine(letter) ? meshes.purine : meshes.pyrimidine;
            work.copy(rolled);
            if (strand === 1) work.multiply(flip);
            mesh.setMatrixAt(slot, work);
            color.copy(colors[letter]).lerp(white, CONFIG.restingTint * (1 - heat));
            mesh.setColorAt(slot, color);

            // Strut from the backbone to the outer edge of the base
            const side = strand === 0 ? 1 : -1;
            const outerX = side * Math.sin(STRAND_ANGLE) * RADIUS;
            const outerZ = Math.cos(STRAND_ANGLE) * RADIUS;
            const innerX = side * 4.6 * A;
            strutVector.set(innerX - outerX, 0, BASE_Z - outerZ);
            part.position.set((outerX + innerX) / 2, 0, (outerZ + BASE_Z) / 2);
            const length = strutVector.length();
            part.quaternion.setFromUnitVectors(X_AXIS, strutVector.normalize());
            const thickness = CONFIG.strutThickness * A;
            part.scale.set(length, thickness, thickness);
            part.updateMatrix();
            meshes.struts.setMatrixAt(slot * 2 + strand, work.multiplyMatrices(pairFrame, part.matrix));
        });

        // Hydrogen bonds fill the gap, which is nearer the pyrimidine
        const bonds = base === 'A' || base === 'T' ? 2 : 3;
        const gapCentre = (isPurine(base) ? -1 : 1) * 0.55 * A;
        for (let i = 0; i < 3; i++) {
            const visible = i < bonds;
            const thickness = visible ? CONFIG.bondThickness * A * (1 + 0.3 * heat) : 0;
            part.position.set(gapCentre, 0, (i - (bonds - 1) / 2) * 0.95 * A);
            part.rotation.set(0, 0, 0);
            part.scale.set(visible ? 2 * A : 0, thickness, thickness);
            part.updateMatrix();
            meshes.bonds.setMatrixAt(slot * 3 + i, work.multiplyMatrices(rolled, part.matrix));
            color.copy(bondColor).lerp(bondHoverColor, heat);
            meshes.bonds.setColorAt(slot * 3 + i, color);
        }
    }

    // ---- State ----

    let travel = 0;           // pixels scrolled through the sequence
    let spin = 0.6;
    let firstIndex = null;    // sequence index in slot 0
    let hovered = null;       // sequence index under the cursor
    let pointer = null;       // position inside the container
    const heats = new Map();  // sequence index -> hover amount

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Screen position of a point on a pair, `x` along its long axis
    function project(slot, x, target) {
        const angle = helix.rotation.y - slot * TWIST;
        const worldX = x * Math.cos(angle) + BASE_Z * Math.sin(angle);
        const worldZ = -x * Math.sin(angle) + BASE_Z * Math.cos(angle);
        target.x = CONFIG.centerX + worldX;
        target.y = slot * RISE - helix.position.y + CONFIG.viewTilt * worldZ;
        return target;
    }

    const endA = { x: 0, y: 0 };
    const endB = { x: 0, y: 0 };

    function findHovered() {
        if (!pointer) return null;
        const { x, y } = pointer;
        if (Math.abs(x - CONFIG.centerX) > RADIUS + 6) return null;
        const guess = Math.round((y + helix.position.y) / RISE);
        let best = null;
        let bestDistance = CONFIG.hoverDistance;
        for (let slot = Math.max(0, guess - 2); slot <= Math.min(count - 1, guess + 2); slot++) {
            project(slot, 7 * A, endA);
            project(slot, -7 * A, endB);
            const dx = endB.x - endA.x;
            const dy = endB.y - endA.y;
            const along = ((x - endA.x) * dx + (y - endA.y) * dy) / (dx * dx + dy * dy || 1);
            const t = Math.min(1, Math.max(0, along));
            const offX = x - endA.x - t * dx;
            const offY = y - endA.y - t * dy;
            // Height matters most: a pair seen end-on is narrow but still a full row
            const distance = Math.hypot(offX * 0.25, offY);
            if (distance < bestDistance) {
                bestDistance = distance;
                best = firstIndex + slot;
            }
        }
        return best;
    }

    function updateLabels() {
        const visible = hovered !== null;
        labels.forEach((label) => label.classList.toggle('is-visible', visible));
        if (!visible) {
            readout.textContent = '';
            return;
        }
        const base = baseAt(hovered);
        const letters = [base, COMPLEMENT[base]];
        const slot = hovered - firstIndex;
        project(slot, 4 * A, endA);
        project(slot, -4 * A, endB);
        const strandOnLeft = endA.x < endB.x ? 0 : 1;
        const y = (endA.y + endB.y) / 2;
        [strandOnLeft, 1 - strandOnLeft].forEach((strand, side) => {
            const label = labels[side];
            const x = CONFIG.centerX + (side === 0 ? -1 : 1) * (RADIUS + 13);
            label.textContent = letters[strand];
            label.style.color = BASE_COLORS[letters[strand]];
            label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        });
        const position = SEQUENCE_START + mod(hovered, SEQUENCE.length);
        const bond = base === 'A' || base === 'T' ? '=' : '\u2261';
        readout.textContent = `${position} ${letters[0]}${bond}${letters[1]}`;
    }

    function update(delta) {
        const ease = 1 - Math.exp(-CONFIG.hoverEase * delta);
        if (!reducedMotion.matches) {
            travel += CONFIG.scrollSpeed * delta;
            spin += CONFIG.spinSpeed * delta;
        }

        // Slots stay still inside the group. Once the helix has travelled one rise,
        // step the sequence along and turn the group by one twist to match.
        const steps = Math.floor(travel / RISE);
        const newFirst = steps - PADDING;
        helix.position.y = travel - steps * RISE + PADDING * RISE;
        helix.rotation.y = (spin - steps * TWIST) % (2 * Math.PI);
        const shifted = newFirst !== firstIndex;
        firstIndex = newFirst;

        hovered = findHovered();
        if (hovered !== null && !heats.has(hovered)) heats.set(hovered, 0);

        const changed = [];
        for (const [index, heat] of heats) {
            const target = index === hovered ? 1 : 0;
            let next = heat + (target - heat) * ease;
            if (target === 0 && next < 0.004) next = 0;
            if (next === 0) heats.delete(index);
            else heats.set(index, next);
            changed.push([index, next]);
        }

        if (shifted) {
            for (let slot = 0; slot < count; slot++) {
                const index = firstIndex + slot;
                placePair(slot, index, heats.get(index) || 0);
            }
        } else {
            for (const [index, heat] of changed) {
                const slot = index - firstIndex;
                if (slot >= 0 && slot < count) placePair(slot, index, heat);
            }
        }
        if (shifted || changed.length) {
            [meshes.purine, meshes.pyrimidine, meshes.bonds, meshes.struts].forEach((mesh) => {
                mesh.instanceMatrix.needsUpdate = true;
                if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
            });
        }
        updateLabels();
    }

    function resize() {
        const width = container.clientWidth;
        const newHeight = container.clientHeight;
        if (!width || !newHeight) return; // hidden on small screens
        height = newHeight;
        renderer.setSize(width, height);
        camera.right = width;
        camera.bottom = -height;
        camera.updateProjectionMatrix();
        const needed = Math.ceil(height / RISE) + PADDING * 2;
        if (needed !== count) {
            count = needed;
            build();
            firstIndex = null; // place every pair again
        }
    }

    function trackPointer(event) {
        const box = container.getBoundingClientRect();
        const covered = event.target instanceof Element && event.target.closest('.fasta-header');
        pointer = covered ? null : { x: event.clientX - box.left, y: event.clientY - box.top };
    }

    // The container ignores the pointer so it can never block the page
    window.addEventListener('pointermove', trackPointer, { passive: true });
    window.addEventListener('pointerdown', trackPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { pointer = null; });
    window.addEventListener('resize', resize);
    resize();

    let last = null;
    renderer.setAnimationLoop((now) => {
        const delta = last === null ? 0 : Math.min((now - last) / 1000, 0.1);
        last = now;
        if (!count || !container.clientWidth) return;
        update(delta);
        renderer.render(scene, camera);
    });
}

const container = document.querySelector('.dna-container');
if (container) {
    const readout = createFastaFooter();
    const wideEnough = window.matchMedia(`(min-width: ${CONFIG.hiddenBelow}px)`);

    // Phones never show the helix, so they never download three.js
    const start = async () => {
        if (!wideEnough.matches) return;
        wideEnough.removeEventListener('change', start);
        try {
            const THREE = await import('./vendor/three.module.min.js');
            createHelix(THREE, container, readout);
        } catch (error) {
            console.warn('DNA helix could not start:', error);
        }
    };
    wideEnough.addEventListener('change', start);
    start();
}
