// ============================================
// THREE.JS CANVAS ANIMATION SYSTEM
// ============================================

class CanvasAnimation {
    constructor(canvasElement, colorScheme) {
        this.canvas = canvasElement;
        this.colorScheme = colorScheme;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true });
        this.particles = [];

        this.setup();
    }

    setup() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.camera.position.z = 50;

        // Create particles
        this.createParticles(40);

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    createParticles(count) {
        const geometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];

        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 200;
            const y = (Math.random() - 0.5) * 200;
            const z = (Math.random() - 0.5) * 200;

            positions.push(x, y, z);

            // Create gradient colors from colorScheme
            const color = new THREE.Color();
            const colorIndex = Math.floor(Math.random() * this.colorScheme.length);
            color.setHex(this.colorScheme[colorIndex]);
            colors.push(color.r, color.g, color.b);

            // Store particle data
            this.particles.push({
                position: new THREE.Vector3(x, y, z),
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.5,
                    (Math.random() - 0.5) * 0.5,
                    (Math.random() - 0.5) * 0.5
                ),
                color: color
            });
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3));

        const material = new THREE.PointsMaterial({
            size: 0.7,
            vertexColors: true,
            transparent: true,
            sizeAttenuation: true
        });

        this.points = new THREE.Points(geometry, material);
        this.scene.add(this.points);

        // Create floating orbs
        this.createOrbs();
    }

    createOrbs() {
        const orbPositions = [
            { x: 40, y: 40, z: -30, color: 0x6366f1, scale: 15 },
            { x: -50, y: 20, z: -20, color: 0xec4899, scale: 20 },
            { x: 20, y: -40, z: -40, color: 0x06b6d4, scale: 12 }
        ];

        orbPositions.forEach(orb => {
            const geometry = new THREE.IcosahedronGeometry(orb.scale, 4);
            const material = new THREE.MeshPhongMaterial({
                color: orb.color,
                emissive: orb.color,
                emissiveIntensity: 0.5,
                wireframe: false,
                transparent: true,
                opacity: 0.1
            });

            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(orb.x, orb.y, orb.z);
            mesh.userData = { basePos: mesh.position.clone(), speed: Math.random() * 0.01 + 0.005 };

            this.scene.add(mesh);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Update particles
        this.particles.forEach((particle, index) => {
            particle.position.add(particle.velocity);

            // Bounce off boundaries
            if (Math.abs(particle.position.x) > 100) particle.velocity.x *= -1;
            if (Math.abs(particle.position.y) > 100) particle.velocity.y *= -1;
            if (Math.abs(particle.position.z) > 100) particle.velocity.z *= -1;

            const positions = this.points.geometry.attributes.position.array;
            positions[index * 3] = particle.position.x;
            positions[index * 3 + 1] = particle.position.y;
            positions[index * 3 + 2] = particle.position.z;
        });

        this.points.geometry.attributes.position.needsUpdate = true;

        // Animate orbs
        this.scene.children.forEach(child => {
            if (child.userData.basePos) {
                child.position.y = child.userData.basePos.y + Math.sin(Date.now() * child.userData.speed) * 20;
                child.rotation.x += 0.0005;
                child.rotation.y += 0.0008;
            }
        });

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
}

// ============================================
// NAVIGATION & SCROLL BEHAVIOR
// ============================================

function initNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// ============================================
// BACK TO TOP BUTTON
// ============================================

function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ============================================
// INTERSECTION OBSERVER FOR ANIMATIONS
// ============================================

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '20px 20px -100px 20px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe skill progress bars
    document.querySelectorAll('.skill-bar').forEach(bar => {
        observer.observe(bar);
    });
}

// Trigger skill bar animations when in viewport
function initSkillBars() {
    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBar = entry.target.querySelector('.skill-progress');
                const width = progressBar.style.width;
                progressBar.style.width = '0';
                setTimeout(() => {
                    progressBar.style.width = width;
                }, 100);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.skill-bar').forEach(bar => {
        observer.observe(bar);
    });
}

// ============================================
// FORM HANDLING
// ============================================

function initContactForm() {
    const form = document.getElementById('contactForm');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const subject = document.getElementById('subject').value.trim();
            const message = document.getElementById('message').value.trim();

            // Validation
            if (!name || !email || !subject || !message) {
                showNotification('Please fill in all fields', 'error');
                return;
            }

            if (!isValidEmail(email)) {
                showNotification('Please enter a valid email address', 'error');
                return;
            }

            // Simulate form submission
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            setTimeout(() => {
                showNotification('Message sent successfully! I\'ll get back to you soon.', 'success');
                form.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 1500);
        });
    }
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Add styles for notification
    const style = document.createElement('style');
    if (!document.querySelector('style[data-notification]')) {
        style.setAttribute('data-notification', 'true');
        style.textContent = `
            .notification {
                position: fixed;
                top: 2rem;
                right: 2rem;
                padding: 1rem 1.5rem;
                border-radius: 0.5rem;
                font-weight: 600;
                z-index: 10000;
                animation: slideIn 0.3s ease-out;
            }
            .notification.success {
                background: linear-gradient(135deg, #10b981, #059669);
                color: white;
            }
            .notification.error {
                background: linear-gradient(135deg, #ef4444, #dc2626);
                color: white;
            }
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out forwards';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// ============================================
// COUNTER ANIMATION
// ============================================

function animateCounters() {
    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
                const statCount = entry.target.querySelector('.stat-count');
                const finalValue = parseInt(statCount.textContent);

                let currentValue = 0;
                const increment = finalValue / 50;

                const counter = setInterval(() => {
                    currentValue += increment;
                    if (currentValue >= finalValue) {
                        statCount.textContent = finalValue + '+';
                        clearInterval(counter);
                        entry.target.classList.add('animated');
                    } else {
                        statCount.textContent = Math.floor(currentValue) + '+';
                    }
                }, 30);

                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.stat-card').forEach(card => {
        observer.observe(card);
    });
}

// ============================================
// SMOOTH SCROLLING FOR ANCHOR LINKS
// ============================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#' && document.querySelector(href)) {
                e.preventDefault();
                document.querySelector(href).scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ============================================
// PARALLAX EFFECT
// ============================================

function initParallax() {
    window.addEventListener('scroll', () => {
        document.querySelectorAll('.canvas-bg').forEach(canvas => {
            const rect = canvas.parentElement.getBoundingClientRect();
            const offset = window.scrollY - rect.top;
            canvas.style.transform = `translateY(${offset * 0.5}px)`;
        });
    });
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Canvas Animations
    const colorSchemes = {
        hero: [0x6366f1, 0xec4899, 0x06b6d4],
        about: [0x06b6d4, 0x3b82f6, 0xfbbf24],
        experience: [0xec4899, 0x06b6d4, 0x8b5cf6],
        skills: [0x8b5cf6, 0x3b82f6, 0x06b6d4],
        projects: [0xfbbf24, 0xec4899, 0x06b6d4],
        contact: [0x3b82f6, 0x8b5cf6, 0xec4899]
    };

    // Create canvas animations for each section
    if (document.getElementById('heroCanvas')) {
        const heroAnimation = new CanvasAnimation(
            document.getElementById('heroCanvas'),
            colorSchemes.hero
        );
        heroAnimation.animate();
    }

    if (document.getElementById('aboutCanvas')) {
        const aboutAnimation = new CanvasAnimation(
            document.getElementById('aboutCanvas'),
            colorSchemes.about
        );
        aboutAnimation.animate();
    }

    if (document.getElementById('experienceCanvas')) {
        const experienceAnimation = new CanvasAnimation(
            document.getElementById('experienceCanvas'),
            colorSchemes.experience
        );
        experienceAnimation.animate();
    }

    if (document.getElementById('skillsCanvas')) {
        const skillsAnimation = new CanvasAnimation(
            document.getElementById('skillsCanvas'),
            colorSchemes.skills
        );
        skillsAnimation.animate();
    }

    if (document.getElementById('projectsCanvas')) {
        const projectsAnimation = new CanvasAnimation(
            document.getElementById('projectsCanvas'),
            colorSchemes.projects
        );
        projectsAnimation.animate();
    }

    if (document.getElementById('contactCanvas')) {
        const contactAnimation = new CanvasAnimation(
            document.getElementById('contactCanvas'),
            colorSchemes.contact
        );
        contactAnimation.animate();
    }

    // Initialize features
    initNavigation();
    initBackToTop();
    initScrollAnimations();
    initSkillBars();
    initContactForm();
    animateCounters();
    initSmoothScroll();
    initParallax();

    // Add staggered animations to elements
    addStaggeredAnimations();
});

// ============================================
// STAGGERED ANIMATIONS
// ============================================

function addStaggeredAnimations() {
    const skillItems = document.querySelectorAll('.skill-item');
    const toolBadges = document.querySelectorAll('.tool-badge');
    const projectCards = document.querySelectorAll('.project-card');

    skillItems.forEach((item, index) => {
        item.style.animation = `slideUp 0.6s ease-out ${0.1 * index}s both`;
    });

    toolBadges.forEach((badge, index) => {
        badge.style.animation = `slideUp 0.6s ease-out ${0.05 * index}s both`;
    });

    projectCards.forEach((card, index) => {
        card.style.animation = `slideUp 0.6s ease-out ${0.1 * index}s both`;
    });
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

document.addEventListener('keydown', (e) => {
    // Home key - go to top
    if (e.key === 'Home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    // End key - go to bottom
    else if (e.key === 'End') {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }
});

// ============================================
// TOUCH EVENTS FOR MOBILE
// ============================================

let touchStartY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
});

document.addEventListener('touchend', (e) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY - touchEndY;

    // Swipe down to show/hide nav (optional)
    if (Math.abs(diff) > 50) {
        // Handle swipe
    }
});

// ============================================
// PRELOAD ANIMATIONS
// ============================================

window.addEventListener('load', () => {
    document.body.style.opacity = '1';

    // Trigger initial animations
    document.querySelectorAll('[data-animate]').forEach((el, index) => {
        setTimeout(() => {
            el.classList.add('fade-in');
        }, index * 100);
    });
});

// ============================================
// PERFORMANCE OPTIMIZATION
// ============================================

// Debounce function for resize events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Use debounce for window resize
window.addEventListener('resize', debounce(() => {
    document.querySelectorAll('canvas').forEach(canvas => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}, 250));

// ============================================
// ACCESSIBILITY FEATURES
// ============================================

// Add focus styles for keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-nav');
    }
});

document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
});

// ============================================
// ERROR HANDLING
// ============================================

window.addEventListener('error', (event) => {
    console.error('Error:', event.error);
    // Could send to error tracking service
});

// Handle Three.js errors gracefully
window.addEventListener('unhandledrejection', event => {
    console.error('Unhandled promise rejection:', event.reason);
});
