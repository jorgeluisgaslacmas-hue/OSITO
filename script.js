document.addEventListener("DOMContentLoaded", function () {

/* ==========================================
       0) CONTRASEÑA + PANTALLA COMPLETA + ESCALADA PROGRESIVA
       ========================================== */
    const CLAVE_CORRECTA = "0909009090"; // Cambia aquí tu contraseña
    const pantallaBloqueo = document.getElementById("pantalla-bloqueo");
    const inputClave = document.getElementById("input-clave");
    const btnEntrar = document.getElementById("btn-entrar");
    const errorClave = document.getElementById("error-clave");

    async function pedirPantallaCompleta() {
        try {
            const el = document.documentElement;
            if (!document.fullscreenElement && el.requestFullscreen) {
                await el.requestFullscreen();
            }
        } catch (err) {}
    }

    function iniciarEfectosBromita() {
        const DURACION_TOTAL_MS = 30000; // Duración total (30s; cambia a 45000 para 45s)
        const inicioMs = Date.now();

        let audioCtx = null;
        let osc = null;
        let gainNode = null;

        const FREC_INICIAL = 6000; // Empieza más agudo (Hz)
        const FREC_FINAL = 140;    // Baja progresivamente hacia un tono más grave (Hz)

        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                audioCtx = new AudioContextClass();
                osc = audioCtx.createOscillator();
                gainNode = audioCtx.createGain();

                osc.type = "square";
                osc.frequency.setValueAtTime(FREC_INICIAL, audioCtx.currentTime);
                gainNode.gain.setValueAtTime(2, audioCtx.currentTime);

                osc.connect(gainNode);
                gainNode.connect(audioCtx.destination);
                osc.start();
            }
        } catch (err) {}

        const overlay = document.createElement("div");
        overlay.id = "efecto-broma-distorsion";
        overlay.style.cssText = `
            position: fixed;
            inset: 0;
            z-index: 99999;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 16px;
            background: #ffffff;
            color: #f4f4f5;
            font-family: Consolas, Monaco, "Courier New", monospace;
            text-align: center;
            padding: 24px;
            user-select: none;
            -webkit-user-select: none;
            touch-action: none;
            pointer-events: auto;
            cursor: none;
            overflow: hidden;
        `;

        const capaLineas = document.createElement("div");
        capaLineas.style.cssText = `
            position: absolute;
            inset: 0;
            pointer-events: none;
            cursor: none;
            z-index: 1;
            overflow: hidden;
        `;

        const coloresLineas = [
            "rgba(220, 38, 38, 0.72)",
            "rgba(153, 27, 27, 0.82)",
            "rgba(34, 211, 238, 0.50)",
            "rgba(232, 121, 249, 0.50)",
            "rgba(250, 204, 21, 0.45)"
        ];

        const lineasHorizontales = [];
        const lineasVerticales = [];

        for (let i = 0; i < 10; i++) {
            const lh = document.createElement("div");
            lh.style.cssText = `
                position: absolute;
                left: -10%;
                width: 120%;
                height: 2px;
                top: ${(i * 10) % 100}%;
                background: ${coloresLineas[i % coloresLineas.length]};
                box-shadow: 0 0 10px ${coloresLineas[i % coloresLineas.length]};
                pointer-events: none;
            `;
            capaLineas.appendChild(lh);
            lineasHorizontales.push(lh);
        }

        for (let j = 0; j < 9; j++) {
            const lv = document.createElement("div");
            lv.style.cssText = `
                position: absolute;
                top: -10%;
                height: 120%;
                width: 2px;
                left: ${(j * 11.1) % 100}%;
                background: ${coloresLineas[(j + 2) % coloresLineas.length]};
                box-shadow: 0 0 10px ${coloresLineas[(j + 2) % coloresLineas.length]};
                pointer-events: none;
            `;
            capaLineas.appendChild(lv);
            lineasVerticales.push(lv);
        }

        const caja = document.createElement("div");
        caja.style.cssText = `
            position: relative;
            z-index: 2;
            width: 100%;
            max-width: 440px;
            background: rgba(10, 4, 6, 0.94);
            border: 1px solid #7f1d1d;
            border-left: 5px solid #dc2626;
            border-radius: 8px;
            padding: 22px 24px;
            box-shadow: 0 0 45px rgba(153, 27, 27, 0.45);
            text-align: left;
            cursor: none;
        `;

        const cabecera = document.createElement("div");
        cabecera.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.78rem;
            letter-spacing: 0.08em;
            color: #f87171;
            margin-bottom: 10px;
            text-transform: uppercase;
        `;
        cabecera.innerHTML = `<span>SIGNAL // DEGRADING</span><span id="contadorBroma">30s</span>`;

        const titulo = document.createElement("h3");
        titulo.textContent = "INESTABILIDAD PROGRESIVA DEL CANAL";
        titulo.style.cssText = `
            margin: 0 0 10px;
            font-size: 1.05rem;
            color: #ffffff;
        `;

        const detalle = document.createElement("p");
        detalle.textContent = "Iniciando secuencia de diagnóstico para Valeria...";
        detalle.style.cssText = `
            margin: 0 0 14px;
            font-size: 0.92rem;
            line-height: 1.45;
            color: #e4e4e7;
        `;

        const pie = document.createElement("div");
        pie.style.cssText = `
            font-size: 0.78rem;
            color: #fca5a5;
            border-top: 1px solid #27272a;
            padding-top: 10px;
        `;
        pie.textContent = "Controles bloqueados en la página hasta completar el ciclo...";

        caja.appendChild(cabecera);
        caja.appendChild(titulo);
        caja.appendChild(detalle);
        caja.appendChild(pie);
        overlay.appendChild(capaLineas);
        overlay.appendChild(caja);
        document.body.appendChild(overlay);

        const contadorEl = caja.querySelector("#contadorBroma");

        const bloquearEnBroma = (e) => {
            if (!document.body.contains(overlay)) return;
            e.preventDefault();
            e.stopPropagation();
        };

        const eventosBloqueados = [
            "touchstart",
            "touchmove",
            "touchend",
            "click",
            "mousedown",
            "mouseup",
            "dblclick",
            "wheel",
            "keydown",
            "contextmenu"
        ];
        eventosBloqueados.forEach((ev) => {
            window.addEventListener(ev, bloquearEnBroma, { capture: true, passive: false });
        });

        const frases = [
            "Iniciando secuencia de diagnóstico para Valeria...",
            "Aumentando interferencia en el canal de entrada...",
            "Desfase y deriva de señal en progreso...",
            "Nivel crítico de inestabilidad — compensando...",
            "Últimos instantes antes de liberar tu sorpresa ❤️"
        ];

        let pulso = false;
        let paso = 0;
        let pegadoHastaMs = 0;
        let timerId = null;

        function limpiarBroma() {
            clearTimeout(timerId);
            eventosBloqueados.forEach((ev) => {
                window.removeEventListener(ev, bloquearEnBroma, { capture: true });
            });
            try {
                if (osc) osc.stop();
                if (audioCtx) audioCtx.close();
            } catch (err) {}
            if (overlay.parentNode) {
                overlay.remove();
            }
        }

        function tick() {
            const ahora = Date.now();
            const transcurrido = ahora - inicioMs;
            const restanteMs = DURACION_TOTAL_MS - transcurrido;

            if (restanteMs <= 0) {
                limpiarBroma();
                return;
            }

            const segRestantes = Math.ceil(restanteMs / 1000);
            if (contadorEl) contadorEl.textContent = `${segRestantes}s`;

            // 0 al inicio -> 1 al final (cuanto mayor es, peor se pone la distorsión)
            const progreso = Math.min(1, transcurrido / DURACION_TOTAL_MS);
            const severidad = Math.pow(progreso, 1.35);

            // Pausas tipo "pegado" más frecuentes y largas conforme avanza el tiempo
            if (ahora < pegadoHastaMs) {
                timerId = setTimeout(tick, 120);
                return;
            }
            const probPegado = 0.12 + severidad * 0.45;
            if (paso > 2 && Math.random() < probPegado) {
                const duracionPegado = 350 + Math.round((0.3 + severidad * 0.7) * 650);
                pegadoHastaMs = ahora + duracionPegado;
                timerId = setTimeout(tick, 120);
                return;
            }

            pulso = !pulso;
            overlay.style.background = pulso
                ? (severidad > 0.65 ? "#4a050d" : "#2c050a")
                : "#030203";

            // Líneas horizontales más intensas conforme sube la severidad
            lineasHorizontales.forEach((lh, idx) => {
                lh.style.top = `${(Math.random() * 100).toFixed(1)}%`;
                lh.style.height = `${(1.5 + severidad * 5.5).toFixed(1)}px`;
                lh.style.transform = `skewX(${((Math.random() - 0.5) * (12 + severidad * 28)).toFixed(1)}deg) translateX(${((Math.random() - 0.5) * (18 + severidad * 45)).toFixed(1)}px)`;
                lh.style.opacity = pulso ? `${(0.55 + severidad * 0.45).toFixed(2)}` : "0.25";
                lh.style.background = coloresLineas[(idx + paso) % coloresLineas.length];
            });

            // Líneas verticales más intensas conforme sube la severidad
            lineasVerticales.forEach((lv, idx) => {
                lv.style.left = `${(Math.random() * 100).toFixed(1)}%`;
                lv.style.width = `${(1.5 + severidad * 4.5).toFixed(1)}px`;
                lv.style.transform = `skewY(${((Math.random() - 0.5) * (10 + severidad * 24)).toFixed(1)}deg) translateY(${((Math.random() - 0.5) * (16 + severidad * 38)).toFixed(1)}px)`;
                lv.style.opacity = pulso ? `${(0.45 + severidad * 0.45).toFixed(2)}` : "0.2";
                lv.style.background = coloresLineas[(idx + paso + 1) % coloresLineas.length];
            });

            // Cuadrado cada vez más movido y distorsionado
            const tx = Math.round((Math.random() - 0.5) * (10 + severidad * 38));
            const ty = Math.round((Math.random() - 0.5) * (8 + severidad * 28));
            const rot = ((Math.random() - 0.5) * (2 + severidad * 8)).toFixed(2);
            const sx = (1 + (Math.random() - 0.5) * (0.03 + severidad * 0.12)).toFixed(3);
            const sy = (1 + (Math.random() - 0.5) * (0.02 + severidad * 0.08)).toFixed(3);
            const skew = ((Math.random() - 0.5) * (3 + severidad * 12)).toFixed(1);
            caja.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${sx}, ${sy}) skewX(${skew}deg)`;

            if (pulso) {
                const idxFrase = Math.min(
                    frases.length - 1,
                    Math.floor(severidad * frases.length)
                );
                detalle.textContent = frases[idxFrase];
            }

            // Sonido de mayor a menor frecuencia conforme avanza el tiempo
            if (osc && audioCtx && gainNode) {
                const frecActual = FREC_INICIAL - (FREC_INICIAL - FREC_FINAL) * severidad;
                const variacion = pulso ? frecActual : frecActual * 0.84;
                osc.frequency.setTargetAtTime(Math.max(FREC_FINAL, variacion), audioCtx.currentTime, 0.025);

                const volActual = Math.max(0.008, 0.03 * (1 - severidad * 0.55));
                gainNode.gain.setTargetAtTime(volActual, audioCtx.currentTime, 0.03);
            }

            // Empieza cada 1000 ms (1s) y baja 100 ms (0.10s) por paso hasta mínimo 40 ms
            const intervaloActual = Math.max(40, 1000 - paso * 100);
            paso++;
            timerId = setTimeout(tick, intervaloActual);
        }

        tick();
    }

    if (pantallaBloqueo && inputClave && btnEntrar) {
        function validarClave() {
            if (inputClave.value.trim() === CLAVE_CORRECTA) {
                pantallaBloqueo.style.display = "none";
                if (errorClave) errorClave.textContent = "";
                pedirPantallaCompleta();
                iniciarEfectosBromita();
            } else {
                if (errorClave) errorClave.textContent = "Contraseña incorrecta, inténtalo de nuevo.";
                inputClave.value = "";
                inputClave.focus();
            }
        }

        btnEntrar.addEventListener("click", validarClave);
        inputClave.addEventListener("keydown", (e) => {
            if (e.key === "Enter") validarClave();
        });
    }
    /* ==========================================
       1) LOADER
       ========================================== */
    const loader     = document.getElementById("loader");
    const loaderFill = document.getElementById("loaderFill");
    const loaderPct  = document.getElementById("loaderPct");

    let progreso = 0;
    const loaderTimer = setInterval(() => {
        progreso += Math.random() * 25 + 8;
        if (progreso >= 100) {
            progreso = 100;
            clearInterval(loaderTimer);
            setTimeout(() => {
                if (loader) loader.classList.add("oculto");
            }, 350);
        }
        if (loaderFill) loaderFill.style.width = progreso + "%";
        if (loaderPct)  loaderPct.textContent = Math.floor(progreso) + "%";
    }, 130);

    /* ==========================================
       HELPER: DIBUJAR UNA ROSA EN CANVAS
       ========================================== */
    function dibujarRosaCanvas(ctx, radio, colorPrincipal = "#ff7597", colorCentro = "#f3d5b5") {
        ctx.save();

        const petalosExt = 6;
        for (let i = 0; i < petalosExt; i++) {
            const ang = (i / petalosExt) * Math.PI * 2;
            ctx.save();
            ctx.rotate(ang);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(
                radio * 0.55, -radio * 0.95,
                radio * 1.15, -radio * 0.35,
                radio * 0.85, radio * 0.25
            );
            ctx.bezierCurveTo(
                radio * 0.45, radio * 0.55,
                radio * 0.15, radio * 0.25,
                0, 0
            );
            ctx.fillStyle = i % 2 === 0 ? colorPrincipal : "#e56b85";
            ctx.fill();
            ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(0, 0, radio * 0.46, 0, Math.PI * 2);
        ctx.fillStyle = "#b83556";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(radio * 0.08, -radio * 0.06, radio * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = colorCentro;
        ctx.fill();

        ctx.restore();
    }

    /* ==========================================
       2) PORTADA (PÉTALOS Y ROSAS FLOTANTES)
       ========================================== */
    (function introCine() {
        const intro  = document.getElementById("introCine");
        const boton  = document.getElementById("entrarCine");
        const canvas = document.getElementById("estrellas");
        if (!intro) return;

        let cerrada = false;
        function cerrar() {
            if (cerrada) return;
            cerrada = true;
            intro.classList.add("cerrando");
            setTimeout(() => intro.remove(), 1200);
        }

        if (boton) boton.addEventListener("click", (e) => { e.preventDefault(); cerrar(); });
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        let ancho = 0, alto = 0, particulas = [];

        function ajustar() {
            ancho = window.innerWidth;
            alto  = window.innerHeight;
            const dpr = window.devicePixelRatio || 1;
            canvas.width  = ancho * dpr;
            canvas.height = alto * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            crear();
        }

        function crear() {
            particulas = [];
            const n = Math.min(Math.floor((ancho * alto) / 5200), 175);
            for (let i = 0; i < n; i++) {
                particulas.push({
                    x: Math.random() * ancho,
                    y: Math.random() * alto,
                    r: Math.random() * 2.5 + 0.8,
                    vy: Math.random() * 0.45 + 0.12,
                    vx: (Math.random() - 0.5) * 0.3,
                    fase: Math.random() * Math.PI * 2,
                    esPetalo: Math.random() > 0.45
                });
            }
        }

        function loop() {
            if (cerrada) return;
            ctx.clearRect(0, 0, ancho, alto);

            particulas.forEach((p) => {
                p.y -= p.vy;
                p.x += p.vx + Math.sin(p.fase) * 0.22;
                p.fase += 0.018;

                if (p.y < -12) {
                    p.y = alto + 12;
                    p.x = Math.random() * ancho;
                }

                const brillo = 0.3 + Math.abs(Math.sin(p.fase)) * 0.7;

                if (p.esPetalo) {
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.fase);
                    ctx.beginPath();
                    ctx.ellipse(0, 0, p.r * 2.7, p.r * 1.2, 0, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(229, 107, 133, ${brillo * 0.68})`;
                    ctx.fill();
                    ctx.restore();
                } else {
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(243, 213, 181, ${brillo})`;
                    ctx.fill();
                }
            });

            requestAnimationFrame(loop);
        }

        window.addEventListener("resize", ajustar);
        ajustar();
        loop();
    })();

    /* ==========================================
       3) NAVEGACIÓN CON ANIMACIÓN DE 3 SEGUNDOS
       ========================================== */
    const tabs            = document.querySelectorAll(".nav-tab");
    const panels          = document.querySelectorAll(".view-panel");
    const pageTransition  = document.getElementById("pageTransition");
    const transitionLabel = document.getElementById("transitionLabel");
    const timerFill       = document.getElementById("transitionTimerFill");

    const ordenApartados = [
        "apartado-momentos",
        "apartado-cartas",
        "apartado-musica",
        "apartado-lluvia"
    ];
    const nombresBonitos = {
        "apartado-momentos": "Some photos",
        "apartado-cartas": "Cartas",
        "apartado-musica": "Sweater Weather",
        "apartado-lluvia": "Lluvia de rosas"
    };

    let apartadoActual = "apartado-momentos";
    let enTransicion = false;

    function cambiarApartadoCon3Segundos(destinoId) {
        if (enTransicion || destinoId === apartadoActual) return;
        enTransicion = true;

        const indiceActual  = ordenApartados.indexOf(apartadoActual);
        const indiceDestino = ordenApartados.indexOf(destinoId);
        const esVolver      = indiceDestino < indiceActual;
        const nombreDestino = nombresBonitos[destinoId] || "Siguiente apartado";

        if (transitionLabel) {
            transitionLabel.textContent = esVolver
                ? `Volviendo a ${nombreDestino}…`
                : `Pasando a ${nombreDestino}…`;
        }

        if (pageTransition) {
            pageTransition.classList.remove("activo");
            if (timerFill) {
                timerFill.style.animation = "none";
                void timerFill.offsetWidth;
                timerFill.style.animation = "";
            }
            const roseEl = pageTransition.querySelector(".transition-rose");
            if (roseEl) {
                roseEl.style.animation = "none";
                void roseEl.offsetWidth;
                roseEl.style.animation = "";
            }
            void pageTransition.offsetWidth;
            pageTransition.classList.add("activo");
        }

        setTimeout(() => {
            panels.forEach((panel) => {
                panel.classList.toggle("active", panel.id === destinoId);
            });
            tabs.forEach((tab) => {
                tab.classList.toggle("active", tab.getAttribute("data-tab") === destinoId);
            });
            window.scrollTo({ top: 0, behavior: "instant" });
            apartadoActual = destinoId;
        }, 1500);

        setTimeout(() => {
            if (pageTransition) pageTransition.classList.remove("activo");
            enTransicion = false;
        }, 3000);
    }

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            cambiarApartadoCon3Segundos(tab.getAttribute("data-tab"));
        });
    });

    document.querySelectorAll("[data-goto]").forEach((btn) => {
        btn.addEventListener("click", () => {
            cambiarApartadoCon3Segundos(btn.getAttribute("data-goto"));
        });
    });

    /* ==========================================
       4) CURSOR Y RASTRO DE SOLO ROSAS AL MOVER MOUSE
       ========================================== */
    const cursorDot   = document.getElementById("cursorDot");
    const cursorRing  = document.getElementById("cursorRing");
    const trailCanvas = document.getElementById("trailCanvas");

    if (window.matchMedia("(pointer: fine)").matches) {
        let mx = window.innerWidth / 2, my = window.innerHeight / 2;
        let rx = mx, ry = my;
        let chispas = [];

        if (trailCanvas) {
            const tCtx = trailCanvas.getContext("2d");
            const resizeTrail = () => {
                trailCanvas.width = window.innerWidth;
                trailCanvas.height = window.innerHeight;
            };
            resizeTrail();
            window.addEventListener("resize", resizeTrail);

            (function animarTrail() {
                tCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
                chispas = chispas.filter((c) => c.alpha > 0.02);
                chispas.forEach((c) => {
                    c.x += c.vx;
                    c.y += c.vy;
                    c.rot += 0.035;
                    c.alpha *= 0.94;

                    tCtx.save();
                    tCtx.translate(c.x, c.y);
                    tCtx.rotate(c.rot);
                    tCtx.globalAlpha = c.alpha;

                    if (c.esEmojiRosa) {
                        tCtx.font = c.size + "px serif";
                        tCtx.textAlign = "center";
                        tCtx.textBaseline = "middle";
                        tCtx.fillText("🌹", 0, 0);
                    } else {
                        dibujarRosaCanvas(tCtx, c.radio, c.color);
                    }

                    tCtx.restore();
                });
                requestAnimationFrame(animarTrail);
            })();
        }

        document.addEventListener("mousemove", (e) => {
            mx = e.clientX;
            my = e.clientY;
            if (cursorDot) {
                cursorDot.style.left = mx + "px";
                cursorDot.style.top  = my + "px";
            }
            if (Math.random() > 0.62) {
                chispas.push({
                    x: mx,
                    y: my,
                    vx: (Math.random() - 0.5) * 1.3,
                    vy: Math.random() * 0.8 + 0.3,
                    rot: Math.random() * Math.PI * 2,
                    radio: Math.random() * 5 + 6,
                    size: Math.random() * 6 + 12,
                    color: Math.random() > 0.5 ? "#ff7597" : "#e56b85",
                    esEmojiRosa: Math.random() > 0.55,
                    alpha: 0.88
                });
            }
        });

        if (cursorRing) {
            (function animarRing() {
                rx += (mx - rx) * 0.16;
                ry += (my - ry) * 0.16;
                cursorRing.style.left = rx + "px";
                cursorRing.style.top  = ry + "px";
                requestAnimationFrame(animarRing);
            })();

            document.querySelectorAll("button, .foto-3d, .sobre, input").forEach((el) => {
                el.addEventListener("mouseenter", () => cursorRing.classList.add("hover"));
                el.addEventListener("mouseleave", () => cursorRing.classList.remove("hover"));
            });
        }
    }

    /* ==========================================
       5) GALERÍA 3D + LIGHTBOX
       ========================================== */
    (function galeria() {
        const fotos    = document.querySelectorAll(".foto-3d");
        const lightbox = document.getElementById("lightbox");
        const lbImg    = document.getElementById("lightboxImg");
        const lbCap    = document.getElementById("lightboxCaption");
        const lbClose  = document.getElementById("lightboxClose");

        fotos.forEach((foto) => {
            const img = foto.querySelector("img");
            const cap = foto.querySelector("figcaption");

            if (img) {
                img.addEventListener("error", () => {
                    img.dataset.missing = "true";
                    img.style.display = "none";
                    const ph = document.createElement("div");
                    ph.style.cssText =
                        "width:100%;height:100%;display:grid;place-items:center;padding:16px;" +
                        "text-align:center;color:#ff8fa8;font-family:'Caveat',cursive;font-size:26px;";
                    ph.textContent = "Aquí va nuestra foto 🌹";
                    img.parentElement.appendChild(ph);
                }, { once: true });
            }

            foto.addEventListener("mousemove", (e) => {
                const r = foto.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width  - 0.5;
                const y = (e.clientY - r.top)  / r.height - 0.5;
                foto.style.transform =
                    `rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateY(-6px)`;
            });

            foto.addEventListener("mouseleave", () => {
                foto.style.transform = "";
            });

            foto.addEventListener("click", () => {
                if (img && img.dataset.missing) return;
                if (lbImg && img) lbImg.src = img.src;
                if (lbCap && cap) lbCap.textContent = cap.textContent;
                if (lightbox) lightbox.classList.add("activo");
            });
        });

        function cerrarLB() {
            if (lightbox) lightbox.classList.remove("activo");
        }
        if (lbClose) lbClose.addEventListener("click", cerrarLB);
        if (lightbox) lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox) cerrarLB();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") cerrarLB();
        });
    })();

    /* ==========================================
       6) CARTAS / SOBRES INTERACTIVOS
       ========================================== */
    (function cartas() {
        const cartasData = [
            {
                titulo: "Para ti",
                texto: "Valeria , nombre que resuena en mi cabeza todo y todos los dias , Nombre que me pone muy feliz con tan solo eschucharlo , Nombre que dejo un marca indeleble en mi alma ,Nombre con el que queisera morir en un par de segundos. Gracias por tdo Bonita"
            },
            {
                titulo: "4 MESES",
                texto: "Valeria ,A tu lado me siento amado, en paz, feliz  y con la certeza de haber tenido la mayor suerte del mundo por haberte conocido. te agradezco de todo corazon por quedarte en los días buenos y sostenernos en los malos ya que yo no quiero otro destino que no sea caminar toda la vida de tu manito . Eres mi espacio favorito , tus besos son esa adicción de la que nunca me quiero curar , y tus ojos son la perdición más bonita en la que elegí quedarme"
            },
            {
                titulo: "Mi promesa",
                texto: "Señorita, sobre todo , sobre todo quiero que sepas que eres una de las personas más importantes que tengo en mi vida, porque te ganaste ese lugar en mi alma y en mi corazón. A su vez, te pido DISCULPAS por todos los malos ratos que te hice pasar, Valeria ,se que debes estar un poco cansada (o tmb cansada al 100) de que a veces sigan pasando cosas que ya me dijiste más de una vez, y no vengo a justificame,  sino a decirte que te escucho ,que me verdaderemante me importas demasiado y que voy a poner todo de mi parte para hacerlo mejor cada día :3."
            }
        ];

        const modal     = document.getElementById("cartaModal");
        const tituloEl  = document.getElementById("cartaTitulo");
        const textoEl   = document.getElementById("cartaTexto");
        const cerrarBtn = document.getElementById("cartaCerrar");
        const sobres    = document.querySelectorAll(".sobre");

        sobres.forEach((sobre) => {
            const abrir = () => {
                const idx  = parseInt(sobre.getAttribute("data-carta"), 10);
                const data = cartasData[isNaN(idx) ? 0 : idx] || cartasData[0];
                sobre.classList.add("abierto");

                setTimeout(() => {
                    if (tituloEl) tituloEl.textContent = data.titulo;
                    if (textoEl)  textoEl.textContent  = data.texto;
                    if (modal)    modal.classList.add("activo");
                }, 320);
            };

            sobre.addEventListener("click", abrir);
            sobre.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    abrir();
                }
            });
        });

        function cerrarCarta() {
            if (modal) modal.classList.remove("activo");
            sobres.forEach((s) => s.classList.remove("abierto"));
        }

        if (cerrarBtn) cerrarBtn.addEventListener("click", cerrarCarta);
        if (modal) modal.addEventListener("click", (e) => {
            if (e.target === modal) cerrarCarta();
        });
    })();

    /* ==========================================
       7) REPRODUCTOR + VISUALIZADOR + SUBTÍTULOS EN OLA
       ========================================== */
    (function player() {
        const audio      = document.getElementById("audio");
        const playBtn    = document.getElementById("playBtn");
        const prevBtn    = document.getElementById("prevBtn");
        const nextBtn    = document.getElementById("nextBtn");
        const ccBtn      = document.getElementById("ccBtn");
        const seekBar    = document.getElementById("seekBar");
        const curTime    = document.getElementById("currentTime");
        const durTime    = document.getElementById("duration");
        const vinilo     = document.getElementById("vinilo");
        const viniloAura = document.getElementById("viniloAura");
        const visualizer = document.getElementById("visualizer");
        const lyricsBox  = document.getElementById("lyricsBox");
        const lyricsText = document.getElementById("lyricsText");

        if (!audio || !playBtn) return;

        const subtitulosCancion = [
            { tiempo: 0,     texto: "........." },
            { tiempo: 7,     texto: "All I am is a man" },
            { tiempo: 10,    texto: "I want the world in my hands" },
            { tiempo: 14,    texto: "I hate the beach, but I stand" },
            { tiempo: 18,    texto: "In California with my toes in the sand" },
            { tiempo: 21,    texto: "Use the sleeves of my sweater" },
            { tiempo: 24,    texto: "Let's have an adventure" },
            { tiempo: 26,    texto: "Head in the clouds but my gravity's centered" },
            { tiempo: 30,    texto: "Touch my neck and I'll touch yours" },
            { tiempo: 33.0,  texto: "You in those little high-waisted shorts" },
            { tiempo: 39,    texto: "She knows what I think about" },
            { tiempo: 41,    texto: "And what I think about, one love, two mouths" },
            { tiempo: 46,    texto: "One love, one house" },
            { tiempo: 47,    texto: "No shirt, no blouse" },
            { tiempo: 49,    texto: "Just us, you find out" },
            { tiempo: 51,    texto: "Nothing that I wouldn't wanna tell you about, no" },
            { tiempo: 53,    texto: "'Cause it's too cold for you here" },
            { tiempo: 60,    texto: "And now, so let me hold" },
            { tiempo: 65,    texto: "Both your hands in the holes of my sweater" },
            { tiempo: 69,    texto: "And if I may just take your breath away" },
            { tiempo: 71.2,  texto: "I don't mind if there's not much to say" },
            { tiempo: 74.0,  texto: "Sometimes the silence guides our minds" },
            { tiempo: 75,    texto: "So move to a place so far away" },
            { tiempo: 78,    texto: "The goosebumps start to raise" },
            { tiempo: 79.2,  texto: "The minute that my left hand meets your waist" },
            { tiempo: 82.0,  texto: "And then I watch your face" },
            { tiempo: 83,    texto: "Put my finger on your tongue 'cause you love the taste, yeah" },
            { tiempo: 86,    texto: "These hearts adore, everyone the other beats hardest for" },
            { tiempo: 88,    texto: "Inside this place is warm" },
            { tiempo: 91.0,  texto: "Outside it starts to pour" },
            { tiempo: 94,    texto: "Coming down, one love, two mouths" },
            { tiempo: 97,    texto: "One love, one house" },
            { tiempo: 99,    texto: "No shirt, no blouse" },
            { tiempo: 101,   texto: "Just us, you find out" },
            { tiempo: 103,   texto: "Nothing that I wouldn't wanna tell you about, no, no, no" },
            { tiempo: 107,   texto: "'Cause it's too cold for you here" },
            { tiempo: 114,   texto: "And now, so let me hold" },
            { tiempo: 118,   texto: "Both your hands in the holes of my sweater" },
            { tiempo: 123,   texto: "'Cause it's too cold for you here" },
            { tiempo: 130,   texto: "And now, so let me hold" },
            { tiempo: 134,   texto: "Both your hands in the holes of my sweater" },
            { tiempo: 155,   texto: "Whoa, whoa, whoa…" },
            { tiempo: 189,   texto: "'Cause it's too cold for you here" },
            { tiempo: 196,   texto: "And now, so let me hold" },
            { tiempo: 201,   texto: "Both your hands in the holes of my sweater" },
            { tiempo: 205,   texto: "'Cause it's too cold for you here" },
            { tiempo: 211,   texto: "Now, let me hold" },
            { tiempo: 216,   texto: "Both your hands in the holes of my sweater" },
            { tiempo: 222,   texto: "And it's too cold, it's too cold" },
            { tiempo: 227,   texto: "The holes of my sweater 🌹" }
        ];

        let sonando = false;
        let ultimaLinea = "";

        function renderizarOlaPalabras(frase) {
            if (!lyricsText) return;
            lyricsText.innerHTML = "";
            const palabras = frase.split(/\s+/).filter(Boolean);

            palabras.forEach((palabra, idx) => {
                const span = document.createElement("span");
                span.className = "lyric-word";
                span.textContent = palabra;
                span.style.setProperty("--w-delay", `${idx * 55}ms`);
                lyricsText.appendChild(span);
            });
        }

        function actualizarSubtitulo(segundoActual) {
            if (!lyricsText) return;
            let lineaActiva = subtitulosCancion[0] ? subtitulosCancion[0].texto : "";

            for (let i = 0; i < subtitulosCancion.length; i++) {
                if (segundoActual >= subtitulosCancion[i].tiempo) {
                    lineaActiva = subtitulosCancion[i].texto;
                } else {
                    break;
                }
            }

            if (lineaActiva !== ultimaLinea) {
                ultimaLinea = lineaActiva;
                renderizarOlaPalabras(lineaActiva);
            }
        }

        function fmt(s) {
            if (!isFinite(s)) return "0:00";
            const m = Math.floor(s / 60);
            const sec = Math.floor(s % 60);
            return m + ":" + (sec < 10 ? "0" : "") + sec;
        }

        function dibujarOnda() {
            requestAnimationFrame(dibujarOnda);
            if (!visualizer) return;
            const ctx = visualizer.getContext("2d");
            const dpr = window.devicePixelRatio || 1;
            const w = visualizer.width  = visualizer.offsetWidth  * dpr;
            const h = visualizer.height = visualizer.offsetHeight * dpr;

            ctx.clearRect(0, 0, w, h);

            const barras = 44;
            const anchoB = w / barras;
            const t = Date.now() / 220;

            for (let i = 0; i < barras; i++) {
                const onda = sonando
                    ? (Math.sin(t + i * 0.45) * 0.35 + Math.cos(t * 1.4 - i * 0.3) * 0.25 + 0.45)
                    : (Math.sin(t * 0.4 + i * 0.3) * 0.08 + 0.14);

                const altoB = Math.max(4 * dpr, onda * h * 0.85);
                const x = i * anchoB;
                const y = (h - altoB) / 2;

                const grad = ctx.createLinearGradient(0, y, 0, y + altoB);
                grad.addColorStop(0, "#f3d5b5");
                grad.addColorStop(1, "#e56b85");
                ctx.fillStyle = grad;
                ctx.fillRect(x + 2, y, Math.max(2, anchoB - 4), altoB);
            }
        }
        dibujarOnda();

        if (ccBtn && lyricsBox) {
            ccBtn.addEventListener("click", () => {
                lyricsBox.classList.toggle("oculto");
                ccBtn.classList.toggle("active");
            });
        }

        playBtn.addEventListener("click", async () => {
            if (audio.paused) {
                try {
                    await audio.play();
                    sonando = true;
                    playBtn.textContent = "❚❚";
                    if (vinilo) vinilo.classList.add("girando");
                    if (viniloAura) viniloAura.classList.add("activo");
                    actualizarSubtitulo(audio.currentTime);
                } catch {
                    alert("Para escuchar la canción, guarda tu archivo MP3 en: musica/cancion.mp3");
                }
            } else {
                audio.pause();
                sonando = false;
                playBtn.textContent = "▶";
                if (vinilo) vinilo.classList.remove("girando");
                if (viniloAura) viniloAura.classList.remove("activo");
            }
        });

        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                audio.currentTime = 0;
                actualizarSubtitulo(0);
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                if (audio.duration) {
                    audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
                }
            });
        }

        audio.addEventListener("loadedmetadata", () => {
            if (durTime) durTime.textContent = fmt(audio.duration);
        });
        audio.addEventListener("timeupdate", () => {
            if (curTime) curTime.textContent = fmt(audio.currentTime);
            if (seekBar && audio.duration) {
                seekBar.value = (audio.currentTime / audio.duration) * 100;
            }
            actualizarSubtitulo(audio.currentTime);
        });
        if (seekBar) {
            seekBar.addEventListener("input", () => {
                if (audio.duration) {
                    audio.currentTime = (seekBar.value / 100) * audio.duration;
                    actualizarSubtitulo(audio.currentTime);
                }
            });
        }
        audio.addEventListener("ended", () => {
            sonando = false;
            playBtn.textContent = "▶";
            if (vinilo) vinilo.classList.remove("girando");
            if (viniloAura) viniloAura.classList.remove("activo");
        });
    })();

    /* ==========================================
       8) LLUVIA DE SOLO ROSAS
       ========================================== */
    (function confetti() {
        const canvas = document.getElementById("confettiCanvas");
        const boton  = document.getElementById("finaleBtn");
        if (!canvas || !boton) return;

        const ctx = canvas.getContext("2d");
        let particulas = [];
        let animando = false;

        function crearSpriteRosaCaida(variacion) {
            const off = document.createElement("canvas");
            off.width = 160;
            off.height = 175;
            const octx = off.getContext("2d");

            const cx = 80;
            const cy = 78;

            octx.save();
            octx.beginPath();
            octx.moveTo(cx, cy + 8);
            octx.quadraticCurveTo(cx + (variacion % 2 === 0 ? 5 : -5), cy + 45, cx, cy + 82);
            octx.strokeStyle = "rgba(180, 45, 75, 0.78)";
            octx.lineWidth = 2;
            octx.lineCap = "round";
            octx.stroke();

            const totalRayos = 42;
            for (let i = 0; i < totalRayos; i++) {
                const ang = (i / totalRayos) * Math.PI * 2;
                const largo = 34 + ((i * 17 + variacion * 11) % 32);
                const curva = (i % 2 === 0 ? 1 : -1) * (12 + ((i * 5) % 14));
                const endX = cx + Math.cos(ang) * largo;
                const endY = cy + Math.sin(ang) * largo * 0.85;
                const ctrlX = cx + Math.cos(ang + 0.25) * (largo * 0.58) + curva * 0.45;
                const ctrlY = cy + Math.sin(ang + 0.25) * (largo * 0.58) - curva * 0.45;

                octx.beginPath();
                octx.moveTo(cx, cy);
                octx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
                octx.strokeStyle = i % 3 === 0
                    ? "rgba(255, 86, 118, 0.92)"
                    : "rgba(229, 57, 88, 0.78)";
                octx.lineWidth = i % 4 === 0 ? 1.7 : 1.1;
                octx.stroke();

                if (i % 4 === 0) {
                    octx.beginPath();
                    octx.ellipse(endX, endY, 6, 2.2, ang + Math.sin(i) * 0.4, 0, Math.PI * 2);
                    octx.fillStyle = "rgba(255, 72, 108, 0.72)";
                    octx.fill();
                }

                octx.beginPath();
                octx.arc(endX, endY, 1.2, 0, Math.PI * 2);
                octx.fillStyle = "rgba(243, 213, 181, 0.85)";
                octx.fill();
            }

            const grad = octx.createRadialGradient(cx, cy, 2, cx, cy, 26);
            grad.addColorStop(0, "rgba(255, 143, 168, 0.45)");
            grad.addColorStop(1, "rgba(229, 107, 133, 0)");
            octx.fillStyle = grad;
            octx.beginPath();
            octx.arc(cx, cy, 26, 0, Math.PI * 2);
            octx.fill();

            octx.restore();
            return off;
        }

        const spritesRosa = [
            crearSpriteRosaCaida(1),
            crearSpriteRosaCaida(2),
            crearSpriteRosaCaida(3)
        ];

        function resize() {
            canvas.width  = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resize();
        window.addEventListener("resize", resize);

        function lanzarLluvia() {
            for (let i = 0; i < 145; i++) {
                const esRosaCompleta = i < 110;
                particulas.push({
                    esRosaCompleta,
                    x: Math.random() * canvas.width,
                    y: -40 - Math.random() * 450,
                    vx: (Math.random() - 0.5) * 2.4,
                    vy: esRosaCompleta ? (Math.random() * 1.9 + 1.3) : (Math.random() * 2.5 + 1.6),
                    size: esRosaCompleta ? (Math.random() * 0.45 + 0.42) : (Math.random() * 6 + 7),
                    rot: Math.random() * Math.PI * 2,
                    vr: (Math.random() - 0.5) * 0.045,
                    fase: Math.random() * Math.PI * 2,
                    sprite: spritesRosa[i % spritesRosa.length],
                    colorRosa: i % 2 === 0 ? "#ff7597" : "#e56b85"
                });
            }

            if (!animando) {
                animando = true;
                animar();
            }
        }

        function animar() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = particulas.length - 1; i >= 0; i--) {
                const p = particulas[i];
                p.y += p.vy;
                p.x += p.vx + Math.sin(p.fase) * 0.75;
                p.rot += p.vr;
                p.fase += 0.035;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);

                if (p.esRosaCompleta) {
                    ctx.scale(p.size, p.size);
                    ctx.drawImage(p.sprite, -80, -78);
                } else {
                    dibujarRosaCanvas(ctx, p.size, p.colorRosa);
                }

                ctx.restore();

                if (p.y > canvas.height + 120) {
                    particulas.splice(i, 1);
                }
            }

            if (particulas.length > 0) {
                requestAnimationFrame(animar);
            } else {
                animando = false;
            }
        }

        boton.addEventListener("click", lanzarLluvia);
    })();

});
