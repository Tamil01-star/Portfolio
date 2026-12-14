document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // CUSTOM CURSOR
  // ==========================================================================
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');

  if (cursorDot && cursorRing) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    });

    const animateRing = () => {
      // Smooth interpolation for the ring lag effect
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    };
    animateRing();

    // Hover effect on interactive elements
    const hoverables = document.querySelectorAll('a, button, .logo-box, .skill-badge, .project-card, .cert-flip-card, select, input, textarea');
    hoverables.forEach(item => {
      item.addEventListener('mouseenter', () => {
        cursorRing.style.width = '50px';
        cursorRing.style.height = '50px';
        cursorRing.style.backgroundColor = 'rgba(0, 245, 255, 0.1)';
        cursorRing.style.borderColor = 'transparent';
      });
      item.addEventListener('mouseleave', () => {
        cursorRing.style.width = '32px';
        cursorRing.style.height = '32px';
        cursorRing.style.backgroundColor = 'transparent';
        cursorRing.style.borderColor = 'var(--accent-primary)';
      });
    });
  }

  // ==========================================================================
  // SIMULATED LOADING SCREEN
  // ==========================================================================
  const loadingScreen = document.getElementById('loadingScreen');
  const introVideo = document.getElementById('introVideo');
  const introClickOverlay = document.getElementById('introClickOverlay');
  const introSkipBtn = document.getElementById('introSkipBtn');

  if (loadingScreen && introVideo) {
    const hideScreen = () => {
      if (loadingScreen.dataset.hidden) return;
      loadingScreen.dataset.hidden = 'true';
      loadingScreen.style.opacity = '0';
      loadingScreen.style.visibility = 'hidden';
      try { introVideo.pause(); } catch (_) {}
      document.body.classList.add('loaded');
      startTypewriter();
      animateCounters();
    };

    const startVideo = () => {
      if (introClickOverlay) {
        introClickOverlay.style.opacity = '0';
        introClickOverlay.style.pointerEvents = 'none';
      }
      // 2x speed — finishes in under 5 seconds
      introVideo.playbackRate = 2.0;
      introVideo.muted = false;
      introVideo.play().catch(e => {
        console.warn("Could not play with sound:", e);
        introVideo.muted = true;
        introVideo.play().catch(() => hideScreen());
      });
    };

    introVideo.onended = hideScreen;

    // Show click overlay — wait for user click to enable sound
    if (introClickOverlay) {
      introClickOverlay.addEventListener('click', startVideo);
    }
    if (introSkipBtn) {
      introSkipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        hideScreen();
      });
    }

  } else if (loadingScreen) {
    loadingScreen.style.opacity = '0';
    loadingScreen.style.visibility = 'hidden';
    document.body.classList.add('loaded');
    startTypewriter();
    animateCounters();
  }

  // ==========================================================================
  // SCROLL PROGRESS BAR
  // ==========================================================================
  const scrollProgress = document.getElementById('scrollProgress');
  window.addEventListener('scroll', () => {
    const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (totalScroll > 0) {
      const scrollPct = (window.pageYOffset / totalScroll) * 100;
      scrollProgress.style.width = `${scrollPct}%`;
    }
  });

  // ==========================================================================
  // MOBILE HAMBURGER MENU
  // ==========================================================================
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    // Close menu when clicking link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });
  }

  // ==========================================================================
  // HERO CANVAS PARTICLES
  // ==========================================================================
  const canvas = document.getElementById('particleCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 120 };

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement.offsetWidth;
      canvas.height = canvas.parentElement.offsetHeight;
      initParticles();
    };

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
      }
      draw() {
        ctx.fillStyle = 'rgba(0, 245, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Boundary bounce
        if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
        if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

        // Interaction with mouse
        if (mouse.x != null && mouse.y != null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < mouse.radius) {
            let forceDirectionX = dx / distance;
            let forceDirectionY = dy / distance;
            let maxDistance = mouse.radius;
            let force = (maxDistance - distance) / maxDistance;
            let directionX = forceDirectionX * force * this.density * 0.5;
            let directionY = forceDirectionY * force * this.density * 0.5;

            this.x -= directionX;
            this.y -= directionY;
          }
        }
      }
    }

    const initParticles = () => {
      particles = [];
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 18000), 100);
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    };

    const drawLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          let dx = particles[i].x - particles[j].x;
          let dy = particles[i].y - particles[j].y;
          let dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 100) {
            let opacity = (1 - (dist / 100)) * 0.15;
            ctx.strokeStyle = `rgba(0, 245, 255, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      drawLines();
      requestAnimationFrame(animateParticles);
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    resizeCanvas();
    animateParticles();
  }

  // ==========================================================================
  // TYPEWRITER ANIMATION
  // ==========================================================================
  const typewriter = document.getElementById('typewriter');
  const roles = ["an ECE Student", "an Embedded Systems Developer", "a VLSI Designer", "an IoT Creator"];
  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  const startTypewriter = () => {
    if (!typewriter) return;
    const currentRole = roles[roleIndex];
    if (isDeleting) {
      typewriter.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typewriter.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
    }

    let typeSpeed = isDeleting ? 40 : 100;

    if (!isDeleting && charIndex === currentRole.length) {
      typeSpeed = 1500; // pause at full word
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      typeSpeed = 500; // pause before typing next
    }

    setTimeout(startTypewriter, typeSpeed);
  };

  // ==========================================================================
  // STAT COUNTERS
  // ==========================================================================
  const animateCounters = () => {
    const counters = document.querySelectorAll('.stat-num');
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      let current = 0;
      const increment = target / 30; // dynamic duration speed
      
      const updateCount = () => {
        if (current < target) {
          current += increment;
          counter.textContent = Math.ceil(current);
          setTimeout(updateCount, 40);
        } else {
          counter.textContent = target;
        }
      };
      updateCount();
    });
  };

  // ==========================================================================
  // SCROLL REVEAL (IntersectionObserver)
  // ==========================================================================
  const revealElements = document.querySelectorAll('.reveal-left, .reveal-right, .reveal-up');
  const progressFills = document.querySelectorAll('.learn-fill, .skill-bar-fill');

  const activateReveal = (target) => {
    target.classList.add('active');
    const fill = target.querySelector('.learn-fill, .skill-bar-fill');
    if (fill) {
      const width = fill.getAttribute('data-width');
      fill.style.width = `${width}%`;
    }
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        activateReveal(entry.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '80px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));
  progressFills.forEach(el => revealObserver.observe(el.parentElement));

  const revealVisibleOnScroll = () => {
    const triggerBottom = window.innerHeight * 0.98;
    revealElements.forEach(el => {
      if (!el.classList.contains('active') && el.getBoundingClientRect().top <= triggerBottom) {
        activateReveal(el);
      }
    });
  };
  window.addEventListener('scroll', revealVisibleOnScroll, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(revealVisibleOnScroll, 60));
  document.querySelectorAll('.nav-link, .dot, .btn-ghost, .btn-primary').forEach(link => {
    link.addEventListener('click', () => setTimeout(revealVisibleOnScroll, 120));
  });
  setTimeout(revealVisibleOnScroll, 150);

  // Also trigger active dot indicator & Navbar active states on scroll
  const sections = document.querySelectorAll('section');
  const navDots = document.querySelectorAll('.dot');
  const navLinksList = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    let currentSectionId = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      if (window.scrollY >= top && window.scrollY < top + height) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    if (currentSectionId) {
      navDots.forEach(dot => {
        dot.classList.remove('active');
        if (dot.getAttribute('href') === `#${currentSectionId}`) {
          dot.classList.add('active');
        }
      });
      navLinksList.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
          link.classList.add('active');
        }
      });
    }
  });

  // ==========================================================================
  // SKILLS FILTER TABS
  // ==========================================================================
  const skillTabs = document.querySelectorAll('.skill-tab');
  const skillBadges = document.querySelectorAll('.skill-badge');

  skillTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      skillTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filterValue = tab.getAttribute('data-filter');

      skillBadges.forEach(badge => {
        if (filterValue === 'all' || badge.getAttribute('data-category') === filterValue) {
          badge.style.display = 'flex';
          badge.style.opacity = '1';
        } else {
          badge.style.opacity = '0';
          setTimeout(() => badge.style.display = 'none', 300);
        }
      });

      // Sync 3D skill orbit filter if initialized
      if (typeof window.__filterSkillOrbit === 'function') {
        window.__filterSkillOrbit(filterValue);
      }
    });
  });

  // ==========================================================================
  // WORKSHOP CAROUSEL (Horizontal slider)
  // ==========================================================================
  const workshopTrack = document.getElementById('workshopTrack');
  const prevBtn = document.getElementById('workshopPrev');
  const nextBtn = document.getElementById('workshopNext');
  const dotsContainer = document.getElementById('workshopDots');

  if (workshopTrack && prevBtn && nextBtn) {
    const getCards = () => document.querySelectorAll('.workshop-card');
    let currentIndex = 0;
    
    // Create dots indicator
    const updateCarousel = () => {
      const cards = getCards();
      const cardWidth = cards[0].offsetWidth + 25; // width + gap
      workshopTrack.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
      
      // Update dots
      const dots = document.querySelectorAll('.c-dot');
      dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentIndex);
      });
    };

    const maxIndex = () => {
      const cards = getCards();
      let visibleCount = 3;
      if (window.innerWidth <= 992) visibleCount = 2;
      if (window.innerWidth <= 768) visibleCount = 1;
      return Math.max(0, cards.length - visibleCount);
    };

    const buildDots = () => {
      dotsContainer.innerHTML = '';
      const dotCount = maxIndex() + 1;
      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('div');
        dot.classList.add('c-dot');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
          currentIndex = i;
          updateCarousel();
        });
        dotsContainer.appendChild(dot);
      }
    };

    buildDots();
    window.addEventListener('resize', () => {
      buildDots();
      currentIndex = Math.min(currentIndex, maxIndex());
      updateCarousel();
    });

    nextBtn.addEventListener('click', () => {
      if (currentIndex < maxIndex()) {
        currentIndex++;
      } else {
        currentIndex = 0; // Wrap around
      }
      updateCarousel();
    });

    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex--;
      } else {
        currentIndex = maxIndex(); // Wrap to end
      }
      updateCarousel();
    });
  }

  // ==========================================================================
  // PROJECTS INTERACTIVE MODAL & SPECIFIC PROJECTS DETAILS
  // ==========================================================================
  const modalOverlay = document.getElementById('modalOverlay');
  const modalContent = document.getElementById('modalContent');

  const projectDetails = {
    footstep: {
      title: "Footstep Power Generator System",
      badge: "✅ Completed",
      desc: "An innovative, eco-friendly energy project. It converts human movement into electrical power using piezoelectric sensors. This project has practical applications in busy public places like railway stations, malls, or sidewalks.",
      features: [
        "Uses piezoelectric sensors configured in a matrix pattern under floor tiles.",
        "Integrated a high-efficiency Boost Converter to step up the sensor output voltage.",
        "Equipped with Arduino to count footsteps and calculate the average voltage generated.",
        "Displays real-time footstep statistics and voltage on an LCD monitor."
      ],
      duration: "Duration: 2 Months | Team Size: 2 Members",
      github: "https://github.com/Tamil01-star/Footstep-power-generated-system",
      tags: ["Arduino", "Piezoelectric", "Power Electronics", "LCD Display"]
    },
    notes: {
      title: "Student Notes Management System",
      badge: "✅ Completed",
      desc: "A secure digital dashboard built for students to organize, search, share, and review lecture notes and reference documents. This web application streamlines study schedules, lets students set reminders, and enables collaborative folder organization.",
      features: [
        "Interactive dashboard interface with subject-wise folders.",
        "Real-time search bar that filters notes by keywords, tags, or authors.",
        "Custom upload manager for pdfs, images, and text notes with cloud storage options.",
        "LocalStorage integration to preserve student custom notes and reminders offline."
      ],
      duration: "Duration: 1.5 Months | Personal Project",
      github: "https://github.com/Tamil01-star",
      live: "https://engineering-notes-library-85mv-km7tbdj61-tamil01-stars-projects.vercel.app/",
      tags: ["HTML/CSS", "JavaScript", "Student App"]
    },
    restricted: {
      title: "Restricted Area Protection System in Industries & Factories",
      badge: "✅ Completed",
      desc: "An automated safety guardian system designed to prevent industrial accidents. Using a combination of sensors and a microcontroller, the system monitors designated high-risk zones and automatically cuts off machinery or sounds alarms when unauthorized entry is detected.",
      features: [
        "Uses PIR motion sensors and ultrasonic ranging to detect human presence near hazardous areas.",
        "Equipped with a high-intensity buzzer and warning LEDs for alert signals.",
        "Designed safety interlocks to automatically stop machinery if zones are breached.",
        "Optional wireless transmitter module (RF/LoRa) to send emergency alerts to supervisor consoles."
      ],
      duration: "Duration: 1.5 Months | Team Size: 3 Members",
      github: "https://github.com/Tamil01-star",
      tags: ["Sensors", "Embedded C", "Industrial Safety"]
    },
    attendance: {
      title: "Smart RFID & IoT Attendance System",
      badge: "🏆 Contribution Project",
      desc: "A contactless attendance solution that eliminates manual paper sheets. Students scan their RFID tags at the door, and the ESP32 microcontroller processes the tag ID, checks WiFi connectivity, and sends a secure HTTP request to automatically register attendance in real-time.",
      features: [
        "Features ESP32 microchip to connect to regional WiFi network and send cloud API requests.",
        "Features RC522 RFID reader that retrieves unique card serial numbers instantly.",
        "Integrates with Google Sheets API via Google Apps Script for automated cloud sheet logging.",
        "Includes a status OLED display showing student name and check-in confirmation."
      ],
      duration: "Duration: 1 Month | Personal Project",
      github: "https://github.com/Tamil01-star",
      tags: ["ESP32", "RFID RC522", "IoT Cloud", "OLED Screen"]
    },
    testportal: {
      title: "Students Test Portal",
      badge: "✅ Completed",
      desc: "A comprehensive online testing platform designed for students to take assessments and track their scores. It provides an intuitive interface for managing online exams and quizzes.",
      features: [
        "Interactive dashboard for students to view upcoming and past tests.",
        "Real-time timer and automated submission for online exams.",
        "Detailed score tracking and performance analytics.",
        "Secure login and authentication for student profiles."
      ],
      duration: "Duration: 1 Month | Personal Project",
      github: "https://github.com/Tamil01-star",
      live: "https://students-test-portal.vercel.app/",
      tags: ["HTML/CSS", "JavaScript", "Student App"]
    },
    vault: {
      title: "Secured Personal Vault",
      badge: "✅ Completed",
      desc: "A highly secure web application for safely storing and managing sensitive personal data and credentials. Features encrypted storage and secure access protocols.",
      features: [
        "End-to-end encryption for all stored passwords and sensitive documents.",
        "Secure user authentication and session management.",
        "Intuitive interface for organizing and categorizing secure notes.",
        "Responsive design ensuring access across devices."
      ],
      duration: "Duration: 1 Month | Personal Project",
      github: "https://github.com/Tamil01-star",
      live: "https://personal-vault-fawn-five.vercel.app/",
      tags: ["HTML/CSS", "JavaScript", "Security", "Web App"]
    },
    jarvis: {
      title: "Jarvis AI Chatbot",
      badge: "✅ Completed",
      desc: "An intelligent and interactive chatbot web application leveraging AI for smart conversations and assistance.",
      features: [
        "Interactive conversational interface resembling the classic Jarvis persona.",
        "Integration with AI APIs for processing natural language queries.",
        "Voice recognition and synthesis for hands-free interactions.",
        "Real-time fetching of dynamic data like weather and news."
      ],
      duration: "Duration: 1 Month | Personal Project",
      github: "https://github.com/Tamil01-star",
      live: "https://jarvis-ai-nine-lac.vercel.app/",
      tags: ["HTML/CSS", "JavaScript", "AI Integration"]
    },
    autoscope: {
      title: "AutoScope — Self-Configuring Protocol Logic Analyzer",
      badge: "✅ Completed",
      desc: "Prototype Hardware Implementation: A self-configuring 7-channel digital logic analyzer built on ESP32 that captures real UART (ESP32 #1), I²C (BMP180), and SPI (MFRC522 RFID) signals, automatically identifies the protocol and parameters, and outputs live results to a 16x2 I²C LCD and USB Serial React dashboard.",
      features: [
        "7-channel ESP32 capture engine (CH1–CH7) observing live UART, I²C, and SPI communication signals without manual protocol selection.",
        "Automatic protocol classification and parameter discovery (baud rate, clock frequency, data bits/parity/stop bits, CPOL/CPHA, slave address, ACK/NACK).",
        "Dual output: local 16x2 I²C LCD status readout plus real-time HTML5 Canvas oscilloscope dashboard via USB Serial.",
        "Multi-protocol packet decoder (HEX, ASCII, Decimal, Binary) with CSV/JSON export and fault diagnosis."
      ],
      duration: "Hackathon Prototype | ESP32 + BMP180 + MFRC522 + React/TS",
      github: "https://github.com/Tamil01-star/self-configure-protocall",
      tags: ["ESP32", "UART / I²C / SPI", "16x2 I²C LCD", "React", "HTML5 Canvas"]
    },
    vlsi: {
      title: "High-Gain Four-Stage CMOS OTA with Hybrid Cascode Frequency Compensation",
      badge: "✅ Completed",
      desc: "Design and implementation of a high-gain four-stage Operational Transconductance Amplifier (OTA) using Hybrid Cascode Frequency Compensation (HCFC) to reliably drive wide-range capacitive loads in advanced CMOS nodes.",
      features: [
        "Four-stage CMOS OTA topology engineered for high DC gain and wide capacitive load stability.",
        "Hybrid Cascode Frequency Compensation (HCFC) to maintain phase margin across varying load capacitances.",
        "Comprehensive SPICE DC sweep, AC Bode frequency response, and multi-step transient simulations.",
        "Automated waveform plotting and full technical project documentation."
      ],
      duration: "Academic Main Project | Team Size: 2 Members",
      github: "https://github.com/Tamil01-star",
      tags: ["Analog VLSI", "SPICE", "CMOS OTA", "Frequency Compensation"]
    },
    coreinterview: {
      title: "ECE Core Interview Preparation Platform",
      badge: "✅ Completed",
      desc: "An interactive web platform tailored for Electronics and Communication Engineering students preparing for core technical and HR interviews across 20 specialized domains.",
      features: [
        "Covers 20 domains: VLSI, Verilog/HDL, Embedded Systems, Analog/Digital Electronics, DSP, IoT, PCB, and HR.",
        "Dedicated Interview Mode for timed/focused technical practice.",
        "Question bookmarking and persistent progress tracking backed by Supabase.",
        "Clean, responsive React + TypeScript UI with dark/light theme support."
      ],
      duration: "Personal Project | React + TypeScript + Supabase",
      github: "https://github.com/Tamil01-star/CORE_Interview_Preparation",
      tags: ["React", "TypeScript", "Supabase", "ECE Core"]
    },
    techweb: {
      title: "ECE Career Hub (Progressive Web App)",
      badge: "✅ Completed",
      desc: "A mobile-first Progressive Web App (PWA) built for ECE students to explore career domains, top semiconductor/embedded companies, and detailed hardware project blueprints—installable like a native Android app with offline support.",
      features: [
        "20 ECE career domains (VLSI, Embedded, FPGA, Robotics, EV, Automotive, Defence, and more).",
        "160+ curated company resources and 40 detailed Embedded & VLSI project ideas.",
        "Global search, favorites/bookmarks, and per-project LocalStorage notes.",
        "Installable PWA with Service Worker offline caching and Material Design UI."
      ],
      duration: "Personal Project | PWA + Service Worker",
      github: "https://github.com/Tamil01-star/Web-Tech",
      live: "https://Tamil01-star.github.io/Web-Tech/",
      tags: ["PWA", "HTML/CSS", "JavaScript", "Service Worker"]
    },
    smartbus: {
      title: "SMARTBUS+ — Smart Bus Booking & Automatic Fare Collection System",
      badge: "✅ Completed",
      desc: "An IoT-enabled smart transit hardware and cloud solution for cashless, secure public transport. Combines ESP32, RFID RC522, 4x4 keypad booking, GPS tracking, 16x2 LCD feedback, and Firebase cloud wallet integration.",
      features: [
        "RFID RC522 contactless card scanning for automated fare collection and autopay wallet deduction.",
        "4x4 Matrix Keypad supporting manual ticket booking with separated reservation & unreservation modes.",
        "Real-time GPS bus location tracking synced with Firebase and a companion mobile wallet interface.",
        "16x2 LCD display, status LEDs, and buzzer for instant passenger boarding and booking feedback."
      ],
      duration: "Hardware + IoT Project | ESP32 + RFID + GPS + Firebase",
      github: "https://github.com/Tamil01-star",
      tags: ["ESP32", "RFID RC522", "4x4 Keypad", "GPS Tracking", "Firebase"]
    },
    wifiextender: {
      title: "ESP32 Wi-Fi Range Extender (2.4 GHz NAT Router / Repeater)",
      badge: "✅ Completed",
      desc: "A DIY hardware networking solution using an ESP32 to extend 2.4 GHz Wi-Fi coverage into dead zones via dual-mode AP+STA routing and lwIP NAPT IPv4 packet forwarding.",
      features: [
        "Dual-Mode Routing (AP + STA): connects to an upstream 2.4 GHz router/hotspot while broadcasting a 192.168.4.0/24 SoftAP LAN.",
        "lwIP NAPT & IPv4 forwarding with DHCP, automatic upstream DNS forwarding, and auto-reconnect.",
        "Production-style ESP-IDF v5.x firmware with NVS Flash persistent Wi-Fi credentials and an HTTP Web Config Portal (http://192.168.4.1).",
        "Includes a quick-deploy Arduino-ESP32 v3.x sketch using WiFi.AP.enableNAPT(true)."
      ],
      duration: "Embedded Networking Project | C/C++ + ESP-IDF v5.x",
      github: "https://github.com/Tamil01-star/wifi-range-extender",
      tags: ["ESP32", "ESP-IDF v5.x", "lwIP NAPT", "C / C++", "NVS Flash"]
    }
  };

  window.openModal = (key) => {
    if (!projectDetails[key] || !modalOverlay || !modalContent) return;
    const detail = projectDetails[key];
    modalContent.innerHTML = `
      <h3 class="modal-title">${detail.title}</h3>
      <div class="modal-badge-row">
        <span class="proj-status completed">${detail.badge}</span>
        <span style="font-size:0.85rem; color:var(--text-secondary); align-self:center;">${detail.duration}</span>
      </div>
      ${detail.tags ? `
      <div class="proj-tags" style="margin: 15px 0;">
        ${detail.tags.map(t => `<span class="proj-tag">${t}</span>`).join('')}
      </div>
      ` : ''}
      <p class="modal-desc">${detail.desc}</p>
      <h4 class="modal-section-title">Key Features</h4>
      <ul class="modal-list">
        ${detail.features.map(f => `<li>${f}</li>`).join('')}
      </ul>
      <div class="modal-footer" style="display:flex; gap:10px;">
        <a href="${detail.github}" target="_blank" class="proj-gh-btn">GitHub Repository ↗</a>
        ${detail.live ? `<a href="${detail.live}" target="_blank" class="proj-gh-btn" style="background:var(--primary-color); color:var(--bg-dark); border:none;">Live Demo ↗</a>` : ''}
      </div>
    `;
    modalOverlay.classList.add('active');
  };

  window.closeModal = () => {
    if (modalOverlay) {
      modalOverlay.classList.remove('active');
    }
  };

  // Close project modal with Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // ==========================================================================
  // CERTIFICATE IMAGE MODAL
  // ==========================================================================
  window.openCertModal = (imgSrc, title, pdfSrc) => {
    const overlay = document.getElementById('certModalOverlay');
    const titleEl = document.getElementById('certModalTitle');
    const imgEl = document.getElementById('certModalImg');
    const pdfEl = document.getElementById('certModalPdf');
    const dlEl = document.getElementById('certModalDl');
    
    if (!overlay) return;
    
    if (titleEl) titleEl.textContent = title;
    const isPdf = typeof imgSrc === 'string' && imgSrc.toLowerCase().endsWith('.pdf');
    if (isPdf && pdfEl) {
      if (imgEl) {
        imgEl.style.display = 'none';
        imgEl.removeAttribute('src');
      }
      pdfEl.src = imgSrc + '#view=FitH&toolbar=0&navpanes=0';
      pdfEl.style.display = 'block';
    } else {
      if (pdfEl) {
        pdfEl.style.display = 'none';
        pdfEl.src = '';
      }
      if (imgEl) {
        imgEl.removeAttribute('src');
        imgEl.style.display = 'inline-block';
        imgEl.src = imgSrc;
      }
    }
    if (dlEl && pdfSrc) {
      dlEl.href = pdfSrc;
      const isImgDl = /\.(png|jpe?g|webp)$/i.test(pdfSrc);
      dlEl.textContent = isImgDl ? 'Download Certificate' : 'Download Original PDF';
      dlEl.style.display = 'inline-block';
    } else if (dlEl) {
      dlEl.style.display = 'none';
    }
    
    overlay.classList.add('active');
  };

  window.closeCertModal = () => {
    const overlay = document.getElementById('certModalOverlay');
    const imgEl = document.getElementById('certModalImg');
    const pdfEl = document.getElementById('certModalPdf');
    if (imgEl) imgEl.removeAttribute('src');
    if (pdfEl) pdfEl.src = '';
    if (overlay) overlay.classList.remove('active');
  };

  // Close certificate modal with Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCertModal();
  });

  // ==========================================================================
  // CONTACT FORM SUBMISSION WITH SPINNER & TOAST
  // ==========================================================================
  const contactForm = document.getElementById('contactForm');
  const btnSpinner = document.getElementById('btnSpinner');
  const btnText = document.getElementById('btnText');
  const toast = document.getElementById('toast');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Show spinner state
      if (btnSpinner && btnText) {
        btnSpinner.style.display = 'block';
        btnText.style.display = 'none';
      }

      // Simulate network request
      setTimeout(() => {
        if (btnSpinner && btnText) {
          btnSpinner.style.display = 'none';
          btnText.style.display = 'inline-block';
        }
        
        // Show success toast
        showToast("Message Sent Successfully! 🚀 Thank you for connecting.");
        contactForm.reset();
      }, 1500);
    });
  }

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 4000);
  };

  // ==========================================================================
  // EASTER EGG IMPLEMENTATION
  // ==========================================================================
  let clickCount = 0;
  const logo = document.querySelector('.logo-box');

  if (logo) {
    logo.addEventListener('click', () => {
      clickCount++;
      if (clickCount === 5) {
        clickCount = 0;
        triggerEasterEgg();
      }
      // Reset count after 3 seconds
      setTimeout(() => { clickCount = 0; }, 3000);
    });
  }

  const triggerEasterEgg = () => {
    showToast("🎉 You've found the Easter Egg! Check your email — let's collaborate!");
    
    // Simple confetti element bursts
    for (let i = 0; i < 40; i++) {
      createConfetti();
    }
  };

  const createConfetti = () => {
    const confetti = document.createElement('div');
    confetti.style.position = 'fixed';
    confetti.style.width = '8px';
    confetti.style.height = '8px';
    confetti.style.backgroundColor = ['#00F5FF', '#7B2FBE', '#FF6B35', '#FFF'][Math.floor(Math.random() * 4)];
    confetti.style.borderRadius = '50%';
    confetti.style.left = `${Math.random() * 100}vw`;
    confetti.style.top = `-10px`;
    confetti.style.zIndex = '9999';
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(confetti);

    const animation = confetti.animate([
      { top: '-10px', opacity: 1 },
      { top: '100vh', opacity: 0 }
    ], {
      duration: Math.random() * 2000 + 1500,
      easing: 'cubic-bezier(0.1, 0.8, 0.25, 1)'
    });

    animation.onfinish = () => confetti.remove();
  };

  // ==========================================================================
  // BACK TO TOP BUTTON
  // ==========================================================================
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 500) {
        backToTop.style.display = 'flex';
      } else {
        backToTop.style.display = 'none';
      }
    });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ==========================================================================
  // INTERACTIVE 3D SKILL ORBIT & INSPECTOR HUD
  // ==========================================================================
  const orbitRing = document.getElementById('skillsOrbitRing');
  const orbitViewport = document.getElementById('skillsOrbitViewport');
  const inspectorCategory = document.getElementById('inspectorCategory');
  const inspectorLevel = document.getElementById('inspectorLevel');
  const inspectorIcon = document.getElementById('inspectorIcon');
  const inspectorTitle = document.getElementById('inspectorTitle');
  const inspectorDesc = document.getElementById('inspectorDesc');
  const inspectorNodes = document.getElementById('inspectorNodes');

  if (orbitRing && orbitViewport) {
    const skillsData = [
      { name: 'Python', icon: '🐍', category: 'programming', level: '70%', desc: 'Scripting, automation, data analysis, and AI/ML foundations.' },
      { name: 'C Programming', icon: '💻', category: 'programming', level: '75%', desc: 'Structured firmware logic, pointers, and embedded memory efficiency.' },
      { name: 'VLSI Design', icon: '🔬', category: 'hardware', level: '55%', desc: 'CMOS OTA topologies, digital logic synthesis, and SPICE simulation.' },
      { name: 'Embedded Systems', icon: '🤖', category: 'hardware', level: '65%', desc: 'Microcontroller interfacing, timers, interrupts, and real-time control.' },
      { name: 'IoT Applications', icon: '📡', category: 'hardware', level: '60%', desc: 'Connected sensor telemetry, Firebase/Google Sheets cloud pipelines.' },
      { name: 'Arduino', icon: '⚡', category: 'hardware', level: '75%', desc: 'Rapid hardware prototyping with sensors, LCDs, relays, and actuators.' },
      { name: 'ESP32', icon: '📟', category: 'hardware', level: '65%', desc: 'Dual-mode Wi-Fi/BLE, lwIP NAPT routing, and ESP-IDF v5.x firmware.' },
      { name: 'Power Electronics', icon: '🔋', category: 'hardware', level: '60%', desc: 'Boost converters, piezoelectric harvesting, and voltage regulation.' },
      { name: 'EDA Tools', icon: '🛠️', category: 'tools', level: '60%', desc: 'Circuit simulation, schematic capture, and layout verification.' },
      { name: 'Circuit Design', icon: '📐', category: 'tools', level: '65%', desc: 'Analog & digital PCB/breadboard circuit architecture.' },
      { name: 'Proteus', icon: '💡', category: 'tools', level: '60%', desc: 'Microcontroller & mixed-signal virtual hardware simulation.' },
      { name: 'Git & GitHub', icon: '🐙', category: 'tools', level: '70%', desc: 'Version control, branching, and collaborative project deployment.' }
    ];

    const orbitNodes = [];
    let orbitAngle = 0;
    let orbitPaused = false;

    const selectSkill = (skill, activeBtn) => {
      orbitNodes.forEach(n => n.el.classList.remove('active'));
      if (activeBtn) activeBtn.classList.add('active');
      if (inspectorCategory) inspectorCategory.textContent = skill.category.toUpperCase();
      if (inspectorLevel) inspectorLevel.textContent = skill.level;
      if (inspectorIcon) inspectorIcon.textContent = skill.icon;
      if (inspectorTitle) inspectorTitle.textContent = skill.name;
      if (inspectorDesc) inspectorDesc.textContent = skill.desc;
    };

    skillsData.forEach((skill, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'orbit-skill-node';
      btn.dataset.category = skill.category;
      btn.innerHTML = `<span>${skill.icon}</span><span>${skill.name}</span>`;
      btn.addEventListener('mouseenter', () => {
        orbitPaused = true;
        selectSkill(skill, btn);
      });
      btn.addEventListener('click', () => selectSkill(skill, btn));
      orbitRing.appendChild(btn);
      orbitNodes.push({ el: btn, skill, baseAngle: (idx / skillsData.length) * Math.PI * 2 });
    });

    orbitViewport.addEventListener('mouseleave', () => {
      orbitPaused = false;
    });

    if (inspectorNodes) {
      inspectorNodes.querySelectorAll('.inode').forEach((chip) => {
        chip.addEventListener('click', () => {
          inspectorNodes.querySelectorAll('.inode').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          const match = orbitNodes.find(n => chip.textContent.toLowerCase().includes(n.skill.name.toLowerCase().split(' ')[0]));
          if (match) selectSkill(match.skill, match.el);
        });
      });
    }

    window.__filterSkillOrbit = (cat) => {
      orbitNodes.forEach(({ el, skill }) => {
        if (cat === 'all' || skill.category === cat) {
          el.classList.remove('is-dimmed');
        } else {
          el.classList.add('is-dimmed');
        }
      });
    };

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderOrbit = () => {
      const w = orbitViewport.clientWidth || 500;
      const h = orbitViewport.clientHeight || 380;
      const rx = Math.min(w * 0.37, 210);
      const ry = Math.min(h * 0.32, 130);

      if (!orbitPaused && !prefersReduced) {
        orbitAngle += 0.0045;
      }

      orbitNodes.forEach((item, i) => {
        const a = item.baseAngle + orbitAngle;
        const x = Math.cos(a) * rx;
        const y = Math.sin(a) * ry + Math.sin(a * 2 + i) * 10;
        const depth = (Math.sin(a) + 1) / 2; // 0 (back) to 1 (front)
        const scale = 0.78 + depth * 0.32;
        const opacity = item.el.classList.contains('is-dimmed') ? 0.22 : (0.55 + depth * 0.45);
        item.el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        item.el.style.opacity = opacity.toFixed(2);
        item.el.style.zIndex = String(Math.round(depth * 10));
      });

      if (!prefersReduced) {
        requestAnimationFrame(renderOrbit);
      }
    };
    renderOrbit();
  }

  // ==========================================================================
  // INLINE CERTIFICATE CARD SWAP / FLIP (No modal / no new tab)
  // ==========================================================================
  document.querySelectorAll('.cert-flip-card').forEach((card) => {
    const onclickAttr = card.getAttribute('onclick') || '';
    const match = onclickAttr.match(/openCertModal\(\s*'([^']*)'\s*,\s*'([^']*)'(?:\s*,\s*'([^']*)')?\s*\)/);
    if (!match) return;

    const imgSrc = match[1];
    const title = match[2];
    const dlSrc = match[3] || imgSrc;
    card.removeAttribute('onclick');

    const inner = card.querySelector('.cert-inner');
    if (inner && !inner.querySelector('.cert-back')) {
      const back = document.createElement('div');
      back.className = 'cert-back glass-card';
      back.innerHTML = `
        <div class="cert-back-img-wrap">
          <img class="cert-back-img" src="${imgSrc}" alt="${title}" loading="lazy" />
        </div>
        <div class="cert-back-bar">
          <span class="cert-back-hint">↺ Click to flip back</span>
          <a class="cert-back-dl" href="${dlSrc}" download onclick="event.stopPropagation()">Download</a>
        </div>
      `;
      inner.appendChild(back);
    }

    card.addEventListener('click', () => {
      card.style.transform = '';
      card.classList.toggle('is-flipped');
    });
  });

  // ==========================================================================
  // 3D PERSPECTIVE TILT CARDS & MAGNETIC BUTTONS
  // ==========================================================================
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!isTouchDevice && !prefersReducedMotion) {
    const tiltTargets = document.querySelectorAll('.project-card, [data-tilt-3d], .cert-flip-card, .timeline-card');
    tiltTargets.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        if (card.classList.contains('is-flipped')) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y / rect.height) - 0.5) * -10;
        const ry = ((x / rect.width) - 0.5) * 10;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    const magneticTargets = document.querySelectorAll('.magnetic-btn, .proj-btn, .proj-gh-btn');
    magneticTargets.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ==========================================================================
  // GSAP & SCROLLTRIGGER CINEMATIC ANIMATIONS
  // ==========================================================================
  if (!prefersReducedMotion && typeof window.gsap !== 'undefined') {
    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);

      const timelineProgress = document.getElementById('timelineProgressLine');
      const eduTimeline = document.getElementById('educationTimeline');
      if (timelineProgress && eduTimeline) {
        gsap.to(timelineProgress, {
          height: '100%',
          ease: 'none',
          scrollTrigger: {
            trigger: eduTimeline,
            start: 'top 70%',
            end: 'bottom 75%',
            scrub: 0.6,
          },
        });
      }
    }
  }
});
