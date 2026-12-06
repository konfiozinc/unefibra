/* ============================================================
 * UneFibra SAS — Landing page
 * Toda la información editable proviene de assets/js/config.js
 * (window.UNEFIBRAS_CONFIG). Nada se hardcodea aquí.
 * ============================================================ */

(function () {
  "use strict";

  const CFG = window.UNEFIBRAS_CONFIG;

  // ---------------- Utilidades ----------------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const escHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "\'": "&#39;"
  })[char]);

  function formatoPrecio(valor) {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(valor);
  }

  // ---------------- Nav (móvil) ----------------
  function initNav() {
    const toggle = $("#nav-toggle");
    const nav = $("#nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });
    // Cerrar al tocar un enlace
    $$("a", nav).forEach((a) => a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  // ---------------- WhatsApp ----------------
  function urlWhatsApp(mensaje) {
    const numero = (CFG.whatsapp && CFG.whatsapp.numero) || "573044654987";
    return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
  }

  function initWhatsApp() {
    $$(".js-whatsapp").forEach((el) => {
      const mensaje = el.dataset.mensaje || CFG.whatsapp.mensajeDefault;
      el.href = urlWhatsApp(mensaje);
      el.target = "_blank";
      el.rel = "noopener";
    });
  }

  // ---------------- Contacto protegido ----------------
  // Los teléfonos, el correo y la dirección NO viven en el HTML: se leen de
  // config.js y se inyectan aquí, así no quedan expuestos como texto plano.
  function initContacto() {
    const emp = CFG.empresa || {};

    // Botón "Llamar" → tel: (número principal de llamadas)
    const tel = telHref(emp.telefono || (emp.telefonos && emp.telefonos[0]));
    if (tel) $$(".js-tel").forEach((el) => { el.href = tel; });

    // Botón "Correo" → mailto:
    if (emp.email) {
      const asunto = encodeURIComponent("Solicitud de información — UneFibra");
      const cuerpo = encodeURIComponent("Hola, me interesa conocer más sobre los planes de Internet por fibra óptica de UneFibra.");
      $$(".js-mail").forEach((el) => { el.href = `mailto:${emp.email}?subject=${asunto}&body=${cuerpo}`; });
    }

    // Botón "Ver ubicación" → Google Maps.
    // Se apunta a la ZONA DE COBERTURA (Robledo / occidente de Medellín), no a la
    // dirección de la oficina: esa sigue sin confirmar y no queremos mandar a un
    // cliente a una dirección equivocada. Si algún día se confirma la dirección,
    // se puede cambiar aquí.
    const zonaMapa = (CFG.cobertura && CFG.cobertura.zonaMapa) || emp.direccion;
    if (zonaMapa) {
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(zonaMapa)}`;
      $$(".js-mapa").forEach((el) => { el.href = url; el.target = "_blank"; el.rel = "noopener"; });
    }
  }

  // ---------------- Datos de empresa ----------------
  // Convierte "321 749 0310" en un enlace tel: internacional (+57).
  function telHref(numero) {
    const limpio = String(numero || "").replace(/[^\d+]/g, "");
    if (!limpio) return null;
    return limpio.startsWith("+") ? `tel:${limpio}` : `tel:+57${limpio}`;
  }

  function initEmpresa() {
    const emp = CFG.empresa || {};
    const set = (sel, val) => { const el = $(sel); if (el && val != null) el.textContent = val; };

    set(".js-emp-email", emp.email);
    set(".js-emp-direccion", emp.direccion);
    set(".js-emp-horario", emp.horario);
    set(".js-emp-legal", emp.nombreLegal);
    set(".js-emp-nit", emp.nit ? `NIT: ${emp.nit}` : "NIT: [NIT]");

    // Teléfonos: texto + enlace tel: (los dos primeros de config.js)
    const tels = (emp.telefonos && emp.telefonos.length) ? emp.telefonos : [emp.telefono];
    [".js-emp-telefono", ".js-emp-telefono-2"].forEach((sel, i) => {
      const el = $(sel);
      if (!el || !tels[i]) return;
      el.textContent = tels[i];
      const href = telHref(tels[i]);
      if (href) el.href = href;
    });

    // Email: texto + enlace mailto:
    const mail = $(".js-emp-email");
    if (mail && emp.email) mail.href = `mailto:${emp.email}`;

    // El título SEO manda: no se sobrescribe con el nombre/slogan.
    if (CFG.seo && CFG.seo.titulo) {
      document.title = CFG.seo.titulo;
    } else if (emp.nombre) {
      document.title = `${emp.nombre} — ${emp.slogan} en ${emp.ciudad}`;
    }
  }

  // ---------------- Redes sociales ----------------
  // Solo se pintan cuando `empresa.redes.confirmadas` es true: así la
  // landing nunca enlaza a cuentas inexistentes o de terceros.
  const ICONOS_REDES = {
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2V10H7.5v3h2.7v8h3.3z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.9" r="1.1" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16.6 3h-2.8v11.3a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .7.1V8.9a5.5 5.5 0 0 0-.7 0 5.5 5.5 0 1 0 5.5 5.5V8.6c1 .8 2.2 1.3 3.6 1.3V7.1a3.9 3.9 0 0 1-3.7-4.1z"/></svg>'
  };
  const NOMBRES_REDES = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok" };

  function initRedes() {
    const cont = $("#footer-redes");
    const redes = CFG.empresa && CFG.empresa.redes;
    if (!cont || !redes || !redes.confirmadas) return;

    const html = Object.keys(NOMBRES_REDES)
      .filter((k) => typeof redes[k] === "string" && /^https?:\/\//i.test(redes[k]) && !/TODO/i.test(redes[k]))
      .map((k) => `<li><a href="${escHtml(redes[k])}" target="_blank" rel="noopener noreferrer me" aria-label="UneFibra en ${NOMBRES_REDES[k]} (se abre en una pestaña nueva)">${ICONOS_REDES[k]}</a></li>`)
      .join("");

    if (!html) return;
    cont.innerHTML = html;
    cont.hidden = false;
  }

  // ---------------- Planes ----------------
  function renderPlan(plan) {
    const precio = formatoPrecio(plan.precio);
    const duracion = plan.duracion || 30;
    const beneficios = (CFG.planBeneficios || plan.beneficios || []).map((b) => `<li>${escHtml(b)}</li>`).join("");

    return `
      <article class="plan-card${plan.destacado ? " plan-card--featured" : ""}">
        <h3 class="plan-card__name">${escHtml(plan.nombre)}</h3>
        <span class="plan-card__tech">${escHtml(plan.tecnologia || "Fibra óptica")}</span>
        <p class="plan-card__price">${precio} <span>COP / ${duracion} ${escHtml(plan.unidadDuracion || "días")}</span></p>
        <p class="plan-card__desc">${escHtml(plan.descripcion || "")}</p>
        <ul class="plan-card__list">${beneficios}</ul>
        <a class="btn btn--primary btn--block js-whatsapp" href="#"
           data-mensaje="Hola, me interesa el plan de ${escHtml(plan.nombre)} de UneFibra (${precio} por ${duracion} días).">
          Quiero este plan
        </a>
      </article>`;
  }

  function initPlanes() {
    const cont = $("#planes-container");
    if (!cont) return;
    const planes = (CFG.planes && CFG.planes.length) ? CFG.planes : [];
    cont.innerHTML = planes.map((p) => renderPlan(p)).join("");

    // Los botones "Quiero este plan" se acaban de crear: sin esta llamada
    // se quedaban con href="#" (enlace muerto) porque initWhatsApp() ya
    // había corrido antes de que existieran en el DOM.
    initWhatsApp();

    // Velocidad máxima mostrada en el hero (señal visual)
    const vel = $(".js-velocidad");
    if (vel && planes.length) vel.textContent = planes[planes.length - 1].velocidad || "—";

    // Repoblar select de plan de interés
    const select = $("#plan-interes");
    if (select) {
      (CFG.planesInteres || planes.map((p) => p.nombre)).forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p;
        opt.textContent = p;
        select.appendChild(opt);
      });
    }

    // Repoblar barrios sugeridos.
    // Si no hay lista propia, se usan los sectores con cobertura real:
    // así el formulario nunca sugiere zonas donde no hay servicio.
    const dl = $("#barrios");
    if (dl) {
      const sugeridos = (CFG.barriosSugeridos && CFG.barriosSugeridos.length)
        ? CFG.barriosSugeridos
        : ((CFG.cobertura && CFG.cobertura.zonas) || []);
      dl.innerHTML = ""; // evita duplicar si el HTML ya trae opciones
      sugeridos.forEach((b) => {
        const opt = document.createElement("option");
        opt.value = b;
        dl.appendChild(opt);
      });
    }
  }

  // ---------------- Cobertura ----------------
  function initCobertura() {
    const nota = $(".js-cobertura-nota");
    if (nota && CFG.cobertura) nota.textContent = CFG.cobertura.nota;

    const zonas = $(".js-cobertura-zonas");
    if (zonas && CFG.cobertura && CFG.cobertura.zonas) {
      zonas.innerHTML = CFG.cobertura.zonas.map((z) => `<li>${escHtml(z)}</li>`).join("");
    }
  }

  // ---------------- Firebase (carga diferida) ----------------
  // Antes se inyectaba con document.write, lo que bloqueaba el parser:
  // si gstatic.com tardaba en responder, la página se quedaba sin
  // JavaScript (sin planes, sin enlaces de WhatsApp y sin formulario).
  // Ahora se carga cuando la página ya está visible o al interactuar
  // con el formulario, y el sitio funciona igual si nunca llega.
  const FIREBASE_SCRIPTS = [
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"
  ];

  // App Check solo si hay una site key real de reCAPTCHA v3. Con la clave
  // vacía o el placeholder no se carga ningún script extra (el sitio se
  // comporta exactamente igual que antes de existir esta función).
  const AC = CFG.appCheck || {};
  const APPCHECK_ACTIVO = !!AC.habilitado && /^6L[\w-]{20,}$/.test(String(AC.siteKey || ""));
  if (APPCHECK_ACTIVO) {
    FIREBASE_SCRIPTS.splice(
      FIREBASE_SCRIPTS.length - 1,
      0,
      "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check-compat.js"
    );
  }

  function cargarFirebase() {
    if (cargarFirebase.promesa) return cargarFirebase.promesa;

    const cfg = CFG.firebase || {};
    if (!cfg.habilitado) {
      cargarFirebase.promesa = Promise.resolve(null);
      return cargarFirebase.promesa;
    }

    cargarFirebase.promesa = FIREBASE_SCRIPTS
      .reduce((cadena, url) => cadena.then(() => new Promise((res) => {
        const s = document.createElement("script");
        s.src = url;
        s.async = false;
        s.onload = () => res(true);
        s.onerror = () => res(false); // sin Firebase el formulario sigue por WhatsApp
        document.head.appendChild(s);
      })), Promise.resolve())
      .then(() => {
        if (!window.firebase) return null;
        try {
          if (!firebase.apps.length) firebase.initializeApp(cfg.config);
          // App Check debe activarse ANTES de la primera lectura/escritura
          // en Firestore; si falla, el formulario sigue funcionando.
          if (APPCHECK_ACTIVO && typeof firebase.appCheck === "function") {
            try {
              firebase.appCheck().activate(AC.siteKey, true);
            } catch (e) {
              // App Check es una defensa adicional. Si su inicialización falla
              // o todavía está en preparación, no debe desactivar Firestore ni
              // impedir que el formulario use su respaldo de WhatsApp.
              console.warn("App Check no se pudo activar; el formulario continuará.", e);
            }
          }
          return firebase.firestore();
        } catch (e) {
          console.warn("Firebase no se pudo inicializar; se usará WhatsApp como respaldo.", e);
          return null;
        }
      });

    return cargarFirebase.promesa;
  }

  function programarCargaFirebase() {
    const cfg = CFG.firebase || {};
    if (!cfg.habilitado) return;
    if ("requestIdleCallback" in window) {
      requestIdleCallback(() => cargarFirebase(), { timeout: 3000 });
    } else {
      window.addEventListener("load", () => setTimeout(() => cargarFirebase(), 1200), { once: true });
    }
  }

  // ---------------- Formulario "Quiero Internet" ----------------
  function initForm() {
    const form = $("#form-solicitud");
    if (!form) return;
    const status = $("#form-status");
    const btn = $("#form-submit");
    const fallback = $("#form-wa-fallback");
    const TIEMPO_MINIMO_FORMULARIO_MS = 2500;
    const ESPERA_ENTRE_SOLICITUDES_MS = 60000;
    const CLAVE_ULTIMO_ENVIO = "unefibra_form_ultimo_envio";
    const formularioListoEn = Date.now();

    function ultimoEnvioLocal() {
      try {
        return Number(localStorage.getItem(CLAVE_ULTIMO_ENVIO)) || 0;
      } catch (e) {
        return 0;
      }
    }

    function registrarEnvioLocal() {
      try {
        localStorage.setItem(CLAVE_ULTIMO_ENVIO, String(Date.now()));
      } catch (e) {
        // El control de frecuencia local es opcional (p. ej., navegación privada).
      }
    }

    // ---------------- Datos de dirección (tarea 3) ----------------
    // En una casa no hay torre ni apartamento: exigirlos siempre obligaría a
    // inventar datos ("N/A") o a perder el contacto. Se piden solo cuando el tipo
    // de vivienda los tiene. El interruptor general vive en config.js
    // (formulario.camposDireccionObligatorios) para poder relajarlo sin tocar la
    // validación.
    const selVivienda = form.querySelector('[name="tipoVivienda"]');
    const filaEdificio = $("#fila-edificio");
    const filaApartamento = $("#fila-apartamento");
    const DIRECCION_OBLIGATORIA = !CFG.formulario ||
      CFG.formulario.camposDireccionObligatorios !== false;

    const esEdificio = () => !!selVivienda &&
      (selVivienda.value === "edificio" || selVivienda.value === "unidad");

    function refrescarDireccion() {
      const edificio = esEdificio();
      if (filaEdificio) filaEdificio.hidden = !edificio;
      if (filaApartamento) filaApartamento.hidden = !edificio;
      // El atributo required se pone y se quita: los campos ocultos no deben
      // bloquear el envío, pero sí los visibles.
      ["edificioUnidad", "torre", "apartamento"].forEach((nombre) => {
        const el = form.querySelector(`[name="${nombre}"]`);
        if (el) el.required = edificio && DIRECCION_OBLIGATORIA;
      });
    }

    if (selVivienda) selVivienda.addEventListener("change", refrescarDireccion);
    refrescarDireccion();

    const NOMBRES_VIVIENDA = { casa: "Casa", edificio: "Edificio", unidad: "Unidad residencial" };

    // Campos obligatorios: el barrio sirve para verificar cobertura y la
    // dirección para agendar la instalación.
    function camposObligatorios() {
      const lista = [
        { campo: "nombre", etiqueta: "tu nombre" },
        { campo: "telefono", etiqueta: "tu teléfono" },
        { campo: "barrio", etiqueta: "tu barrio" }
      ];
      if (!DIRECCION_OBLIGATORIA) return lista;
      lista.push({ campo: "tipoVivienda", etiqueta: "el tipo de vivienda" });
      lista.push({ campo: "direccion", etiqueta: "tu dirección" });
      if (esEdificio()) {
        lista.push({ campo: "edificioUnidad", etiqueta: "el edificio o unidad residencial" });
        lista.push({ campo: "torre", etiqueta: "la torre" });
        lista.push({ campo: "apartamento", etiqueta: "el apartamento" });
      }
      return lista;
    }

    const firebaseActivo = CFG.firebase && CFG.firebase.habilitado;
    let db = null;

    // Firebase puede llegar después del primer render (carga diferida).
    // Se espera con un límite: si no está listo, la solicitud ya se envió
    // por WhatsApp y no se hace esperar al usuario.
    async function obtenerDb(limiteMs = 7000) {
      if (db) return db;
      db = await Promise.race([
        cargarFirebase(),
        new Promise((res) => setTimeout(() => res(null), limiteMs))
      ]);
      return db;
    }

    // Al primer contacto con el formulario, adelantamos la carga de Firebase.
    if (firebaseActivo) {
      form.addEventListener("focusin", () => cargarFirebase(), { once: true });
      form.addEventListener("pointerdown", () => cargarFirebase(), { once: true });
    }

    // Mensaje de WhatsApp construido con los datos del formulario.
    function mensajeSolicitud(datos) {
      return [
        "Hola, quiero solicitar Internet por fibra óptica de UneFibra.",
        datos.nombre ? `Nombre: ${datos.nombre}` : "",
        datos.telefono ? `Teléfono: ${datos.telefono}` : "",
        datos.whatsapp ? `WhatsApp: ${datos.whatsapp}` : "",
        datos.barrio ? `Barrio: ${datos.barrio}` : "",
        datos.ciudad ? `Ciudad: ${datos.ciudad}` : "",
        datos.direccion ? `Dirección: ${datos.direccion}` : "",
        datos.tipoVivienda
          ? `Tipo de vivienda: ${NOMBRES_VIVIENDA[datos.tipoVivienda] || datos.tipoVivienda}` : "",
        datos.edificioUnidad ? `Edificio/Unidad: ${datos.edificioUnidad}` : "",
        datos.torre ? `Torre: ${datos.torre}` : "",
        datos.apartamento ? `Apartamento: ${datos.apartamento}` : "",
        datos.planInteres ? `Plan: ${datos.planInteres}` : "",
        datos.observaciones ? `Observaciones: ${datos.observaciones}` : ""
      ].filter(Boolean).join("\n");
    }

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      status.className = "form__note";
      status.textContent = "";
      if (fallback) {
        fallback.hidden = true;
        fallback.removeAttribute("href");
      }

      const data = Object.fromEntries(new FormData(form).entries());

      // Honeypot anti-spam (tarea 3.6): un humano nunca rellena el campo
      // oculto. Si trae datos, se descarta en silencio (sin avisar al bot)
      // y no se envía nada a WhatsApp ni a Firestore.
      if ((data.website || "").trim()) {
        status.textContent = "Solicitud recibida. Te contactaremos pronto.";
        status.className = "form__note ok";
        form.reset();
        return;
      }

      // Reto de tiempo básico contra bots que cargan el formulario y lo envían
      // inmediatamente. Es una barrera de cliente, no sustituye App Check.
      if (Date.now() - formularioListoEn < TIEMPO_MINIMO_FORMULARIO_MS) {
        status.textContent = "Espera un momento antes de enviar tu solicitud.";
        status.className = "form__note err";
        return;
      }

      // Evita envíos repetidos desde el mismo navegador después de un registro
      // correcto. El servidor sigue siendo necesario para frenar clientes falsos.
      const esperaRestante = ESPERA_ENTRE_SOLICITUDES_MS - (Date.now() - ultimoEnvioLocal());
      if (esperaRestante > 0) {
        status.textContent = "Ya recibimos una solicitud desde este navegador. Intenta de nuevo en un minuto.";
        status.className = "form__note err";
        return;
      }

      // Medición de conversión (inerte si no hay analytics configurado).
      window.ufTrack && window.ufTrack("form_submit", {});

      const limpio = (k) => (data[k] || "").trim();
      const nombre = limpio("nombre");
      const telefono = limpio("telefono");
      const barrio = limpio("barrio");
      data.nombre = nombre;
      data.telefono = telefono;
      data.barrio = barrio;

      // Validación: que los campos clave no estén vacíos. La lista se arma según
      // el tipo de vivienda, así que en casa no se exigen torre ni apartamento.
      const faltan = camposObligatorios().filter((f) => !String(data[f.campo] || "").trim());
      if (faltan.length) {
        status.textContent = `Por favor completa ${faltan.map((f) => f.etiqueta).join(", ")}.`;
        status.className = "form__note err";
        const primerCampo = form.querySelector(`[name="${faltan[0].campo}"]`);
        if (primerCampo) primerCampo.focus();
        return;
      }

      // 1) WhatsApp: se abre con los datos ya cargados.
      //    Se hace dentro del gesto del usuario para que el navegador no lo bloquee.
      const url = urlWhatsApp(mensajeSolicitud(data));
      const ventana = window.open(url, "_blank");
      if (ventana) {
        try { ventana.opener = null; } catch (e) { /* sin acceso: no es crítico */ }
        status.textContent = "Abrimos WhatsApp con tus datos para completar la solicitud.";
        status.className = "form__note ok";
      } else {
        // Ventana bloqueada: se ofrece el enlace directo.
        if (fallback) {
          fallback.href = url;
          fallback.hidden = false;
        }
        status.textContent = "Tu navegador bloqueó la ventana de WhatsApp.";
        status.className = "form__note err";
      }

      // 2) Si hay backend, la solicitud también queda registrada en Firestore.
      btn.disabled = true;
      btn.textContent = "Enviando…";

      try {
        const baseDatos = await obtenerDb();
        if (baseDatos) {
          // Firestore: colección solicitudes_contacto con estado NUEVA
          await baseDatos.collection("solicitudes_contacto").add({
            nombre,
            telefono,
            whatsapp: limpio("whatsapp") || telefono,
            direccion: limpio("direccion") || null,
            barrio,
            ciudad: limpio("ciudad") || "Medellín",
            // Datos de dirección: en una casa, edificio/torre/apartamento se
            // guardan en null (no se inventan valores). El tipo de vivienda se
            // guarda siempre, para saber por qué faltan esos campos.
            tipoVivienda: limpio("tipoVivienda") || null,
            edificioUnidad: limpio("edificioUnidad") || null,
            torre: limpio("torre") || null,
            apartamento: limpio("apartamento") || null,
            planInteres: data.planInteres || null,
            observaciones: limpio("observaciones") || null,
            estado: "NUEVA",
            createdAt: new Date().toISOString()
          });
          registrarEnvioLocal();
          status.textContent = ventana
            ? "¡Solicitud registrada! Completa el envío en la pestaña de WhatsApp."
            : "¡Solicitud registrada! Te contactaremos pronto.";
          status.className = "form__note ok";
          form.reset();
        } else if (!ventana) {
          console.warn("Sin Firebase y con WhatsApp bloqueado: la solicitud no se pudo enviar.");
        } else {
          // Si Firebase está apagado, el envío se completa por WhatsApp.
          registrarEnvioLocal();
        }
      } catch (err) {
        console.error("Error al enviar la solicitud:", err);
        if (!ventana) {
          status.textContent = "No fue posible enviar la solicitud. Intenta nuevamente.";
          status.className = "form__note err";
        } else {
          console.warn("Falló el registro en Firestore, pero WhatsApp sí se abrió.");
        }
      } finally {
        btn.disabled = false;
        btn.textContent = "Solicitar información";
      }
    });
  }

  // ---------------- PWA ----------------
  // ---------------- Verificador de cobertura (modal) ----------------
  // Compara lo que escribe el visitante con cobertura.zonas (config.js).
  // Es un ORIENTADOR comercial, no un diagnóstico técnico: si no hay
  // coincidencia, se ofrece verificar con el equipo (no se niega el servicio).
  function normalizar(texto) {
    return (texto || "")
      .toString()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function initCoberturaModal() {
    const modal = $("#modal-cobertura");
    const btnAbrir = $("#btn-cobertura");
    /* KZ-UNEFIBRA-FASE1 · Abren el verificador tanto el botón del hero como la
       píldora del grupo flotante. Es la MISMA lógica: no se duplica nada. */
    const abridores = $$("#btn-cobertura, .js-abre-cobertura");
    if (!modal || !abridores.length) return;
    /* A quién devolver el foco al cerrar: el último que abrió. */
    let ultimoAbridor = btnAbrir;

    const input = $("#cob-sector");
    const lista = $("#cob-lista");
    const resultado = $("#cob-resultado");
    const cta = $("#cob-cta");
    const btnVerificar = $("#cob-verificar");
    const btnCerrar = $("#cob-cerrar");
    const zonas = (CFG.cobertura && CFG.cobertura.zonas) || [];

    if (lista) {
      zonas.forEach((z) => {
        const opt = document.createElement("option");
        opt.value = z;
        lista.appendChild(opt);
      });
    }

    function abrirModal() {
      modal.hidden = false;
      document.body.classList.add("modal-open");
      resultado.textContent = "";
      resultado.className = "modal__msg";
      cta.hidden = true;
      if (input) { input.value = ""; input.focus(); }
    }

    function cerrarModal() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      if (ultimoAbridor && typeof ultimoAbridor.focus === "function") ultimoAbridor.focus();
    }

    function verificar() {
      const valor = normalizar(input && input.value);
      if (!valor) {
        resultado.textContent = "Escribe tu barrio o sector para verificar.";
        resultado.className = "modal__msg warn";
        cta.hidden = true;
        return;
      }

      const encontrado = zonas.find((z) => {
        const nz = normalizar(z);
        return nz === valor || nz.indexOf(valor) !== -1 || valor.indexOf(nz) !== -1;
      });

      if (encontrado) {
        resultado.textContent = "🟢 ¡Sí! Tenemos cobertura registrada en " + encontrado + ". Solicita tu instalación.";
        resultado.className = "modal__msg ok";
        cta.hidden = false;
        cta.textContent = "Solicitar instalación por WhatsApp";
        cta.dataset.mensaje = "Hola, quiero contratar Internet UneFibra. Vivo en " + encontrado + " y quiero confirmar cobertura e instalación.";
      } else {
        resultado.textContent = "🟡 Aún no tenemos cobertura registrada en ese sector. Escríbenos y lo verificamos con el equipo técnico.";
        resultado.className = "modal__msg warn";
        cta.hidden = false;
        cta.textContent = "Consultar por WhatsApp";
        cta.dataset.mensaje = "Hola, quiero saber si UneFibra tiene cobertura en " + ((input && input.value) || "mi sector") + ".";
      }
      initWhatsApp(); // reconstruye el href del CTA con el mensaje contextual
    }

    abridores.forEach((b) => b.addEventListener("click", () => { ultimoAbridor = b; abrirModal(); }));
    if (btnCerrar) btnCerrar.addEventListener("click", cerrarModal);
    if (btnVerificar) btnVerificar.addEventListener("click", verificar);
    if (input) {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); verificar(); }
      });
    }
    modal.addEventListener("click", (e) => { if (e.target === modal) cerrarModal(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) cerrarModal();
    });
  }

  // ---------------- Analytics (tarea 3.1) ----------------
  // GA4 y Meta Pixel SOLO se cargan si se cumplen las dos condiciones:
  //   1) config.js trae los IDs, y
  //   2) el visitante ACEPTÓ el aviso de cookies.
  // Sin aceptación no se inyecta ningún script externo: ni peticiones
  // fallidas ni rastreo sin autorización (Ley 1581 de 2012).
  const CLAVE_CONSENTIMIENTO = "unefibra_medicion";

  function decisionCookies() {
    try { return localStorage.getItem(CLAVE_CONSENTIMIENTO); } catch (e) { return null; }
  }

  function guardarDecisionCookies(valor) {
    try { localStorage.setItem(CLAVE_CONSENTIMIENTO, valor); } catch (e) { /* navegación privada */ }
  }

  /** Aviso discreto, solo si hay algo que medir y aún no hay decisión. */
  function initAvisoCookies() {
    const cfg = CFG.analytics || {};
    const hayMedicion = !!((cfg.ga4Id || "").trim() || (cfg.metaPixelId || "").trim());
    if (!hayMedicion || decisionCookies()) return;

    const aviso = document.createElement("div");
    aviso.className = "cookies";
    aviso.setAttribute("role", "dialog");
    aviso.setAttribute("aria-label", "Aviso de cookies");
    aviso.innerHTML =
      "<p>Usamos cookies de medición (Google Analytics) para saber cómo se usa la página y " +
      "mejorarla. No las usamos para publicidad ni para vender datos. " +
      '<a href="politica-de-privacidad.html">Política de privacidad</a>.</p>' +
      '<div class="cookies__acciones">' +
      '<button type="button" class="btn btn--ghost" data-cookies="no">Rechazar</button>' +
      '<button type="button" class="btn btn--primary" data-cookies="si">Aceptar</button>' +
      "</div>";
    document.body.appendChild(aviso);

    // Mientras el aviso está visible, los botones flotantes se suben lo que él
    // mida (variable CSS --alto-aviso): en móvil el aviso es alto y, sin esto,
    // tapaba el botón de WhatsApp y el de volver arriba.
    // KZ-UNEFIBRA-UI-002 · además se reserva su alto al final del documento
    // (`body.con-aviso`), para que el último contenido se pueda subir por encima
    // y nada quede atrapado debajo del aviso.
    const ajustarHueco = () => {
      if (!aviso.isConnected) return;
      const alto = Math.round(aviso.getBoundingClientRect().height);
      document.documentElement.style.setProperty("--alto-aviso", alto + "px");
    };
    document.body.classList.add("con-aviso");
    window.requestAnimationFrame(ajustarHueco);
    window.addEventListener("resize", ajustarHueco, { passive: true });

    aviso.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cookies]");
      if (!b) return;
      const decision = b.getAttribute("data-cookies");
      guardarDecisionCookies(decision);
      aviso.remove();
      document.body.classList.remove("con-aviso");
      document.documentElement.style.setProperty("--alto-aviso", "0px");
      window.removeEventListener("resize", ajustarHueco);
      if (decision === "si") cargarMedicion();
    });
  }

  /** Inyecta los scripts de medición. Solo se llama con consentimiento. */
  function cargarMedicion() {
    const cfg = CFG.analytics || {};
    const ga4 = (cfg.ga4Id || "").trim();
    const pixel = (cfg.metaPixelId || "").trim();

    if (ga4) {
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga4);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", ga4);
    }

    if (pixel) {
      /* Snippet oficial del píxel de Meta */
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n;
        n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v;
        s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", pixel);
      window.fbq("track", "PageView");
    }
  }

  function initAnalytics() {
    initAvisoCookies();
    if (decisionCookies() === "si") cargarMedicion();

    // Medidor unificado: no hace nada si no hay destino cargado.
    window.ufTrack = function (evento, params) {
      try {
        if (window.gtag) window.gtag("event", evento, params || {});
        if (window.fbq) window.fbq("trackCustom", evento, params || {});
      } catch (e) { /* sin analytics: silencio */ }
    };

    // Eventos pedidos: clic en CTA (cta_click), formulario (form_submit,
    // disparado en initForm) y visualización del QR (qr_view).
    document.addEventListener("click", (e) => {
      const el = e.target.closest(".btn, .js-whatsapp, .js-tel, .js-mail");
      if (!el) return;
      window.ufTrack("cta_click", {
        texto: (el.textContent || "").trim().slice(0, 40),
        destino: el.getAttribute("href") || ""
      });
    }, { passive: true });

    const qr = document.querySelector("img[alt*='QR' i], .qr img, .qr__img");
    if (qr && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { window.ufTrack("qr_view", {}); io.disconnect(); }
        });
      });
      io.observe(qr);
    }
  }

  // ---------------- Recomendador de velocidad ----------------
  // Orientador COMERCIAL por reglas — NO es un diagnóstico técnico.
  // Suma 3 respuestas (3 a 9 puntos) y sugiere uno de los planes reales.
  function initRecomendador() {
    const btn = $("#reco-ver");
    if (!btn) return;

    const selPersonas = $("#reco-personas");
    const selEquipos = $("#reco-equipos");
    const selUso = $("#reco-uso");
    const salida = $("#reco-resultado");
    const cta = $("#reco-cta");
    const planes = (CFG.planes || []).slice().sort((a, b) => a.precio - b.precio);

    btn.addEventListener("click", () => {
      if (!planes.length) return;

      const puntaje = Number((selPersonas && selPersonas.value) || 1)
        + Number((selEquipos && selEquipos.value) || 1)
        + Number((selUso && selUso.value) || 0);

      let indice;
      if (puntaje <= 4) indice = 0;
      else if (puntaje <= 6) indice = 1;
      else if (puntaje <= 8) indice = 2;
      else indice = 3;

      const plan = planes[Math.min(indice, planes.length - 1)];
      salida.innerHTML = "Según tus respuestas te sugerimos <strong>" + escHtml(plan.nombre) + "</strong> (" +
        escHtml(plan.velocidad) + "). Es una orientación comercial: si tienes dudas, escríbenos y lo revisamos contigo.";

      if (cta) {
        cta.hidden = false;
        cta.dataset.mensaje = "Hola, según el recomendador de la web me interesa el plan " + plan.nombre +
          " de UneFibra. ¿Me confirman cobertura e instalación?";
        initWhatsApp();
      }
      window.ufTrack && window.ufTrack("plan_select", { plan: plan.nombre });
    });
  }

  // ---------------- Calculadora de ahorro ----------------
  // Honestidad de datos: NO se inventan precios de la competencia. Se compara el
  // valor que el visitante escribe contra los precios publicados en
  // config.js → planes. Si el plan elegido sale MÁS CARO, se dice con claridad:
  // la calculadora no está para engañar a nadie.
  function initCalculadora() {
    const form = $("#form-ahorro");
    const sel = $("#ahorro-plan");
    const input = $("#ahorro-pago");
    const btn = $("#ahorro-ver");
    const salida = $("#ahorro-resultado");
    const cta = $("#ahorro-cta");
    const planes = Array.isArray(CFG.planes) ? CFG.planes : [];
    if (!form || !sel || !input || !salida || !planes.length) return;

    // El <select> se repinta desde config.js: una sola fuente para los precios.
    sel.innerHTML = planes
      .map((p, i) => `<option value="${i}">${p.nombre} — ${formatoPrecio(p.precio)}/mes</option>`)
      .join("");
    const iDestacado = planes.findIndex((p) => p.destacado);
    if (iDestacado >= 0) sel.value = String(iDestacado);

    function calcular() {
      const plan = planes[Number(sel.value)] || planes[0];
      const pago = Number(String(input.value).replace(/[^\d]/g, ""));

      // Sin dato válido no se muestra resultado: nada de cifras inventadas.
      if (!pago || pago <= 0) {
        salida.className = "ahorro__result";
        salida.textContent = "Escribe cuánto pagas hoy para ver la diferencia.";
        if (cta) cta.hidden = true;
        return;
      }

      const diferencia = pago - plan.precio;
      const alAnio = Math.abs(diferencia) * 12;

      if (diferencia > 0) {
        salida.className = "ahorro__result ahorro__result--ok";
        salida.innerHTML =
          `<strong>Ahorrarías ${formatoPrecio(diferencia)} al mes</strong> con ${escHtml(plan.nombre)}. ` +
          `Son <strong>${formatoPrecio(alAnio)} al año</strong> frente a lo que pagas hoy.`;
      } else if (diferencia === 0) {
        salida.className = "ahorro__result";
        salida.innerHTML =
          `Con ${escHtml(plan.nombre)} pagarías prácticamente lo mismo que hoy, ` +
          `pero con fibra óptica de ${escHtml(plan.velocidad)}.`;
      } else {
        salida.className = "ahorro__result ahorro__result--warn";
        salida.innerHTML =
          `${escHtml(plan.nombre)} cuesta ${formatoPrecio(-diferencia)} más al mes que lo que pagas hoy. ` +
          `Compara con un plan menor de la lista o escríbenos y lo revisamos contigo.`;
      }

      if (cta) {
        cta.hidden = false;
        cta.dataset.mensaje = "Hola, usé la calculadora de la web: hoy pago " +
          formatoPrecio(pago) + " y me interesa el plan " + plan.nombre +
          " de UneFibra. ¿Me confirman cobertura e instalación?";
        initWhatsApp();
      }

      window.ufTrack && window.ufTrack("calculo_ahorro", {
        plan: plan.nombre,
        ahorro_mes: diferencia
      });
    }

    btn.addEventListener("click", calcular);
    form.addEventListener("submit", (e) => { e.preventDefault(); calcular(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); calcular(); }
    });
  }

  // ---------------- Reseñas y testimonios reales ----------------
  // Integridad de datos: aquí solo entra contenido verificable. Si el cliente
  // todavía no tiene perfil de Google ni testimonios entregados, la sección
  // queda OCULTA en vez de mostrar prueba social inventada.
  function initResenas() {
    const seccion = $("#testimonios");
    if (!seccion) return;

    const gr = (CFG.empresa && CFG.empresa.googleResenas) || {};
    const bloque = $("#resenas");
    let hay = false;

    // 1) Reseñas de Google: solo si hay enlaces reales configurados.
    if (bloque && (gr.urlPerfil || gr.urlResena)) {
      bloque.hidden = false;
      hay = true;

      const perfil = $("#resenas-perfil");
      if (perfil) {
        if (gr.urlPerfil) { perfil.href = gr.urlPerfil; perfil.hidden = false; }
        else perfil.remove();
      }

      const escribir = $("#resenas-escribir");
      if (escribir) {
        if (gr.urlResena) { escribir.href = gr.urlResena; escribir.hidden = false; }
        else escribir.remove();
      }

      // Puntaje y cantidad SOLO si el cliente los confirmó como números reales.
      const score = $("#resenas-score");
      if (score) {
        const partes = [];
        if (typeof gr.puntaje === "number") partes.push(gr.puntaje.toFixed(1) + " / 5 en Google");
        if (typeof gr.cantidad === "number") {
          partes.push(gr.cantidad + (gr.cantidad === 1 ? " reseña" : " reseñas"));
        }
        if (partes.length) {
          score.textContent = partes.join(" · ");
          score.hidden = false;
        } else {
          score.remove();
        }
      }
    }

    // 2) Testimonios reales entregados por el cliente (config.js → testimonios).
    const grid = $("#testimonios-grid");
    const lista = Array.isArray(CFG.testimonios) ? CFG.testimonios : [];
    if (grid && lista.length) {
      grid.hidden = false;
      hay = true;
      grid.innerHTML = lista.map((t) => {
        const iniciales = t.iniciales || String(t.nombre || "")
          .split(/\s+/).map((p) => p[0] || "").join("").slice(0, 2).toUpperCase();
        return '<figure class="testimonial">' +
          '<blockquote class="testimonial__quote"><p>“' + (t.frase || "") + '”</p></blockquote>' +
          '<figcaption class="testimonial__author">' +
            '<span class="testimonial__avatar" aria-hidden="true">' + iniciales + '</span>' +
            '<span class="testimonial__data"><strong>' + (t.nombre || "") + '</strong>' +
            '<span class="testimonial__place">' + (t.sector || "") + '</span></span>' +
          '</figcaption></figure>';
      }).join("");
    }

    // 3) Sin contenido verificable no se muestra ninguna sección vacía.
    seccion.hidden = !hay;

    // Los enlaces del nav/footer a #testimonios no deben quedar apuntando a una
    // sección oculta: si no hay nada que mostrar, también se ocultan.
    if (!hay) {
      $$('a[href="#testimonios"]').forEach((a) => { a.hidden = true; });
    }
  }

  function initPWA() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch((err) => {
          console.warn("Service worker no registrado:", err);
        });
      });
    }
  }

  // ---------------- Año del footer ----------------
  function initYear() {
    const el = $("#year");
    if (el) el.textContent = new Date().getFullYear();
  }

  // ---------------- Carrusel "Así trabajamos" ----------------
  // Botones, puntos, teclado, swipe y avance automático. El avance automático se
  // pausa al pasar el ratón o al enfocar, se detiene si la pestaña no se ve y
  // NO se activa si el sistema pide menos movimiento.
  function initCarrusel() {
    const raiz = $("#carrusel-equipo");
    if (!raiz) return;

    const track = raiz.querySelector(".carrusel__track");
    const slides = Array.prototype.slice.call(raiz.querySelectorAll(".carrusel__slide"));
    const puntos = Array.prototype.slice.call(raiz.querySelectorAll(".carrusel__dot"));
    const btnPrev = raiz.querySelector(".carrusel__btn--prev");
    const btnNext = raiz.querySelector(".carrusel__btn--next");
    if (!track || slides.length < 2) return;

    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const video = raiz.querySelector(".carrusel__video");
    let actual = 0;
    let temporizador = null;

    // Con "menos movimiento" activado el video no se reproduce solo: se le dan
    // los controles nativos para que sea el visitante quien decida.
    if (video && sinMovimiento) video.controls = true;

    function irA(indice) {
      actual = (indice + slides.length) % slides.length;
      track.style.transform = "translateX(-" + actual * 100 + "%)";
      puntos.forEach((p, i) => p.setAttribute("aria-current", i === actual ? "true" : "false"));
      // Solo la visible se anuncia: si no, el lector de pantalla las leería todas.
      // 'inert' saca del alcance del teclado las diapositivas ocultas (si no, se
      // podría tabular hasta el botón de sonido de un slide que no se ve).
      slides.forEach((s, i) => {
        if (i === actual) { s.removeAttribute("aria-hidden"); s.removeAttribute("inert"); return; }
        s.setAttribute("inert", "");
        if (!s.contains(video)) s.setAttribute("aria-hidden", "true");
        else s.removeAttribute("aria-hidden");
      });
      // El video solo carga y suena cuando su diapositiva está a la vista.
      if (video) {
        const esSuTurno = slides[actual].contains(video);
        if (esSuTurno) {
          if (!video.getAttribute("src") && video.dataset.src) video.src = video.dataset.src;
          if (!sinMovimiento) {
            const p = video.play();
            if (p && p.catch) p.catch(() => { /* autoplay bloqueado: queda el póster */ });
          }
        } else if (!video.paused) {
          video.pause();
        }
      }
    }

    function parar() { if (temporizador) { window.clearInterval(temporizador); temporizador = null; } }
    function arrancar() {
      parar();
      if (sinMovimiento || document.hidden) return;
      temporizador = window.setInterval(() => irA(actual + 1), 5000);
    }

    if (btnNext) btnNext.addEventListener("click", () => { irA(actual + 1); arrancar(); });
    if (btnPrev) btnPrev.addEventListener("click", () => { irA(actual - 1); arrancar(); });
    puntos.forEach((p, i) => p.addEventListener("click", () => { irA(i); arrancar(); }));

    // Sonido del video: los navegadores no dejan autoarrancar con sonido, así que
    // empieza en silencio y este botón es la forma de oírlo.
    const btnSonido = raiz.querySelector(".carrusel__sonido");
    if (btnSonido && video) {
      btnSonido.addEventListener("click", () => {
        video.muted = !video.muted;
        btnSonido.setAttribute("aria-pressed", video.muted ? "false" : "true");
        btnSonido.setAttribute("aria-label", video.muted ? "Activar el sonido del video" : "Silenciar el video");
        btnSonido.textContent = video.muted ? "🔇" : "🔊";
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      });
    }

    // Teclado: flechas cuando el foco está dentro del carrusel.
    raiz.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { irA(actual + 1); arrancar(); }
      else if (e.key === "ArrowLeft") { irA(actual - 1); arrancar(); }
    });

    // Swipe.
    let x0 = null;
    track.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = x0 - e.changedTouches[0].clientX;
      if (Math.abs(dx) > 45) { irA(actual + (dx > 0 ? 1 : -1)); arrancar(); }
      x0 = null;
    });

    raiz.addEventListener("mouseenter", parar);
    raiz.addEventListener("mouseleave", arrancar);
    raiz.addEventListener("focusin", parar);
    raiz.addEventListener("focusout", arrancar);
    document.addEventListener("visibilitychange", () => { if (document.hidden) parar(); else arrancar(); });

    irA(0);
    arrancar();
  }

  // ---------------- Volver arriba ----------------
  // Aparece al bajar más de 300 px y desaparece al volver arriba.
  // Se usa requestAnimationFrame para no recalcular en cada evento de scroll.
  function initVolverArriba() {
    const btn = $("#btn-back-to-top");
    if (!btn) return;

    let pendiente = false;
    const alternar = () => {
      btn.classList.toggle("visible", window.scrollY > 300);
      pendiente = false;
    };

    window.addEventListener("scroll", () => {
      if (pendiente) return;
      pendiente = true;
      window.requestAnimationFrame(alternar);
    }, { passive: true });

    btn.addEventListener("click", () => {
      // Si el usuario pidió menos movimiento en su sistema, se salta el suave.
      const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: sinMovimiento ? "auto" : "smooth" });
    });

    alternar();
  }

  /* ============================================================
     KZ-UNEFIBRA-FASE1 · Reveal por scroll
     ------------------------------------------------------------
     Tres salidas de seguridad, en este orden:
       1. «reducir movimiento» → todo visible de inmediato, sin animación.
       2. sin IntersectionObserver → todo visible de inmediato.
       3. sin JavaScript → no se oculta nada (lo resuelve la clase `.js`
          del <head>: sin ella, el CSS no aplica la opacidad 0).
     Solo se animan `opacity` y `transform`: no reflowea, así que el reveal no
     puede introducir CLS. Se aplica a CONTENEDORES de sección (nunca al hero,
     que contiene el modal fijo, ni a un ancestro de un elemento fixed).
     ============================================================ */
  function initRevelado() {
    const nodos = $$("[data-revelar]");
    if (!nodos.length) return;

    const sinMovimiento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sinObservador = !("IntersectionObserver" in window);

    if (sinMovimiento || sinObservador) {
      nodos.forEach((n) => n.classList.add("revelado"));
      return;
    }

    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("revelado");
        observador.unobserve(e.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

    const enganchar = () => {
      $$("[data-revelar]:not(.revelado):not(.listo)").forEach((n) => {
        n.classList.add("listo");
        observador.observe(n);
      });
    };
    enganchar();

    /* Los planes, los testimonios y el chat se pintan después: si en el futuro
       llega markup nuevo con data-revelar, se engancha sin recargar. */
    if ("MutationObserver" in window) {
      let pendiente = false;
      new MutationObserver(() => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => { pendiente = false; enganchar(); });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  /* ============================================================
     KZ-UNEFIBRA-FASE1 · Grupo comercial flotante
     ------------------------------------------------------------
     Mientras el panel del asesor está abierto, el grupo y «volver arriba» se
     retiran: el panel mide ~414px de alto y los taparía (medido en Fase 0).
     Al cerrarse el chat vuelven solos. Se observa la clase que agente.js pone
     al panel, sin tocar su código ni su lógica.
     ============================================================ */
  function initAccionesComerciales() {
    const grupo = $("#accionesComerciales");
    if (!grupo) return;

    const aplicar = (abierto) => {
      document.body.classList.toggle("chat-abierto", Boolean(abierto));
      grupo.setAttribute("aria-hidden", abierto ? "true" : "false");
    };

    const vigilarPanel = (panel) => {
      if (!panel) return;
      const sincronizar = () => aplicar(panel.classList.contains("uf-agent__chat--open"));
      sincronizar();
      new MutationObserver(sincronizar).observe(panel, { attributes: true, attributeFilter: ["class"] });
    };

    /* El widget del asesor lo inyecta agente.js (otro archivo): se espera a que
       exista sin bloquear ni sondear en bucle. */
    const panelAhora = $(".uf-agent__chat");
    if (panelAhora) vigilarPanel(panelAhora);
    else if ("MutationObserver" in window) {
      const espera = new MutationObserver(() => {
        const panel = $(".uf-agent__chat");
        if (!panel) return;
        espera.disconnect();
        vigilarPanel(panel);
      });
      espera.observe(document.body, { childList: true, subtree: true });
    }

    /* KZ-UNEFIBRA-UI-003 · Coordinación geométrica de los cuatro flotantes.
       ------------------------------------------------------------
       La regla de UI-002 retiraba los flotantes según una LISTA DE SECCIONES, y
       al medirla con el instrumento corregido resultó insuficiente: dentro de una
       sección «permitida» la barra seguía cruzando las tarjetas de beneficios
       (48 posiciones en 320 px) y las de planes (11), «volver arriba» cruzaba 12
       controles, y el lanzador del chat tapaba campos de formulario
       (input#f-nombre, input#f-telefono, select#plan-interes, select#ahorro-plan,
       input#ahorro-pago…). Una lista de secciones no puede saber dónde está el
       hueco DENTRO de la sección.
       Ahora la decisión es geométrica: cada flotante se retira si su caja se
       cruzaría con contenido real, sin importar en qué sección esté.
         · barra y «volver arriba» → no cruzan nada que se lea o se pulse
           (enlaces, botones, campos, tarjetas, títulos). El pie entra por la
           misma regla: sus enlaces son `a[href]` como cualquier otro.
         · lanzador del chat → no cruza campos de formulario, que es lo que se
           pidió; sigue disponible en el resto del sitio para no perder el canal.
       Histéresis de ±6 px: al tocar se oculta, y solo reaparece cuando hay un
       hueco holgado. Sin ella el flotante parpadearía al rozar un borde. */
    const PROPIOS = "#accionesComerciales, #btn-back-to-top, .uf-agent, .cookies";
    /* KZ-UNEFIBRA · `.signal-card` es el gráfico de velocidad de 300 Mbps del
       hero. Medido en móvil: la barra comercial lo cubría en 14 posiciones de 37
       (320 px), «volver arriba» en 3 y el lanzador del chat en 3. Es contenido
       con valor informativo, así que entra en las dos listas: los tres flotantes
       se retiran al pasar sobre él. */
    const SEL_CONTENIDO = "a[href], button, input, select, textarea, .plan-card, .feature, .guarantee, .signal-card, h1, h2, h3";
    const SEL_CAMPOS = "form input, form select, form textarea, form button, form a[href], .signal-card";
    const VOLVER = $("#btn-back-to-top");
    const COLA = 6;          // histéresis, en píxeles

    const recoger = (sel) => {
      const salida = [];
      for (const el of document.querySelectorAll(sel)) if (!el.closest(PROPIOS)) salida.push(el);
      return salida;
    };
    let contenido = recoger(SEL_CONTENIDO);
    let campos = new Set(recoger(SEL_CAMPOS));

    /* La caja del flotante es la misma esté encendido o apagado, porque
       `.flotante-fuera` solo cambia opacidad y visibilidad (no desplaza ni
       escala). Eso es lo que permite decidir sobre la posición real en la que
       aparecería. La histéresis es de un solo lado: a la vista se retira al
       primer roce (margen 0) y retirado solo vuelve cuando hay un hueco de COLA
       píxeles. Si el margen encogiera la caja del estado oculto, el flotante
       aparecería con el borde dentro, se retiraría al fotograma siguiente y
       oscilaría. */
    const cajaConCola = (el) => {
      const r = el.getBoundingClientRect();
      const m = el.classList.contains("flotante-fuera") ? COLA : 0;
      return { top: r.top - m, bottom: r.bottom + m, left: r.left - m, right: r.right + m };
    };

    const aplicarScroll = () => {
      const fab = $(".uf-agent__fab");
      const rg = cajaConCola(grupo);
      /* «Volver arriba» se evalúa SIEMPRE, no solo cuando ya lleva `.visible`:
         su clase la pone otro manejador de scroll y puede llegar después de esta
         pasada, con lo que el botón aparecía encima del contenido hasta el
         siguiente desplazamiento (medido: 9 posiciones sobre el gráfico de
         300 Mbps a 390 px). Con `.flotante-fuera` ya puesto, cuando `.visible`
         llegue el botón nace retirado. */
      const rv = VOLVER ? cajaConCola(VOLVER) : null;
      const rf = fab ? cajaConCola(fab) : null;

      let chocaG = false, chocaV = false, chocaF = false;
      for (const el of contenido) {
        const b = el.getBoundingClientRect();
        if (b.width < 2 || b.height < 2) continue;
        const cruza = (r) => r && !(b.bottom <= r.top || b.top >= r.bottom || b.right <= r.left || b.left >= r.right);
        if (!chocaG && cruza(rg)) chocaG = true;
        if (!chocaV && cruza(rv)) chocaV = true;
        if (!chocaF && rf && campos.has(el) && cruza(rf)) chocaF = true;
        if (chocaG && (!rv || chocaV) && (!rf || chocaF)) break;
      }

      grupo.classList.toggle("flotante-fuera", chocaG);
      if (VOLVER && rv) VOLVER.classList.toggle("flotante-fuera", chocaV);
      if (fab) fab.classList.toggle("flotante-fuera", chocaF);
    };

    aplicarScroll();
    let pendiente = false;
    const asentadores = [];
    window.addEventListener("scroll", () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => { pendiente = false; aplicarScroll(); });
      /* Pasadas de asentamiento: hay recorridos en los que el contenido termina
         de colocarse DESPUÉS del último evento medido — los desplazamientos
         suaves acaban de encajar y, sobre todo, el reveal mueve cada sección
         18 px durante 0,55 s. Una sola comprobación a los 180 ms no alcanza a
         ver el final de esa transición; con tres cubre toda la ventana.
         Medido sin esto: el formulario de ahorro quedaba bajo el grupo a 390,
         768, 1366 y 1920 px, y el CTA «Preguntar por mi TV» 4 px debajo. */
      for (const id of asentadores) window.clearTimeout(id);
      asentadores.length = 0;
      for (const retraso of [180, 420, 700]) asentadores.push(window.setTimeout(refrescar, retraso));
    }, { passive: true });

    /* Las listas caducan: se inyectan categorías, el carrusel cambia y el propio
       widget del chat aparece después. Sin rehacerlas, la coordinación mediría
       sobre nodos que ya no están en el documento. */
    const refrescar = () => {
      contenido = recoger(SEL_CONTENIDO);
      campos = new Set(recoger(SEL_CAMPOS));
      aplicarScroll();
    };
    window.addEventListener("resize", refrescar, { passive: true });
    if ("MutationObserver" in window) {
      let t = 0;
      new MutationObserver(() => {
        window.clearTimeout(t);
        t = window.setTimeout(refrescar, 350);
      }).observe(document.body, { childList: true, subtree: true });
    }

    /* El contenido también se recoloca sin que nadie haga scroll: al cargar las
       fuentes, al entrar una imagen o al cambiar la altura del cuerpo. En esas
       recolocaciones un título puede meterse bajo el flotante y, sin volver a
       decidir, se quedaría ahí hasta el siguiente desplazamiento (medido: 1
       posición de 708 a 320 px). */
    window.addEventListener("load", refrescar, { once: true });
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(refrescar).catch(() => {});
    }
    if ("ResizeObserver" in window) {
      try {
        new ResizeObserver(refrescar).observe(document.body);
      } catch (e) { /* el navegador no lo soporta: queda el scroll como red */ }
    }
    /* El reveal desplaza cada sección 18 px durante 0,55 s, que es más de lo que
       dura la pasada de asentamiento: mientras la sección se coloca, el flotante
       puede decidir sobre posiciones intermedias y quedarse encima del contenido
       ya colocado (medido: 4 px sobre el CTA «Preguntar por mi TV»). Al terminar
       la transición se vuelve a decidir. */
    document.addEventListener("transitionend", (e) => {
      const t = e.target;
      if (t && t.matches && t.matches("[data-revelar]") && e.propertyName === "transform") refrescar();
    }, true);
  }

  // ---------------- Arranque ----------------
  document.addEventListener("DOMContentLoaded", () => {
    initNav();
    initWhatsApp();
    initContacto();
    initEmpresa();
    initRedes();
    initResenas();
    initPlanes();
    initCobertura();
    initCoberturaModal();
    initForm();
    initAnalytics();
    initRecomendador();
    initCalculadora();
    initYear();
    initCarrusel();
    initVolverArriba();
    initRevelado();
    initAccionesComerciales();
    initPWA();
    programarCargaFirebase();
  });
})();
