(function() {
    'use strict';

    /* ============================================================
       VM-Nábytek — Three.js Hero
       Low-poly terrain, floating triangles, dust particles
       ============================================================ */

    var canvas = document.getElementById('hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    // --- Setup ---
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 0, 0);

    var renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // --- Colors ---
    var mandarin = new THREE.Color(0xFF8C00);
    var mandarinLight = new THREE.Color(0xFFA500);
    var charcoal = new THREE.Color(0x2F2F2F);

    // --- Lighting ---
    var ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    var directionalLight = new THREE.DirectionalLight(0xFFAA66, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    var pointLight = new THREE.PointLight(0xFF8C00, 0.5, 20);
    pointLight.position.set(-3, 3, 2);
    scene.add(pointLight);

    // --- Low-poly terrain ---
    var terrainGeometry = new THREE.PlaneGeometry(16, 10, 32, 20);
    terrainGeometry.rotateX(-Math.PI / 2.5);

    var positions = terrainGeometry.attributes.position;
    var terrainOffsets = [];
    for (var i = 0; i < positions.count; i++) {
        var offset = (Math.random() - 0.5) * 0.5;
        positions.setY(i, positions.getY(i) + offset);
        terrainOffsets.push({
            original: positions.getY(i),
            speed: 0.3 + Math.random() * 0.5,
            amplitude: 0.05 + Math.random() * 0.1,
            phase: Math.random() * Math.PI * 2
        });
    }
    terrainGeometry.computeVertexNormals();

    var terrainMaterial = new THREE.MeshPhongMaterial({
        color: charcoal,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
    });

    var terrain = new THREE.Mesh(terrainGeometry, terrainMaterial);
    terrain.position.y = -1.5;
    scene.add(terrain);

    // --- Floating triangles ---
    var triangles = [];
    var triangleCount = 18;

    for (var t = 0; t < triangleCount; t++) {
        var size = 0.1 + Math.random() * 0.25;
        var triGeom = new THREE.BufferGeometry();
        var vertices = new Float32Array([
            0, size, 0,
            -size * 0.7, -size * 0.4, 0,
            size * 0.7, -size * 0.4, 0
        ]);
        triGeom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        triGeom.computeVertexNormals();

        var triColor = new THREE.Color().lerpColors(mandarin, mandarinLight, Math.random());
        var triMat = new THREE.MeshPhongMaterial({
            color: triColor,
            transparent: true,
            opacity: 0.15 + Math.random() * 0.35,
            side: THREE.DoubleSide,
            emissive: triColor,
            emissiveIntensity: 0.15
        });

        var triMesh = new THREE.Mesh(triGeom, triMat);
        triMesh.position.set(
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 4 + 1,
            (Math.random() - 0.5) * 6
        );
        triMesh.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );

        scene.add(triMesh);
        triangles.push({
            mesh: triMesh,
            rotSpeed: { x: 0.002 + Math.random() * 0.008, y: 0.003 + Math.random() * 0.008, z: 0.001 + Math.random() * 0.005 },
            floatSpeed: 0.3 + Math.random() * 0.6,
            floatAmplitude: 0.15 + Math.random() * 0.3,
            originalY: triMesh.position.y,
            phase: Math.random() * Math.PI * 2
        });
    }

    // --- Dust particles ---
    var particleCount = 200;
    var particleGeometry = new THREE.BufferGeometry();
    var particlePositions = new Float32Array(particleCount * 3);
    var particleSpeeds = [];

    for (var p = 0; p < particleCount; p++) {
        particlePositions[p * 3] = (Math.random() - 0.5) * 14;
        particlePositions[p * 3 + 1] = Math.random() * 6 - 1;
        particlePositions[p * 3 + 2] = (Math.random() - 0.5) * 8;
        particleSpeeds.push({
            x: (Math.random() - 0.5) * 0.003,
            y: 0.001 + Math.random() * 0.004,
            z: (Math.random() - 0.5) * 0.003
        });
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    var particleMaterial = new THREE.PointsMaterial({
        color: 0xFFAA66,
        size: 0.03,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending
    });

    var particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // --- Mouse parallax ---
    var mouse = { x: 0, y: 0 };
    var targetRotation = { x: 0, y: 0 };

    document.addEventListener('mousemove', function(e) {
        mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    // --- Animation loop ---
    var clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        var time = clock.getElapsedTime();

        // Terrain breathing
        var terrainPos = terrain.geometry.attributes.position;
        for (var i = 0; i < terrainPos.count; i++) {
            var o = terrainOffsets[i];
            terrainPos.setY(i, o.original + Math.sin(time * o.speed + o.phase) * o.amplitude);
        }
        terrainPos.needsUpdate = true;

        // Floating triangles
        for (var j = 0; j < triangles.length; j++) {
            var tri = triangles[j];
            tri.mesh.rotation.x += tri.rotSpeed.x;
            tri.mesh.rotation.y += tri.rotSpeed.y;
            tri.mesh.rotation.z += tri.rotSpeed.z;
            tri.mesh.position.y = tri.originalY + Math.sin(time * tri.floatSpeed + tri.phase) * tri.floatAmplitude;
        }

        // Dust particles
        var pPositions = particles.geometry.attributes.position;
        for (var k = 0; k < particleCount; k++) {
            var idx = k * 3;
            pPositions.array[idx] += particleSpeeds[k].x;
            pPositions.array[idx + 1] += particleSpeeds[k].y;
            pPositions.array[idx + 2] += particleSpeeds[k].z;

            // Reset particles that float too high
            if (pPositions.array[idx + 1] > 5) {
                pPositions.array[idx] = (Math.random() - 0.5) * 14;
                pPositions.array[idx + 1] = -1;
                pPositions.array[idx + 2] = (Math.random() - 0.5) * 8;
            }
        }
        pPositions.needsUpdate = true;

        // Mouse parallax
        targetRotation.x = mouse.y * 0.05;
        targetRotation.y = mouse.x * 0.05;
        scene.rotation.x += (targetRotation.x - scene.rotation.x) * 0.03;
        scene.rotation.y += (targetRotation.y - scene.rotation.y) * 0.03;

        // Subtle point light movement
        pointLight.position.x = Math.sin(time * 0.5) * 4;
        pointLight.position.z = Math.cos(time * 0.3) * 3;

        renderer.render(scene, camera);
    }

    animate();

    // --- Resize ---
    function onResize() {
        var parent = canvas.parentElement;
        if (!parent) return;
        var w = parent.clientWidth;
        var h = parent.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }

    window.addEventListener('resize', onResize, { passive: true });

    // Cleanup on page hide
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            renderer.setAnimationLoop(null);
        }
    });

})();
