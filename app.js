const API = 'php/jobs.php';
let allJobs = [];
let currentJob = null;
let savedJobs = JSON.parse(localStorage.getItem('savedJobs') || '[]');
let activeFilters = {};

// ── DETECCIÓN DE DISPOSITIVO ──────────────────────────
const isMobile = () => window.innerWidth <= 768;

// ── INIT ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    loadCategorias();
    loadJobs();
    setupFilters();
    setupMobileSearch();
});

// ── CARGAR CATEGORÍAS ─────────────────────────────────
async function loadCategorias() {
    try {
        const res = await fetch(`${API}?action=categorias`);
        const json = await res.json();
        if (!json.success) return;
        const grid = document.getElementById('categoriesGrid');
        if (!grid) return;
        grid.innerHTML = json.data.map(c => `
            <a class="cat-card" onclick="filterByCategory(${c.id}, '${c.nombre}')">
                <i class="fas ${c.icono || 'fa-briefcase'}"></i>
                <span>${c.nombre}</span>
                <small>${c.total} empleos</small>
            </a>`).join('');
    } catch(e) { console.error(e); }
}

// ── CARGAR EMPLEOS ────────────────────────────────────
async function loadJobs(params = {}) {
    const list = document.getElementById('jobsList');
    list.innerHTML = '<div class="loading"><div class="spinner"></div>Buscando empleos...</div>';

    const qs = new URLSearchParams({ action: 'list', ...params }).toString();
    try {
        const res = await fetch(`${API}?${qs}`);
        const json = await res.json();
        if (!json.success) { list.innerHTML = '<div class="loading">Error al cargar empleos.</div>'; return; }
        allJobs = json.data;
        renderJobs(allJobs);
        document.getElementById('resultsCount').textContent = `${json.total} Ofertas de trabajo`;
    } catch(e) {
        list.innerHTML = '<div class="loading">No se pudo conectar al servidor.<br><small>Asegúrate de tener PHP y MySQL corriendo.</small></div>';
        // Demo mode: cargar datos de ejemplo
        loadDemoJobs();
    }
}

// ── DEMO (sin backend) ────────────────────────────────
function loadDemoJobs() {
    allJobs = [
        { id:1, titulo:'Auxiliar de Limpieza', nombre_empresa:'Retail Services SAC', verificada:1, rating:4.1, total_evaluaciones:431, ciudad:'Lima', distrito:'Miraflores', modalidad:'presencial', tipo_contrato:'planilla', jornada:'tiempo_completo', salario_min:1130, salario_max:1300, moneda:'PEN', urgente:1, destacado:1, tiempo:'Hace 24 minutos', descripcion:'Restaurante La Bonbonniere busca Auxiliar de Limpieza para sus instalaciones en Larcomar.\n\nLimpia y desinfecta las áreas asignadas, organiza el área de lavado, ordenando la batería del bar.', requisitos:'- Experiencia de 6 meses a más en esta posición\n- Disponibilidad para trabajar en horarios rotativos', beneficios:'- Planilla completa desde el primer día de trabajo\n- Alimentación cubierta al 100%\n- Línea de carrera', categoria_nombre:'Gastronomía' },
        { id:2, titulo:'Técnico de Mantenimiento', nombre_empresa:'Franquicias Unidas del Perú SAC', verificada:1, rating:4.5, total_evaluaciones:210, ciudad:'Lima', distrito:'Miraflores', modalidad:'presencial', tipo_contrato:'planilla', jornada:'tiempo_completo', salario_min:3000, salario_max:3000, moneda:'PEN', urgente:0, destacado:0, tiempo:'Hace 35 minutos', descripcion:'Franquicias Unidas del Perú SAC requiere Técnico de Mantenimiento para sus locales en Miraflores. Responsable del mantenimiento preventivo y correctivo de instalaciones.', requisitos:'- Experiencia mínima 1 año\n- Conocimientos en electricidad y gasfitería\n- Disponibilidad inmediata', beneficios:'- Sueldo fijo\n- Beneficios de ley\n- Buen clima laboral', categoria_nombre:'Logística' },
        { id:3, titulo:'Asistente de Compras', nombre_empresa:'Importante Empresa del Sector', verificada:0, rating:0, total_evaluaciones:0, ciudad:'Lima', distrito:'Miraflores', modalidad:'presencial', tipo_contrato:'planilla', jornada:'tiempo_completo', salario_min:1500, salario_max:1500, moneda:'PEN', urgente:0, destacado:0, tiempo:'Hace 35 minutos', descripcion:'Importante empresa del sector requiere Asistente de Compras con experiencia en gestión de proveedores y control de inventarios.', requisitos:'- Egresado de Administración o afines\n- Experiencia 1 año en compras\n- Manejo de Excel avanzado', beneficios:'- Beneficios de ley\n- Buen clima laboral\n- Capacitaciones', categoria_nombre:'Administración' },
        { id:4, titulo:'Bartender', nombre_empresa:'Retail Services SAC', verificada:1, rating:4.1, total_evaluaciones:431, ciudad:'Lima', distrito:'Miraflores', modalidad:'presencial', tipo_contrato:'planilla', jornada:'tiempo_completo', salario_min:1200, salario_max:1500, moneda:'PEN', urgente:1, destacado:1, tiempo:'Hace 1 horas', descripcion:'Se busca Bartender con experiencia para restaurante en Miraflores. Preparación de cócteles y atención al cliente.', requisitos:'- Experiencia mínima 1 año como bartender\n- Conocimiento de coctelería\n- Buena presencia', beneficios:'- Propinas\n- Alimentación\n- Planilla completa', categoria_nombre:'Gastronomía' },
        { id:5, titulo:'Ejecutivo de Ventas', nombre_empresa:'Franquicias Unidas del Perú SAC', verificada:1, rating:4.5, total_evaluaciones:210, ciudad:'Lima', distrito:'San Isidro', modalidad:'hibrido', tipo_contrato:'planilla', jornada:'tiempo_completo', salario_min:2000, salario_max:4000, moneda:'PEN', urgente:0, destacado:0, tiempo:'Hace 2 horas', descripcion:'Buscamos Ejecutivo de Ventas dinámico para ampliar nuestra cartera de clientes a nivel nacional.', requisitos:'- Experiencia en ventas 2 años\n- Manejo de CRM\n- Habilidades de negociación', beneficios:'- Comisiones sin techo\n- Línea de carrera\n- Capacitaciones constantes', categoria_nombre:'Ventas' },
        { id:6, titulo:'Desarrollador Web Full Stack', nombre_empresa:'Importante Empresa del Sector', verificada:0, rating:0, total_evaluaciones:0, ciudad:'Lima', distrito:'San Borja', modalidad:'remoto', tipo_contrato:'planilla', jornada:'tiempo_completo', salario_min:4000, salario_max:6000, moneda:'PEN', urgente:0, destacado:1, tiempo:'Hace 3 horas', descripcion:'Empresa tecnológica busca Desarrollador Full Stack con experiencia en React y Node.js para proyectos innovadores.', requisitos:'- React, Node.js, MySQL\n- Experiencia 2 años mínimo\n- Inglés intermedio', beneficios:'- Trabajo remoto\n- Horario flexible\n- Capacitaciones pagadas', categoria_nombre:'Tecnología' },
    ];
    renderJobs(allJobs);
    document.getElementById('resultsCount').textContent = `${allJobs.length} Ofertas de trabajo (modo demo)`;
}

// ── RENDERIZAR LISTA ──────────────────────────────────
function renderJobs(jobs) {
    const list = document.getElementById('jobsList');
    if (!jobs.length) {
        list.innerHTML = '<div class="loading">No se encontraron empleos con esos filtros.</div>';
        document.getElementById('detailContent').innerHTML = '';
        return;
    }
    list.innerHTML = jobs.map(j => jobCardHTML(j)).join('');
    // En desktop seleccionar el primero automáticamente
    if (jobs.length > 0 && !isMobile()) showDetail(jobs[0].id);
}

function jobCardHTML(j) {
    const sal = j.salario_min ? `S/ ${Number(j.salario_min).toLocaleString()} ${j.salario_max && j.salario_max != j.salario_min ? '- ' + Number(j.salario_max).toLocaleString() : ''} (Mensual)` : '';
    const isSaved = savedJobs.includes(j.id);
    return `
    <div class="job-card" id="card-${j.id}" onclick="showDetail(${j.id})">
        <div class="job-card-badges">
            ${j.urgente ? '<span class="badge badge-urgente">Se precisa Urgente</span>' : ''}
            ${j.destacado ? '<span class="badge badge-destacado">Empleo destacado</span>' : ''}
        </div>
        <h3>${j.titulo}</h3>
        <div class="company">
            <div class="rating">
                ${j.rating > 0 ? `<i class="fas fa-star"></i> ${j.rating}` : ''}
            </div>
            ${j.verificada ? '<i class="fas fa-check-circle verified"></i>' : ''}
            ${j.nombre_empresa}
        </div>
        <div class="location"><i class="fas fa-map-marker-alt"></i> ${j.distrito || ''}, ${j.ciudad}</div>
        ${sal ? `<div class="salary">${sal}</div>` : ''}
        <div class="meta">
            <span class="time">${j.tiempo || 'Reciente'}</span>
            <span class="tag">${modalidadLabel(j.modalidad)}</span>
        </div>
    </div>`;
}

// ── MOSTRAR DETALLE ───────────────────────────────────
async function showDetail(id) {
    // Marcar card activa
    document.querySelectorAll('.job-card').forEach(c => c.classList.remove('active'));
    const card = document.getElementById(`card-${id}`);
    if (card) card.classList.add('active');

    const panel = document.getElementById('detailPanel');
    const content = document.getElementById('detailContent');
    content.innerHTML = '<div class="loading"><div class="spinner"></div>Cargando...</div>';

    // En móvil: abrir panel como slide
    if (isMobile()) {
        panel.classList.add('mobile-open');
        document.body.style.overflow = 'hidden';
    }

    let job = allJobs.find(j => j.id == id);

    if (!job) {
        try {
            const res = await fetch(`${API}?action=detail&id=${id}`);
            const json = await res.json();
            job = json.data;
        } catch(e) { content.innerHTML = '<div class="loading">Error al cargar detalle.</div>'; return; }
    }

    currentJob = job;
    const isSaved = savedJobs.includes(job.id);
    const sal = job.salario_min ? `S/ ${Number(job.salario_min).toLocaleString()}${job.salario_max && job.salario_max != job.salario_min ? ' - S/ ' + Number(job.salario_max).toLocaleString() : ''} mensual` : 'No especificado';
    const initials = job.nombre_empresa ? job.nombre_empresa.substring(0,2).toUpperCase() : 'EM';

    // Actualizar título en topbar móvil
    const mobileTitle = document.getElementById('mobileDetailTitle');
    if (mobileTitle) mobileTitle.textContent = job.titulo;

    // Mostrar/ocultar barra de acción móvil
    const mobileBar = document.getElementById('mobileApplyBar');
    if (mobileBar) mobileBar.style.display = isMobile() ? 'flex' : 'none';

    // Actualizar botón guardar en barra móvil
    const mobSaveBtn = document.getElementById('mobilesSaveBtn');
    if (mobSaveBtn) {
        mobSaveBtn.className = `btn-icon ${isSaved ? 'saved' : ''}`;
        mobSaveBtn.innerHTML = `<i class="fa${isSaved ? 's' : 'r'} fa-heart"></i>`;
    }

    content.innerHTML = `
        <div class="detail-header">
            <div>
                <div class="detail-title">${job.titulo}</div>
                <div class="detail-company">
                    ${job.nombre_empresa}
                    ${job.verificada ? '<i class="fas fa-check-circle verified-badge" title="Empresa verificada"></i>' : ''}
                </div>
                ${job.rating > 0 ? `<div class="rating" style="margin-top:4px"><i class="fas fa-star"></i> ${job.rating} <span>${job.total_evaluaciones} evaluaciones</span></div>` : ''}
                <div class="detail-location"><i class="fas fa-map-marker-alt"></i> ${job.distrito || ''}, ${job.ciudad}</div>
                ${job.verificada ? '<div style="color:#1a73e8;font-size:13px;margin-top:4px"><i class="fas fa-shield-alt"></i> Empresa verificada</div>' : ''}
            </div>
            <div class="company-logo">${initials}</div>
        </div>

        <!-- Acciones solo en desktop -->
        <div class="detail-actions" id="desktopActions">
            <button class="btn-apply" onclick="openApplyModal()"><i class="fas fa-paper-plane"></i> Postularme</button>
            <button class="btn-icon ${isSaved ? 'saved' : ''}" id="saveBtn" onclick="toggleSave(${job.id})" title="Guardar empleo">
                <i class="fa${isSaved ? 's' : 'r'} fa-heart"></i>
            </button>
            <button class="btn-icon" onclick="shareJob()" title="Compartir"><i class="fas fa-share-alt"></i></button>
            <button class="btn-icon" title="Más opciones"><i class="fas fa-ellipsis-v"></i></button>
        </div>

        <div class="detail-tags">
            <div class="detail-tag"><i class="fas fa-file-contract"></i> ${contratoLabel(job.tipo_contrato)}</div>
            <div class="detail-tag"><i class="fas fa-clock"></i> ${jornadaLabel(job.jornada)}</div>
            <div class="detail-tag"><i class="fas fa-building"></i> ${modalidadLabel(job.modalidad)}</div>
            ${job.salario_min ? `<div class="detail-tag"><i class="fas fa-money-bill-wave"></i> ${sal}</div>` : ''}
        </div>

        <div class="detail-section">
            <h4>Descripción del puesto</h4>
            <p>${(job.descripcion || '').replace(/\n/g, '<br>')}</p>
        </div>

        ${job.requisitos ? `<div class="detail-section">
            <h4>Requisitos</h4>
            <p>${job.requisitos.replace(/\n/g, '<br>')}</p>
        </div>` : ''}

        ${job.beneficios ? `<div class="detail-section">
            <h4>Beneficios</h4>
            <p>${job.beneficios.replace(/\n/g, '<br>')}</p>
        </div>` : ''}

        <div class="detail-section" style="margin-top:24px;padding-top:16px;border-top:1px solid #eee">
            <p style="font-size:12px;color:#aaa">Publicado: ${job.tiempo || 'Recientemente'} &bull; ${job.vistas || 0} visualizaciones</p>
        </div>`;

    // Ocultar acciones desktop en móvil (las tiene la barra fija)
    if (isMobile()) {
        const da = document.getElementById('desktopActions');
        if (da) da.style.display = 'none';
    }
}

// ── NAVEGACIÓN MÓVIL ──────────────────────────────────
function closeMobileDetail() {
    const panel = document.getElementById('detailPanel');
    panel.classList.remove('mobile-open');
    document.body.style.overflow = '';
    const mobileBar = document.getElementById('mobileApplyBar');
    if (mobileBar) mobileBar.style.display = 'none';
}

// Cerrar con botón atrás del navegador en móvil
window.addEventListener('popstate', () => {
    if (isMobile()) closeMobileDetail();
});

function mobileNavTab(tab, el) {
    document.querySelectorAll('.mobile-nav-bar a').forEach(a => a.classList.remove('active'));
    el.classList.add('active');
    if (tab === 'buscar') {
        document.getElementById('heroQ')?.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'guardados') {
        showSavedJobs();
    }
}

function showSavedJobs() {
    if (!savedJobs.length) { showToast('No tienes empleos guardados'); return; }
    const saved = allJobs.filter(j => savedJobs.includes(j.id));
    if (!saved.length) { showToast('Carga los empleos primero'); return; }
    renderJobs(saved);
    document.getElementById('resultsCount').textContent = `${saved.length} Empleos guardados`;
    window.scrollTo({ top: document.querySelector('.main-layout').offsetTop - 10, behavior: 'smooth' });
}

// ── BÚSQUEDA MÓVIL (hero sincronizado) ───────────────
function setupMobileSearch() {
    const heroQ = document.getElementById('heroQ');
    const heroCiudad = document.getElementById('heroCiudad');
    const searchQ = document.getElementById('searchQ');
    const searchCiudad = document.getElementById('searchCiudad');
    if (heroQ && searchQ) {
        heroQ.addEventListener('input', () => searchQ.value = heroQ.value);
        searchQ.addEventListener('input', () => heroQ.value = searchQ.value);
    }
    if (heroCiudad && searchCiudad) {
        heroCiudad.addEventListener('input', () => searchCiudad.value = heroCiudad.value);
        searchCiudad.addEventListener('input', () => heroCiudad.value = searchCiudad.value);
    }
}

// ── FILTROS ───────────────────────────────────────────
function setupFilters() {
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', function() {
            const key = this.dataset.filter;
            const val = this.dataset.value;
            if (activeFilters[key] === val) {
                delete activeFilters[key];
                this.classList.remove('active');
            } else {
                document.querySelectorAll(`[data-filter="${key}"]`).forEach(b => b.classList.remove('active'));
                activeFilters[key] = val;
                this.classList.add('active');
            }
            loadJobs(activeFilters);
        });
    });
}

function filterByCategory(id, nombre) {
    activeFilters.categoria = id;
    document.getElementById('searchQ').value = nombre;
    loadJobs(activeFilters);
    document.querySelector('.main-layout')?.scrollIntoView({ behavior: 'smooth' });
}

// ── BÚSQUEDA ──────────────────────────────────────────
function doSearch() {
    const q = document.getElementById('searchQ').value.trim();
    const ciudad = document.getElementById('searchCiudad').value.trim();
    activeFilters = { ...activeFilters };
    if (q) activeFilters.q = q; else delete activeFilters.q;
    if (ciudad) activeFilters.ciudad = ciudad; else delete activeFilters.ciudad;
    loadJobs(activeFilters);
}

document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.target.id === 'searchQ' || e.target.id === 'searchCiudad')) doSearch();
});

// ── GUARDAR EMPLEO ────────────────────────────────────
function toggleSave(id) {
    if (!id) return;
    const idx = savedJobs.indexOf(id);
    if (idx === -1) {
        savedJobs.push(id);
        showToast('Empleo guardado', 'success');
    } else {
        savedJobs.splice(idx, 1);
        showToast('Empleo eliminado de guardados');
    }
    localStorage.setItem('savedJobs', JSON.stringify(savedJobs));
    const isSaved = savedJobs.includes(id);
    // Actualizar ambos botones (desktop + móvil)
    ['saveBtn', 'mobilesSaveBtn'].forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.className = `btn-icon ${isSaved ? 'saved' : ''}`;
            btn.innerHTML = `<i class="fa${isSaved ? 's' : 'r'} fa-heart"></i>`;
        }
    });
}

// ── COMPARTIR ─────────────────────────────────────────
function shareJob() {
    if (navigator.share && currentJob) {
        navigator.share({ title: currentJob.titulo, text: `${currentJob.titulo} en ${currentJob.nombre_empresa}`, url: window.location.href });
    } else {
        navigator.clipboard.writeText(window.location.href);
        showToast('Enlace copiado al portapapeles', 'success');
    }
}

// ── MODAL POSTULACIÓN ─────────────────────────────────
function openApplyModal() {
    if (!currentJob) return;
    document.getElementById('modalJobTitle').textContent = currentJob.titulo;
    document.getElementById('modalCompany').textContent = currentJob.nombre_empresa;
    document.getElementById('applyAlert').innerHTML = '';
    document.getElementById('applyForm').reset();
    document.getElementById('applyModal').classList.add('open');
}

function closeModal() {
    document.getElementById('applyModal').classList.remove('open');
}

document.getElementById('applyModal')?.addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});

async function submitApplication(e) {
    e.preventDefault();
    const nombre = document.getElementById('applyNombre').value.trim();
    const email = document.getElementById('applyEmail').value.trim();
    const carta = document.getElementById('applyCarta').value.trim();
    const alertEl = document.getElementById('applyAlert');

    if (!nombre || !email) {
        alertEl.innerHTML = '<div class="alert alert-error">Por favor completa todos los campos requeridos.</div>';
        return;
    }

    const btn = e.target.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Enviando...';

    try {
        const res = await fetch(`${API}?action=apply`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ empleo_id: currentJob.id, nombre, email, carta })
        });
        const json = await res.json();
        if (json.success) {
            alertEl.innerHTML = '<div class="alert alert-success"><i class="fas fa-check-circle"></i> ¡Postulación enviada exitosamente! La empresa se pondrá en contacto contigo.</div>';
            setTimeout(closeModal, 2500);
        } else {
            alertEl.innerHTML = `<div class="alert alert-error">${json.message || 'Error al enviar postulación.'}</div>`;
        }
    } catch(err) {
        // Demo mode
        alertEl.innerHTML = '<div class="alert alert-success"><i class="fas fa-check-circle"></i> ¡Postulación enviada! (modo demo)</div>';
        setTimeout(closeModal, 2000);
    }
    btn.disabled = false; btn.textContent = 'Enviar Postulación';
}

// ── HELPERS ───────────────────────────────────────────
function modalidadLabel(m) {
    return { presencial:'Presencial', remoto:'Remoto', hibrido:'Híbrido' }[m] || m;
}
function contratoLabel(c) {
    return { planilla:'Planilla', recibo_honorarios:'Recibo por Honorarios', practicas:'Prácticas', cas:'CAS', otro:'Otro' }[c] || c;
}
function jornadaLabel(j) {
    return { tiempo_completo:'Tiempo completo', medio_tiempo:'Medio tiempo', por_horas:'Por horas' }[j] || j;
}

function showToast(msg, type = '') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = `toast ${type} show`;
    setTimeout(() => t.classList.remove('show'), 3000);
}
