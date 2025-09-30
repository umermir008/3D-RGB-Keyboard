/**
 * Three.js 3D Keyboard Implementation
 * Creates a full-viewport interactive 3D keyboard with RGB lighting effects
 * 
 * NOTE: This creates a keyboard using box geometries as keys.
 * To replace with a Blender .glb export later:
 * 1. Uncomment the GLTFLoader/DRACOLoader imports
 * 2. Replace the createKeyboard() function with loader.load()
 * 3. Maintain the same mouse controls and hover effects
 * 
 * Suggested Blender export settings:
 * - Format: .glb
 * - Apply transforms: Scale, Rotation, Location
 * - Enable Draco compression for smaller file size
 * - Include materials and textures
 */

class KeyboardScene {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.keyboard = null;
        this.keys = [];
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredKey = null;
        this.isDragging = false;
        this.isZooming = false;
        this.mousePosition = { x: 0, y: 0 };
        this.lastMousePosition = { x: 0, y: 0 };
        this.rotationSpeed = 0.005;
        this.autoRotation = true;
        this.autoRotationSpeed = 0.002;
        this.dynamicLighting = true;
        this.zoomLevel = 1;
        this.minZoom = 0.5;
        this.maxZoom = 2.0;
        
        // RGB color cycle for keys
        this.rgbColors = [
            new THREE.Color(0xff0080), // Pink
            new THREE.Color(0x00d4ff), // Blue
            new THREE.Color(0x00ff88), // Green
            new THREE.Color(0x8000ff)  // Purple
        ];
        this.colorIndex = 0;
        this.colorCycleSpeed = 0.001;
        
        this.init();
    }

    init() {
        const container = document.getElementById('canvas-container');
        if (!container) return;

        // Check for mobile devices
        if (this.isMobile()) {
            this.showFallback();
            return;
        }

        // Initialize Three.js components
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLighting();
        this.createKeyboard();
        this.setupEventListeners();
        this.animate();
        
        // Hide loading screen
        this.hideLoadingScreen();
    }

    isMobile() {
        return window.innerWidth <= 768 || 
               /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    showFallback() {
        const loadingScreen = document.getElementById('loading-screen');
        const fallbackContainer = document.getElementById('fallback-container');
        
        if (loadingScreen) loadingScreen.style.display = 'none';
        if (fallbackContainer) fallbackContainer.classList.remove('hidden');
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = null;
        this.scene.fog = new THREE.Fog(0x000000, 15, 30);
    }

    setupCamera() {
        const container = document.getElementById('canvas-container');
        const aspect = container.clientWidth / container.clientHeight;
        
        this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
        this.camera.position.set(0, 2, 8);
        this.camera.lookAt(0, 0, 0);
    }

    setupRenderer() {
        const container = document.getElementById('canvas-container');
        const canvas = document.getElementById('three-canvas');
        
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: canvas,
            antialias: true, 
            alpha: true 
        });
        
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.8);
        this.scene.add(ambientLight);

        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 10, 7);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // RGB accent lights
        const pinkLight = new THREE.PointLight(0xff0080, 0.7, 20);
        pinkLight.position.set(-5, 3, 5);
        this.scene.add(pinkLight);

        const blueLight = new THREE.PointLight(0x00d4ff, 0.7, 20);
        blueLight.position.set(5, 3, 5);
        this.scene.add(blueLight);

        const greenLight = new THREE.PointLight(0x00ff88, 0.5, 15);
        greenLight.position.set(0, -3, 5);
        this.scene.add(greenLight);

        // Dynamic lighting group
        this.dynamicLights = new THREE.Group();
        this.scene.add(this.dynamicLights);
    }

    createKeyboard() {
        this.keyboard = new THREE.Group();
        
        // Keyboard base
        const baseGeometry = new THREE.BoxGeometry(16, 1, 6);
        const baseMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x222222,
            metalness: 0.3,
            roughness: 0.4
        });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = -0.5;
        base.receiveShadow = true;
        this.keyboard.add(base);

        // Create keys layout
        this.createKeys();

        this.scene.add(this.keyboard);
    }

    createKeys() {
        // Standard key geometry
        const keyGeometry = new THREE.BoxGeometry(0.9, 0.3, 0.9);
        
        // Create different key materials
        const keyMaterials = [
            new THREE.MeshStandardMaterial({ 
                color: 0x333333,
                metalness: 0.2,
                roughness: 0.3
            }),
            new THREE.MeshStandardMaterial({ 
                color: 0x444444,
                metalness: 0.2,
                roughness: 0.3
            }),
            new THREE.MeshStandardMaterial({ 
                color: 0x2a2a2a,
                metalness: 0.2,
                roughness: 0.3
            })
        ];

        // Keyboard layout (QWERTY-style)
        const rows = [
            { keys: 14, y: 2.5, startX: -7.5, spacing: 1.1 }, // Function row
            { keys: 14, y: 1.5, startX: -7.5, spacing: 1.1 }, // Number row
            { keys: 14, y: 0.5, startX: -7.5, spacing: 1.1 }, // Top letter row
            { keys: 13, y: -0.5, startX: -7, spacing: 1.1 },  // Home letter row
            { keys: 12, y: -1.5, startX: -6.5, spacing: 1.1 }, // Bottom letter row
            { keys: 11, y: -2.5, startX: -6, spacing: 1.1 }   // Space bar row
        ];

        rows.forEach((row, rowIndex) => {
            for (let i = 0; i < row.keys; i++) {
                const keyMaterial = keyMaterials[Math.floor(Math.random() * keyMaterials.length)].clone();
                const key = new THREE.Mesh(keyGeometry, keyMaterial);
                
                key.position.x = row.startX + i * row.spacing;
                key.position.y = row.y;
                key.position.z = 0;
                
                key.castShadow = true;
                key.receiveShadow = true;
                
                // Store original material for hover effects
                key.userData = {
                    originalMaterial: keyMaterial,
                    originalY: row.y,
                    isHovered: false,
                    emissiveColor: this.rgbColors[Math.floor(Math.random() * this.rgbColors.length)]
                };
                
                this.keys.push(key);
                this.keyboard.add(key);
            }
        });

        // Add special keys (space bar, enter, etc.)
        this.createSpecialKeys();
    }

    createSpecialKeys() {
        // Space bar
        const spaceGeometry = new THREE.BoxGeometry(5, 0.3, 0.9);
        const spaceMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x444444,
            metalness: 0.2,
            roughness: 0.3
        });
        const spaceBar = new THREE.Mesh(spaceGeometry, spaceMaterial);
        spaceBar.position.set(0, -2.5, 0);
        spaceBar.castShadow = true;
        spaceBar.receiveShadow = true;
        spaceBar.userData = {
            originalMaterial: spaceMaterial,
            originalY: -2.5,
            isHovered: false,
            emissiveColor: this.rgbColors[0]
        };
        this.keys.push(spaceBar);
        this.keyboard.add(spaceBar);

        // Enter key
        const enterGeometry = new THREE.BoxGeometry(2, 0.3, 0.9);
        const enterMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x3a3a3a,
            metalness: 0.2,
            roughness: 0.3
        });
        const enterKey = new THREE.Mesh(enterGeometry, enterMaterial);
        enterKey.position.set(7, -1.5, 0);
        enterKey.castShadow = true;
        enterKey.receiveShadow = true;
        enterKey.userData = {
            originalMaterial: enterMaterial,
            originalY: -1.5,
            isHovered: false,
            emissiveColor: this.rgbColors[1]
        };
        this.keys.push(enterKey);
        this.keyboard.add(enterKey);
    }

    setupEventListeners() {
        const canvas = this.renderer.domElement;
        
        // Mouse move for hover effects
        canvas.addEventListener('mousemove', (event) => this.onMouseMove(event));
        
        // Mouse controls for rotation
        canvas.addEventListener('mousedown', (event) => this.onMouseDown(event));
        canvas.addEventListener('mousemove', (event) => this.onMouseDrag(event));
        canvas.addEventListener('mouseup', () => this.onMouseUp());
        canvas.addEventListener('mouseleave', () => this.onMouseUp());
        
        // Mouse wheel for zoom
        canvas.addEventListener('wheel', (event) => this.onMouseWheel(event));
        
        // Touch events for mobile
        canvas.addEventListener('touchstart', (event) => this.onTouchStart(event));
        canvas.addEventListener('touchmove', (event) => this.onTouchMove(event));
        canvas.addEventListener('touchend', () => this.onTouchEnd());
        
        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Keyboard accessibility
        document.addEventListener('keydown', (event) => this.onKeyDown(event));
    }

    onMouseMove(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        this.checkHover();
    }

    checkHover() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.keys);

        // Reset previous hovered key
        if (this.hoveredKey && this.hoveredKey !== (intersects[0] ? intersects[0].object : null)) {
            this.resetKeyHover(this.hoveredKey);
        }

        // Set new hovered key
        if (intersects.length > 0) {
            const key = intersects[0].object;
            if (key !== this.hoveredKey) {
                this.setKeyHover(key);
                this.hoveredKey = key;
            }
        } else {
            this.hoveredKey = null;
        }
    }

    setKeyHover(key) {
        if (key.userData.isHovered) return;
        
        key.userData.isHovered = true;
        
        // Create glowing material
        const glowMaterial = key.userData.originalMaterial.clone();
        glowMaterial.emissive = key.userData.emissiveColor;
        glowMaterial.emissiveIntensity = 0.5;
        
        key.material = glowMaterial;
        
        // Animate scale and position
        gsap.to(key.scale, { 
            x: 1.1, 
            y: 1.2, 
            z: 1.1, 
            duration: 0.2, 
            ease: "power2.out" 
        });
        
        gsap.to(key.position, { 
            y: key.userData.originalY + 0.1, 
            duration: 0.2, 
            ease: "power2.out" 
        });
    }

    resetKeyHover(key) {
        if (!key.userData.isHovered) return;
        
        key.userData.isHovered = false;
        key.material = key.userData.originalMaterial;
        
        // Animate back to original
        gsap.to(key.scale, { 
            x: 1, 
            y: 1, 
            z: 1, 
            duration: 0.2, 
            ease: "power2.out" 
        });
        
        gsap.to(key.position, { 
            y: key.userData.originalY, 
            duration: 0.2, 
            ease: "power2.out" 
        });
    }

    onMouseDown(event) {
        this.isDragging = true;
        this.autoRotation = false;
        this.lastMousePosition.x = event.clientX;
        this.lastMousePosition.y = event.clientY;
        this.renderer.domElement.style.cursor = 'grabbing';
    }

    onMouseDrag(event) {
        if (!this.isDragging) return;

        const deltaX = event.clientX - this.lastMousePosition.x;
        const deltaY = event.clientY - this.lastMousePosition.y;

        this.keyboard.rotation.y += deltaX * 0.01;
        this.keyboard.rotation.x += deltaY * 0.01;

        // Limit vertical rotation
        this.keyboard.rotation.x = Math.max(-Math.PI / 6, Math.min(Math.PI / 6, this.keyboard.rotation.x));

        this.lastMousePosition.x = event.clientX;
        this.lastMousePosition.y = event.clientY;
    }

    onMouseUp() {
        this.isDragging = false;
        this.renderer.domElement.style.cursor = 'grab';
    }

    onMouseWheel(event) {
        event.preventDefault();
        
        // Zoom in/out
        this.zoomLevel += event.deltaY * -0.001;
        this.zoomLevel = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoomLevel));
        
        this.camera.position.z = 8 / this.zoomLevel;
    }

    // Touch events for mobile compatibility
    onTouchStart(event) {
        if (event.touches.length === 1) {
            this.isDragging = true;
            this.autoRotation = false;
            const touch = event.touches[0];
            this.lastMousePosition.x = touch.clientX;
            this.lastMousePosition.y = touch.clientY;
        } else if (event.touches.length === 2) {
            // Pinch to zoom
            this.isZooming = true;
            const touch1 = event.touches[0];
            const touch2 = event.touches[1];
            this.initialPinchDistance = Math.sqrt(
                Math.pow(touch2.clientX - touch1.clientX, 2) +
                Math.pow(touch2.clientY - touch1.clientY, 2)
            );
        }
    }

    onTouchMove(event) {
        if (event.touches.length === 1 && this.isDragging) {
            event.preventDefault();
            const touch = event.touches[0];
            const deltaX = touch.clientX - this.lastMousePosition.x;
            const deltaY = touch.clientY - this.lastMousePosition.y;

            this.keyboard.rotation.y += deltaX * 0.01;
            this.keyboard.rotation.x += deltaY * 0.01;

            this.keyboard.rotation.x = Math.max(-Math.PI / 6, Math.min(Math.PI / 6, this.keyboard.rotation.x));

            this.lastMousePosition.x = touch.clientX;
            this.lastMousePosition.y = touch.clientY;
        } else if (event.touches.length === 2 && this.isZooming) {
            // Pinch zoom
            event.preventDefault();
            const touch1 = event.touches[0];
            const touch2 = event.touches[1];
            const currentPinchDistance = Math.sqrt(
                Math.pow(touch2.clientX - touch1.clientX, 2) +
                Math.pow(touch2.clientY - touch1.clientY, 2)
            );
            
            const delta = currentPinchDistance - this.initialPinchDistance;
            this.zoomLevel += delta * 0.005;
            this.zoomLevel = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoomLevel));
            
            this.camera.position.z = 8 / this.zoomLevel;
            
            this.initialPinchDistance = currentPinchDistance;
        }
    }

    onTouchEnd() {
        this.isDragging = false;
        this.isZooming = false;
    }

    onKeyDown(event) {
        // Keyboard accessibility controls
        switch(event.key) {
            case ' ':
                // Spacebar to toggle auto-rotation
                this.toggleAutoRotation();
                break;
            case 'r':
            case 'R':
                // R key to reset view
                this.resetView();
                break;
            case 'l':
            case 'L':
                // L key to toggle lighting
                this.toggleLighting();
                break;
        }
    }

    onWindowResize() {
        const container = document.getElementById('canvas-container');
        if (!container || !this.camera || !this.renderer) return;

        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }

    // Public methods for UI controls
    toggleAutoRotation() {
        this.autoRotation = !this.autoRotation;
        
        // Update UI button state
        const button = document.getElementById('auto-rotate-toggle');
        if (button) {
            if (this.autoRotation) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        }
    }

    toggleLighting() {
        this.dynamicLighting = !this.dynamicLighting;
        
        // Update UI button state
        const button = document.getElementById('lighting-toggle');
        if (button) {
            if (this.dynamicLighting) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        }
    }

    resetView() {
        gsap.to(this.keyboard.rotation, {
            x: 0,
            y: 0,
            z: 0,
            duration: 1,
            ease: "power2.out"
        });
        
        gsap.to(this.camera.position, {
            x: 0,
            y: 2,
            z: 8,
            duration: 1,
            ease: "power2.out"
        });
        
        this.zoomLevel = 1;
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Auto rotation when not dragging
        if (this.autoRotation && this.keyboard) {
            this.keyboard.rotation.y += this.autoRotationSpeed;
        }

        // Subtle floating animation
        if (this.keyboard) {
            this.keyboard.position.y = Math.sin(Date.now() * 0.001) * 0.05;
        }

        // Dynamic RGB lighting effects
        if (this.dynamicLighting) {
            this.updateRGBEffects();
        }

        this.renderer.render(this.scene, this.camera);
    }

    updateRGBEffects() {
        // Cycle through RGB colors for keys
        const time = Date.now() * 0.001;
        
        this.keys.forEach((key, index) => {
            if (key.material.emissive) {
                // Create a pulsing effect
                const pulse = Math.sin(time * 2 + index * 0.1) * 0.3 + 0.3;
                key.material.emissiveIntensity = pulse;
                
                // Slowly cycle through colors
                if (key.userData.isHovered) return;
                
                // Create a color wave effect
                const colorIndex = Math.floor((time * 0.5 + index * 0.05) % this.rgbColors.length);
                const nextColorIndex = (colorIndex + 1) % this.rgbColors.length;
                const blend = (time * 0.5 + index * 0.05) % 1;
                
                const currentColor = this.rgbColors[colorIndex];
                const nextColor = this.rgbColors[nextColorIndex];
                
                key.material.emissive.lerpColors(currentColor, nextColor, blend);
            }
        });
    }

    dispose() {
        if (this.renderer) {
            this.renderer.dispose();
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Three.js keyboard scene
    window.keyboardScene = new KeyboardScene();
});

// Handle page visibility change to optimize performance
document.addEventListener('visibilitychange', () => {
    if (window.keyboardScene) {
        if (document.hidden) {
            window.keyboardScene.autoRotation = false;
        } else {
            // Respect reduced motion preference
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!prefersReducedMotion) {
                window.keyboardScene.autoRotation = true;
            }
        }
    }
});