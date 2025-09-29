   let scene, camera, renderer;
        let sun, planets = [], spaceships = [], asteroids = [];
        let mouseX = 0, mouseY = 0;
        let time = 0;
        let stats = { planets: 0, ships: 0, particles: 0 };
        
        function init() {
            // Initialize scene
            scene = new THREE.Scene();
            
            // Setup camera
            camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
            camera.position.set(0, 50, 100);
            
            // Setup renderer
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            document.body.appendChild(renderer.domElement);
            
            // Create starfield background
            createStarfield();
            
            // Create the sun
            createSun();
            
            // Create planets
            createPlanets();
            
            // Create spaceships
            createSpaceships();
            
            // Create asteroid belt
            createAsteroidBelt();
            
            // Create comets
            createComets();
            
            // Create space station
            createSpaceStation();
            
            // Add nebula effect
            createNebula();
            
            // Event listeners
            document.addEventListener('mousemove', onMouseMove);
            window.addEventListener('resize', onWindowResize);
            document.addEventListener('wheel', onMouseWheel);
            
            updateStats();
            animate();
        }
        
        function createStarfield() {
            const starsGeometry = new THREE.BufferGeometry();
            const starsMaterial = new THREE.PointsMaterial({
                color: 0xffffff,
                size: 0.7,
                transparent: true
            });
            
            const starsVertices = [];
            for (let i = 0; i < 15000; i++) {
                const x = (Math.random() - 0.5) * 2000;
                const y = (Math.random() - 0.5) * 2000;
                const z = (Math.random() - 0.5) * 2000;
                starsVertices.push(x, y, z);
            }
            
            starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
            const starField = new THREE.Points(starsGeometry, starsMaterial);
            scene.add(starField);
            
            stats.particles += 15000;
        }
        
        function createSun() {
            const sunGeometry = new THREE.SphereGeometry(8, 32, 32);
            const sunMaterial = new THREE.MeshBasicMaterial({
                color: 0xffaa00,
                emissive: 0xffaa00,
                emissiveIntensity: 2
            });
            sun = new THREE.Mesh(sunGeometry, sunMaterial);
            scene.add(sun);
            
            // Sun glow effect
            const glowGeometry = new THREE.SphereGeometry(12, 32, 32);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0xffaa00,
                transparent: true,
                opacity: 0.2,
                side: THREE.BackSide
            });
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            sun.add(glow);
            
            // Sun light
            const sunLight = new THREE.PointLight(0xffaa00, 2, 300);
            sun.add(sunLight);
        }
        
        function createPlanets() {
            const planetData = [
                { distance: 20, size: 2, color: 0x8b7355, speed: 0.02, name: 'Mercury' },
                { distance: 30, size: 3.5, color: 0xffd700, speed: 0.015, name: 'Venus' },
                { distance: 45, size: 4, color: 0x4169e1, speed: 0.01, name: 'Earth', rings: false, moons: 1 },
                { distance: 60, size: 3, color: 0xff4500, speed: 0.008, name: 'Mars' },
                { distance: 90, size: 10, color: 0xdaa520, speed: 0.005, name: 'Jupiter', rings: true },
                { distance: 120, size: 8, color: 0xf4a460, speed: 0.004, name: 'Saturn', rings: true },
                { distance: 150, size: 6, color: 0x40e0d0, speed: 0.003, name: 'Uranus' },
                { distance: 180, size: 6, color: 0x4169e1, speed: 0.002, name: 'Neptune' }
            ];
            
            planetData.forEach((data, index) => {
                const planetGroup = new THREE.Group();
                
                // Create planet sphere
                const geometry = new THREE.SphereGeometry(data.size, 32, 32);
                const material = new THREE.MeshPhongMaterial({
                    color: data.color,
                    emissive: data.color,
                    emissiveIntensity: 0.2,
                    shininess: 30
                });
                const planet = new THREE.Mesh(geometry, material);
                planet.castShadow = true;
                planet.receiveShadow = true;
                planetGroup.add(planet);
                
                // Add atmosphere
                const atmosGeometry = new THREE.SphereGeometry(data.size * 1.1, 32, 32);
                const atmosMaterial = new THREE.MeshBasicMaterial({
                    color: data.color,
                    transparent: true,
                    opacity: 0.15,
                    side: THREE.BackSide
                });
                const atmosphere = new THREE.Mesh(atmosGeometry, atmosMaterial);
                planetGroup.add(atmosphere);
                
                // Add rings (for Saturn and Jupiter)
                if (data.rings) {
                    const ringGeometry = new THREE.RingGeometry(data.size * 1.5, data.size * 2.5, 64);
                    const ringMaterial = new THREE.MeshBasicMaterial({
                        color: 0xaaaaaa,
                        side: THREE.DoubleSide,
                        transparent: true,
                        opacity: 0.6
                    });
                    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
                    ring.rotation.x = Math.PI / 2;
                    planetGroup.add(ring);
                }
                
                // Add moons
                if (data.moons) {
                    for (let i = 0; i < data.moons; i++) {
                        const moonGeometry = new THREE.SphereGeometry(data.size * 0.3, 16, 16);
                        const moonMaterial = new THREE.MeshPhongMaterial({ color: 0xcccccc });
                        const moon = new THREE.Mesh(moonGeometry, moonMaterial);
                        moon.position.x = data.size * 3;
                        planetGroup.add(moon);
                    }
                }
                
                // Create orbit line
                const orbitGeometry = new THREE.RingGeometry(data.distance - 0.1, data.distance + 0.1, 128);
                const orbitMaterial = new THREE.MeshBasicMaterial({
                    color: 0x444444,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.3
                });
                const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
                orbit.rotation.x = Math.PI / 2;
                scene.add(orbit);
                
                // Store planet properties
                planetGroup.userData = {
                    distance: data.distance,
                    speed: data.speed,
                    angle: Math.random() * Math.PI * 2,
                    rotationSpeed: Math.random() * 0.02 + 0.01
                };
                
                scene.add(planetGroup);
                planets.push(planetGroup);
                stats.planets++;
            });
        }
        
        function createSpaceships() {
            for (let i = 0; i < 8; i++) {
                const shipGroup = new THREE.Group();
                
                // Ship body
                const bodyGeometry = new THREE.ConeGeometry(1, 4, 4);
                const bodyMaterial = new THREE.MeshPhongMaterial({
                    color: 0x888888,
                    metalness: 0.9,
                    shininess: 100
                });
                const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
                body.rotation.x = Math.PI / 2;
                shipGroup.add(body);
                
                // Wings
                const wingGeometry = new THREE.BoxGeometry(4, 0.2, 1);
                const wingMaterial = new THREE.MeshPhongMaterial({ color: 0x666666 });
                const wing = new THREE.Mesh(wingGeometry, wingMaterial);
                shipGroup.add(wing);
                
                // Engine light
                const engineGeometry = new THREE.SphereGeometry(0.3, 16, 16);
                const engineMaterial = new THREE.MeshBasicMaterial({
                    color: 0x00ffff,
                    emissive: 0x00ffff,
                    emissiveIntensity: 2
                });
                const engine = new THREE.Mesh(engineGeometry, engineMaterial);
                engine.position.z = -2;
                shipGroup.add(engine);
                
                // Particle trail
                const trailGeometry = new THREE.BufferGeometry();
                const trailPositions = [];
                for (let j = 0; j < 20; j++) {
                    trailPositions.push(0, 0, -2 - j * 0.5);
                }
                trailGeometry.setAttribute('position', new THREE.Float32BufferAttribute(trailPositions, 3));
                const trailMaterial = new THREE.PointsMaterial({
                    color: 0x00ffff,
                    size: 0.5,
                    transparent: true,
                    opacity: 0.6
                });
                const trail = new THREE.Points(trailGeometry, trailMaterial);
                shipGroup.add(trail);
                
                shipGroup.userData = {
                    speed: Math.random() * 0.5 + 0.3,
                    orbitRadius: Math.random() * 100 + 50,
                    angle: Math.random() * Math.PI * 2,
                    height: Math.random() * 40 - 20,
                    verticalSpeed: Math.random() * 0.02
                };
                
                scene.add(shipGroup);
                spaceships.push(shipGroup);
                stats.ships++;
            }
        }
        
        function createAsteroidBelt() {
            for (let i = 0; i < 200; i++) {
                const size = Math.random() * 0.5 + 0.2;
                const geometry = new THREE.DodecahedronGeometry(size, 0);
                const material = new THREE.MeshPhongMaterial({
                    color: 0x666666,
                    flatShading: true
                });
                const asteroid = new THREE.Mesh(geometry, material);
                
                const angle = Math.random() * Math.PI * 2;
                const distance = 70 + Math.random() * 20;
                asteroid.position.x = Math.cos(angle) * distance;
                asteroid.position.z = Math.sin(angle) * distance;
                asteroid.position.y = (Math.random() - 0.5) * 10;
                
                asteroid.rotation.x = Math.random() * Math.PI;
                asteroid.rotation.y = Math.random() * Math.PI;
                
                asteroid.userData = {
                    rotationSpeed: (Math.random() - 0.5) * 0.02
                };
                
                scene.add(asteroid);
                asteroids.push(asteroid);
            }
            stats.particles += 200;
        }
        
        function createComets() {
            for (let i = 0; i < 3; i++) {
                const cometGroup = new THREE.Group();
                
                const coreGeometry = new THREE.SphereGeometry(0.8, 16, 16);
                const coreMaterial = new THREE.MeshBasicMaterial({
                    color: 0xaaccff,
                    emissive: 0xaaccff,
                    emissiveIntensity: 1
                });
                const core = new THREE.Mesh(coreGeometry, coreMaterial);
                cometGroup.add(core);
                
                // Comet tail
                const tailGeometry = new THREE.ConeGeometry(2, 20, 8);
                const tailMaterial = new THREE.MeshBasicMaterial({
                    color: 0xaaccff,
                    transparent: true,
                    opacity: 0.3
                });
                const tail = new THREE.Mesh(tailGeometry, tailMaterial);
                tail.rotation.x = Math.PI / 2;
                tail.position.z = -10;
                cometGroup.add(tail);
                
                cometGroup.userData = {
                    speed: Math.random() * 0.8 + 0.5,
                    orbitRadius: Math.random() * 150 + 100,
                    angle: Math.random() * Math.PI * 2,
                    inclination: Math.random() * 0.5
                };
                
                scene.add(cometGroup);
                spaceships.push(cometGroup);
            }
        }
        
        function createSpaceStation() {
            const stationGroup = new THREE.Group();
            
            // Central module
            const centralGeometry = new THREE.CylinderGeometry(3, 3, 2, 8);
            const centralMaterial = new THREE.MeshPhongMaterial({
                color: 0xcccccc,
                metalness: 0.8
            });
            const central = new THREE.Mesh(centralGeometry, centralMaterial);
            stationGroup.add(central);
            
            // Rotating ring
            const ringGeometry = new THREE.TorusGeometry(8, 0.5, 16, 100);
            const ringMaterial = new THREE.MeshPhongMaterial({ color: 0x4169e1 });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            stationGroup.add(ring);
            
            // Antenna modules
            for (let i = 0; i < 4; i++) {
                const moduleGeometry = new THREE.BoxGeometry(1, 4, 1);
                const moduleMaterial = new THREE.MeshPhongMaterial({ color: 0x888888 });
                const module = new THREE.Mesh(moduleGeometry, moduleMaterial);
                const angle = (i / 4) * Math.PI * 2;
                module.position.x = Math.cos(angle) * 5;
                module.position.z = Math.sin(angle) * 5;
                stationGroup.add(module);
            }
            
            stationGroup.position.set(40, 20, -60);
            stationGroup.userData = { rotationSpeed: 0.005 };
            scene.add(stationGroup);
            spaceships.push(stationGroup);
        }
        
        function createNebula() {
            for (let i = 0; i < 5; i++) {
                const geometry = new THREE.SphereGeometry(30, 32, 32);
                const material = new THREE.MeshBasicMaterial({
                    color: [0xff00ff, 0x00ffff, 0xffff00, 0xff0088, 0x00ff88][i],
                    transparent: true,
                    opacity: 0.05,
                    side: THREE.BackSide
                });
                const nebula = new THREE.Mesh(geometry, material);
                nebula.position.set(
                    (Math.random() - 0.5) * 300,
                    (Math.random() - 0.5) * 300,
                    (Math.random() - 0.5) * 300
                );
                scene.add(nebula);
            }
        }
        
        function onMouseMove(event) {
            mouseX = (event.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        }
        
        function onMouseWheel(event) {
            camera.position.z += event.deltaY * 0.1;
            camera.position.z = Math.max(30, Math.min(200, camera.position.z));
        }
        
        function onWindowResize() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }
        
        function updateStats() {
            document.getElementById('planets').textContent = stats.planets;
            document.getElementById('ships').textContent = stats.ships;
            document.getElementById('particles').textContent = stats.particles.toLocaleString();
        }
        
        let lastTime = Date.now();
        let frames = 0;
        
        function animate() {
            requestAnimationFrame(animate);
            time += 0.01;
            frames++;
            
            const currentTime = Date.now();
            if (currentTime - lastTime >= 1000) {
                document.getElementById('fps').textContent = frames;
                frames = 0;
                lastTime = currentTime;
            }
            
            // Sun rotation
            sun.rotation.y += 0.002;
            
            // Planet movements
            planets.forEach(planet => {
                planet.userData.angle += planet.userData.speed;
                planet.position.x = Math.cos(planet.userData.angle) * planet.userData.distance;
                planet.position.z = Math.sin(planet.userData.angle) * planet.userData.distance;
                planet.rotation.y += planet.userData.rotationSpeed;
                
                // Rotate moons
                planet.children.forEach(child => {
                    if (child.geometry && child.geometry.type === 'SphereGeometry' && child !== planet.children[0]) {
                        child.rotation.y += 0.05;
                    }
                });
            });
            
            // Spaceship movements
            spaceships.forEach(ship => {
                if (ship.userData.speed) {
                    ship.userData.angle += ship.userData.speed * 0.01;
                    ship.position.x = Math.cos(ship.userData.angle) * ship.userData.orbitRadius;
                    ship.position.z = Math.sin(ship.userData.angle) * ship.userData.orbitRadius;
                    
                    if (ship.userData.verticalSpeed) {
                        ship.userData.height += Math.sin(time + ship.userData.angle) * ship.userData.verticalSpeed;
                        ship.position.y = ship.userData.height;
                    }
                    
                    const nextX = Math.cos(ship.userData.angle + 0.01) * ship.userData.orbitRadius;
                    const nextZ = Math.sin(ship.userData.angle + 0.01) * ship.userData.orbitRadius;
                    ship.lookAt(nextX, ship.position.y, nextZ);
                }
                
                if (ship.userData.rotationSpeed) {
                    ship.rotation.y += ship.userData.rotationSpeed;
                }
            });
            
            // Asteroid rotation
            asteroids.forEach(asteroid => {
                asteroid.rotation.x += asteroid.userData.rotationSpeed;
                asteroid.rotation.y += asteroid.userData.rotationSpeed * 0.5;
            });
            
            // Dynamic camera movement
            camera.position.x += (mouseX * 30 - camera.position.x) * 0.05;
            camera.position.y += (mouseY * 30 + 50 - camera.position.y) * 0.05;
            camera.lookAt(scene.position);
            
            renderer.render(scene, camera);
        }
        
        init();