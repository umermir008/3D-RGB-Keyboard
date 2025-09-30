/**
 * Main JavaScript file for Full-Viewport 3D RGB Keyboard Showcase
 * Handles UI interactions, GSAP animations, and control panel functionality
 */

class KeyboardShowcase {
    constructor() {
        this.init();
    }

    init() {
        // Wait for DOM to be ready
        document.addEventListener('DOMContentLoaded', () => {
            this.setupUIControls();
            this.setupAccessibility();
            this.setupEventListeners();
            this.setupParallaxBackground();
            this.checkReducedMotion();
        });
    }

    setupUIControls() {
        // Auto-rotate toggle
        const autoRotateToggle = document.getElementById('auto-rotate-toggle');
        if (autoRotateToggle) {
            autoRotateToggle.addEventListener('click', () => {
                if (window.keyboardScene) {
                    window.keyboardScene.toggleAutoRotation();
                }
            });
        }

        // Lighting toggle
        const lightingToggle = document.getElementById('lighting-toggle');
        if (lightingToggle) {
            lightingToggle.addEventListener('click', () => {
                if (window.keyboardScene) {
                    window.keyboardScene.toggleLighting();
                }
            });
        }

        // Reset view
        const resetView = document.getElementById('reset-view');
        if (resetView) {
            resetView.addEventListener('click', () => {
                if (window.keyboardScene) {
                    window.keyboardScene.resetView();
                }
            });
        }

        // CTA button
        const ctaButton = document.getElementById('cta-button');
        if (ctaButton) {
            ctaButton.addEventListener('click', () => {
                this.animateCTA();
            });
        }

        // Mobile 3D toggle
        const view3DToggle = document.getElementById('view-3d-toggle');
        if (view3DToggle) {
            view3DToggle.addEventListener('click', () => {
                this.attempt3DView();
            });
        }
    }

    setupAccessibility() {
        // Keyboard navigation for control buttons
        const controlButtons = document.querySelectorAll('.control-btn');
        let currentIndex = 0;

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Tab') {
                // Handle tab navigation through control buttons
                return;
            }
        });

        // Add focus indicators for accessibility
        controlButtons.forEach(button => {
            button.addEventListener('focus', () => {
                button.style.boxShadow = '0 0 0 3px #00d4ff';
            });

            button.addEventListener('blur', () => {
                button.style.boxShadow = '';
            });
        });
    }

    setupEventListeners() {
        // Handle window resize
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Handle scroll for parallax effect
        window.addEventListener('scroll', () => {
            this.handleScroll();
        });
    }

    setupParallaxBackground() {
        // Create starfield background
        const background = document.getElementById('background-stars');
        if (background) {
            // Add more stars for depth
            for (let i = 0; i < 100; i++) {
                const star = document.createElement('div');
                star.style.position = 'absolute';
                star.style.width = `${Math.random() * 3}px`;
                star.style.height = star.style.width;
                star.style.backgroundColor = 'white';
                star.style.borderRadius = '50%';
                star.style.top = `${Math.random() * 100}%`;
                star.style.left = `${Math.random() * 100}%`;
                star.style.opacity = Math.random() * 0.8 + 0.2;
                star.style.animation = `twinkle ${Math.random() * 5 + 3}s infinite`;
                background.appendChild(star);
            }

            // Add CSS for twinkling animation
            const style = document.createElement('style');
            style.textContent = `
                @keyframes twinkle {
                    0%, 100% { opacity: 0.2; }
                    50% { opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    checkReducedMotion() {
        // Check for reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (prefersReducedMotion) {
            // Disable auto-rotation by default
            if (window.keyboardScene) {
                window.keyboardScene.autoRotation = false;
                const autoRotateToggle = document.getElementById('auto-rotate-toggle');
                if (autoRotateToggle) {
                    autoRotateToggle.classList.remove('active');
                }
            }
            
            // Add reduced motion class to body
            document.body.classList.add('reduced-motion');
        }
    }

    animateCTA() {
        const ctaButton = document.getElementById('cta-button');
        if (ctaButton) {
            // Button press animation
            gsap.to(ctaButton, {
                scale: 0.95,
                duration: 0.1,
                yoyo: true,
                repeat: 1,
                onComplete: () => {
                    // Show success message or navigate
                    this.showNotification('Customization panel opening...');
                }
            });
        }
    }

    showNotification(message) {
        // Create a temporary notification
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.bottom = '100px';
        notification.style.left = '50%';
        notification.style.transform = 'translateX(-50%)';
        notification.style.backgroundColor = '#00d4ff';
        notification.style.color = '#000';
        notification.style.padding = '12px 24px';
        notification.style.borderRadius = '30px';
        notification.style.zIndex = '1000';
        notification.style.fontWeight = 'bold';
        notification.style.boxShadow = '0 4px 20px rgba(0, 212, 255, 0.4)';
        
        document.body.appendChild(notification);
        
        // Animate in
        gsap.fromTo(notification, 
            { opacity: 0, y: 20 },
            { 
                opacity: 1, 
                y: 0, 
                duration: 0.3,
                onComplete: () => {
                    // Auto remove after delay
                    setTimeout(() => {
                        gsap.to(notification, {
                            opacity: 0,
                            y: 20,
                            duration: 0.3,
                            onComplete: () => {
                                document.body.removeChild(notification);
                            }
                        });
                    }, 2000);
                }
            }
        );
    }

    attempt3DView() {
        // Try to initialize 3D view on mobile
        const fallbackContainer = document.getElementById('fallback-container');
        const canvasContainer = document.getElementById('canvas-container');
        
        if (fallbackContainer && canvasContainer) {
            // Hide fallback and show canvas
            fallbackContainer.classList.add('hidden');
            canvasContainer.classList.remove('hidden');
            
            // Initialize Three.js if not already done
            if (!window.keyboardScene) {
                // Show loading screen again
                const loadingScreen = document.getElementById('loading-screen');
                if (loadingScreen) {
                    loadingScreen.style.display = 'flex';
                    loadingScreen.classList.remove('fade-out');
                }
                
                // Load Three.js dynamically if needed
                this.loadThreeJS();
            }
        }
    }

    loadThreeJS() {
        // This would dynamically load Three.js if needed
        // For now, we assume it's already loaded
        setTimeout(() => {
            if (!window.keyboardScene) {
                window.keyboardScene = new KeyboardScene();
            }
        }, 1000);
    }

    handleResize() {
        // Handle window resize events
        if (window.keyboardScene) {
            window.keyboardScene.onWindowResize();
        }
    }

    handleScroll() {
        // Handle scroll events for parallax effects
        const scrollPosition = window.scrollY;
        const background = document.getElementById('background-stars');
        
        if (background) {
            // Parallax effect for background
            background.style.transform = `translateY(${scrollPosition * 0.5}px)`;
        }
    }

    // Utility methods
    isMobile() {
        return window.innerWidth <= 768;
    }

    // Performance optimization
    optimizeForDevice() {
        if (this.isMobile()) {
            // Reduce animation complexity on mobile
            if (window.keyboardScene) {
                window.keyboardScene.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
            }
        }
    }
}

// Initialize the application
const app = new KeyboardShowcase();

// Global functions for UI controls
window.toggleAutoRotation = function() {
    if (window.keyboardScene) {
        window.keyboardScene.toggleAutoRotation();
    }
};

window.toggleLighting = function() {
    if (window.keyboardScene) {
        window.keyboardScene.toggleLighting();
    }
};

window.resetView = function() {
    if (window.keyboardScene) {
        window.keyboardScene.resetView();
    }
};

// Handle page visibility for performance
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause non-essential animations
        document.body.classList.add('page-hidden');
    } else {
        // Resume animations
        document.body.classList.remove('page-hidden');
    }
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KeyboardShowcase;
}