
function initBubbles() {
    const container = document.getElementById('bubbles');
    const colors = ['#7FE9C4', '#B47FFF', '#FF7FBA'];
    for (let i = 0; i < 15; i++) {
      const b = document.createElement('div');
      b.className = 'floating-bubble';
      const size = Math.random() * 80 + 20;
      b.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        animation-duration: ${Math.random() * 20 + 15}s;
        animation-delay: ${Math.random() * 15}s;
      `;
      container.appendChild(b);
    }
  }
  
  function initReveal() {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), i * 80);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(el => observer.observe(el));
  }
  

  function submitContact(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      prenom:  form.querySelector('#prenom').value,
      nom:     form.querySelector('#nom').value,
      email:   form.querySelector('#email').value,
      saveur:  form.querySelector('#saveur').value,
      message: form.querySelector('#message').value
    };
  
    fetch('api.php?action=contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        const success = document.getElementById('contact-success');
        success.style.display = 'block';
        form.reset();
        setTimeout(() => success.style.display = 'none', 5000);
      }
    })
    .catch(() => {
     
      const success = document.getElementById('contact-success');
      success.style.display = 'block';
      form.reset();
      setTimeout(() => success.style.display = 'none', 5000);
    });
  }
  

  function initStars() {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
      star.addEventListener('click', () => {
        document.getElementById('note-value').value = index + 1;
        stars.forEach((s, i) => {
          s.classList.toggle('active', i <= index);
        });
      });
      star.addEventListener('mouseover', () => {
        stars.forEach((s, i) => s.classList.toggle('active', i <= index));
      });
    });
    document.querySelector('.star-rating').addEventListener('mouseleave', () => {
      const val = parseInt(document.getElementById('note-value').value) || 0;
      stars.forEach((s, i) => s.classList.toggle('active', i < val));
    });
  }
  

  function submitReview(e) {
    e.preventDefault();
    const form = e.target;
    const note = parseInt(document.getElementById('note-value').value);
    if (!note) { alert('Veuillez sélectionner une note !'); return; }
  
    const data = {
      prenom: form.querySelector('#review-prenom').value,
      ville:  form.querySelector('#review-ville').value,
      note:   note,
      avis:   form.querySelector('#review-avis').value
    };
  
    fetch('api.php?action=review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(result => {
      if (result.success) {
        const success = document.getElementById('review-success');
        success.style.display = 'block';
        form.reset();
        document.querySelectorAll('.star').forEach(s => s.classList.remove('active'));
        document.getElementById('note-value').value = '';
        setTimeout(() => success.style.display = 'none', 5000);
        loadReviews();
      }
    })
    .catch(() => {
      const success = document.getElementById('review-success');
      success.style.display = 'block';
      form.reset();
      setTimeout(() => success.style.display = 'none', 5000);
    });
  }
  

  function loadReviews() {
    fetch('api.php?action=reviews')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data.length > 0) {
          const container = document.getElementById('reviews-container');
          container.innerHTML = '';
          data.data.forEach(r => {
            const stars = '★'.repeat(r.note) + '☆'.repeat(5 - r.note);
            const initials = r.prenom.substring(0, 2).toUpperCase();
            const colors = ['rgba(180,127,255,0.2)', 'rgba(127,233,196,0.2)', 'rgba(255,127,186,0.2)'];
            const textColors = ['var(--violet)', 'var(--mint)', 'var(--rose)'];
            const colorIndex = Math.floor(Math.random() * 3);
            container.innerHTML += `
              <div class="review-card">
                <div class="review-stars">${stars}</div>
                <p class="review-text">« ${r.avis} »</p>
                <div class="review-author">
                  <div class="review-avatar" style="background:${colors[colorIndex]};color:${textColors[colorIndex]};">${initials}</div>
                  <div>
                    <div class="review-name">${r.prenom}</div>
                    <div class="review-city">${r.ville || 'France'}</div>
                  </div>
                </div>
              </div>
            `;
          });
        }
      })
      .catch(() => {});
  }
  

  function initHeroVideo() {
    const video = document.getElementById('hero-video');
    const videoWrap = document.getElementById('hero-video-wrap');
    const orbs = document.getElementById('hero-orbs');
  
    if (!video) return;
  
    
    video.addEventListener('canplay', () => {
      videoWrap.classList.add('loaded');
      if (orbs) orbs.classList.add('hidden');
    });
  
    video.addEventListener('error', () => {
      videoWrap.style.display = 'none';
      if (orbs) orbs.classList.remove('hidden');
    });
  
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    });
  }
  

  document.addEventListener('DOMContentLoaded', () => {
    initBubbles();
    initReveal();
    initStars();
    initHamburger();
    initHeroVideo();
    loadReviews();
  
    document.getElementById('contact-form').addEventListener('submit', submitContact);
    document.getElementById('review-form').addEventListener('submit', submitReview);
  
    const navCta = document.querySelector('.nav-cta');
    if (navCta) {
      navCta.addEventListener('click', () => {
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      });
    }
  });
  
  function closeMobileMenu() {
    document.getElementById('mobile-menu').classList.remove('open');
    document.getElementById('hamburger').classList.remove('open');
  }
  
  function initHamburger() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
  }