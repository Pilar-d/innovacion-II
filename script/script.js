// script/script.js

document.addEventListener("DOMContentLoaded", () => {
    /* =================================================================
       1. SISTEMA DE LOGIN (REDIRECCIÓN)
    ================================================================= */
    window.activarTab = function(rol) {
        if (rol === 'artesano') {
            const triggerEl = document.querySelector('#artesano-tab');
            if (triggerEl) bootstrap.Tab.getOrCreateInstance(triggerEl).show();
        }
    };

    window.procesarLogin = function(event, tipoUsuario) {
        event.preventDefault();
        // Las rutas asumen que estamos en index.html
        if (tipoUsuario === 'Cliente') {
            window.location.href = "./html/cliente/cliente_dashboard.html"; 
        } else if (tipoUsuario === 'Administrador/Artesano') {
            window.location.href = "./html/artesano/artesano_dashboard.html";
        }
    };

    /* =================================================================
       2. GESTIÓN DEL CARRITO DE COMPRAS (CONTROLES AVANZADOS)
    ================================================================= */
    let carrito = JSON.parse(localStorage.getItem('carrito_temporal')) || [];
    let totalCompraActual = 0; 
    
    // Sincroniza los números rojos (badges) del carrito en PC y Móvil
    const actualizarBadgeCarrito = () => {
        const badgePC = document.getElementById('contador-carrito-invitado');
        const badgeMovil = document.getElementById('contador-carrito-invitado-movil');
        const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        
        if (badgePC) badgePC.innerText = totalItems;
        if (badgeMovil) badgeMovil.innerText = totalItems;
    };

    // Función para guardar cambios y refrescar la vista
    const guardarYActualizar = () => {
        localStorage.setItem('carrito_temporal', JSON.stringify(carrito));
        actualizarBadgeCarrito();
        renderizarCarrito();
    };

    // RENDERIZAR EL CONTENIDO DEL CARRITO (OFFCANVAS)
    window.renderizarCarrito = () => {
        const lista = document.getElementById('lista-carrito');
        const totalDOM = document.getElementById('total-carrito');
        const montoPagoDOM = document.getElementById('monto-total-pago'); 
        
        if (!lista || !totalDOM) return;

        lista.innerHTML = '';
        totalCompraActual = 0;

        if (carrito.length === 0) {
            lista.innerHTML = '<li class="list-group-item text-center text-muted border-0 mt-5">Tu carrito está vacío</li>';
            totalDOM.innerText = '$0';
            if (montoPagoDOM) montoPagoDOM.innerText = '$0';
            return;
        }

        carrito.forEach((item) => {
            const subtotal = item.precio * item.cantidad;
            totalCompraActual += subtotal;

            lista.innerHTML += `
                <li class="list-group-item border-0 border-bottom mb-2 px-0">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="ms-2 me-auto">
                            <div class="fw-bold" style="font-size: 0.95rem;">${item.nombre}</div>
                            <small class="text-muted">$${item.precio.toLocaleString('es-CL')} c/u</small>
                        </div>
                        <div class="text-end">
                            <span class="fw-bold d-block">$${subtotal.toLocaleString('es-CL')}</span>
                        </div>
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-2 px-2">
                        <div class="input-group input-group-sm w-50">
                            <button class="btn btn-outline-secondary" onclick="cambiarCantidad('${item.id}', -1)">-</button>
                            <span class="input-group-text bg-white px-3">${item.cantidad}</span>
                            <button class="btn btn-outline-secondary" onclick="cambiarCantidad('${item.id}', 1)">+</button>
                        </div>
                        <button class="btn btn-sm text-danger border-0" onclick="eliminarItem('${item.id}')">
                            <i class="bi bi-trash3"></i>
                        </button>
                    </div>
                </li>
            `;
        });

        const totalFormateado = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(totalCompraActual);
        totalDOM.innerText = totalFormateado;
        if (montoPagoDOM) montoPagoDOM.innerText = totalFormateado;
    };

    // Funciones globales de control del carrito
    window.cambiarCantidad = (id, cambio) => {
        const producto = carrito.find(item => item.id === id);
        if (producto) {
            producto.cantidad += cambio;
            if (producto.cantidad <= 0) eliminarItem(id);
            else guardarYActualizar();
        }
    };

    window.eliminarItem = (id) => {
        carrito = carrito.filter(item => item.id !== id);
        guardarYActualizar();
    };

    // Escuchar botones de "Añadir al Carrito"
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const btnTarget = e.target.closest('button');
            const id = btnTarget.getAttribute('data-id');
            const nombre = btnTarget.getAttribute('data-nombre');
            const precio = parseInt(btnTarget.getAttribute('data-precio'));

            const existente = carrito.find(item => item.id === id);
            if (existente) existente.cantidad++;
            else carrito.push({ id, nombre, precio, cantidad: 1 });

            guardarYActualizar();
            
            const offcanvasEl = document.getElementById('carritoOffcanvas');
            if (offcanvasEl) bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl).show();
        });
    });

    /* =================================================================
       3. FLUJO DE PAGO (CHECKOUT Y PASARELA CON CORREO Y TRACKING)
    ================================================================= */
    const btnCheckout = document.getElementById('btn-checkout-invitado');
    if (btnCheckout) {
        btnCheckout.addEventListener('click', () => {
            if (carrito.length === 0) {
                alert("Tu carrito está vacío.");
                return;
            }
            
            // Cerrar el carrito con delay para evitar colisión de animaciones
            const offcanvasEl = document.getElementById('carritoOffcanvas');
            if (offcanvasEl) bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl).hide();
            
            setTimeout(() => {
                const modalAviso = document.getElementById('modalAvisoInvitado');
                const modalPago = document.getElementById('modalPago');
                
                if (modalAviso) bootstrap.Modal.getOrCreateInstance(modalAviso).show();
                else if (modalPago) bootstrap.Modal.getOrCreateInstance(modalPago).show();
            }, 400); 
        });
    }

    const btnContinuarInv = document.getElementById('btn-continuar-invitado');
    if (btnContinuarInv) {
        btnContinuarInv.addEventListener('click', () => {
            const modalAvisoEl = document.getElementById('modalAvisoInvitado');
            if (modalAvisoEl) bootstrap.Modal.getOrCreateInstance(modalAvisoEl).hide();
            setTimeout(() => {
                const modalPagoEl = document.getElementById('modalPago');
                if(modalPagoEl) bootstrap.Modal.getOrCreateInstance(modalPagoEl).show();
            }, 400);
        });
    }

    // Procesar el pago simulado y crear el pedido
    const formPago = document.getElementById('formPagoSimulado');
    if (formPago) {
        formPago.addEventListener('submit', (e) => {
            e.preventDefault(); 
            
            // 1. Obtener email del formulario de pago (si no se encuentra, usa uno por defecto)
            const emailInput = e.target.querySelector('input[type="email"]');
            const emailCliente = emailInput ? emailInput.value : "cliente@correo.cl";

            // 2. Generar un ID de orden único
            const idOrden = "ORD-" + Math.floor(Math.random() * 9000 + 1000);

            // 3. Crear el objeto de la orden
            const nuevoPedido = {
                id: idOrden,
                cliente: "Usuario Nuevo",
                email: emailCliente,
                total: totalCompraActual,
                items: carrito,
                estado: "Pendiente"
            };

            // 4. Guardar la orden en localStorage para el panel del artesano
            let pedidos = JSON.parse(localStorage.getItem('pedidos_sistema')) || [];
            pedidos.push(nuevoPedido);
            localStorage.setItem('pedidos_sistema', JSON.stringify(pedidos));

            // 5. Simular la pasarela y el envío de correo al cliente
            alert(`¡PAGO APROBADO Y CORREO ENVIADO A: ${emailCliente}!\n\nDetalle de compra:\nOrden: ${idOrden}\nTotal: $${totalCompraActual.toLocaleString('es-CL')}\n\nEl artesano ha sido notificado y gestionará tu envío pronto.`);
            
            // 6. Actualizar métricas del artesano (Gráficos)
            let totalItemsVendidos = carrito.reduce((acc, item) => acc + item.cantidad, 0);
            let vSim = parseInt(localStorage.getItem('ventasSimuladas')) || 0;
            let iSim = parseInt(localStorage.getItem('ingresosSimulados')) || 0;

            localStorage.setItem('ventasSimuladas', vSim + totalItemsVendidos);
            localStorage.setItem('ingresosSimulados', iSim + totalCompraActual);

            // 7. Limpiar carrito y cerrar modal
            carrito = [];
            localStorage.removeItem('carrito_temporal');
            const modalPagoEl = document.getElementById('modalPago');
            if (modalPagoEl) bootstrap.Modal.getInstance(modalPagoEl).hide();
            window.location.reload();
        });
    }

    /* =================================================================
       4. SEGUIMIENTO EN TIEMPO REAL (LECTURA DEL ESTADO)
    ================================================================= */
    // Actualiza el badge de la vista "Mis Compras" si el artesano lo modificó
    const badgeEstado = document.getElementById('estado-ORD-0012');
    if (badgeEstado) {
        const est = localStorage.getItem('estado_envio_ORD-0012');
        if (est) {
            badgeEstado.innerText = est;
            badgeEstado.className = 'badge rounded-pill px-3 text-dark'; 
            if (est === 'Pendiente') badgeEstado.classList.add('bg-warning');
            else if (est === 'Enviado') badgeEstado.classList.add('bg-primary', 'text-white');
            else if (est === 'Entregado') badgeEstado.classList.add('bg-success', 'text-white');
        }
    }

    /* =================================================================
       5. SISTEMA DE CALIFICACIONES (STARS)
    ================================================================= */
    let ratingActual = 0;
    const estrellas = document.querySelectorAll('.rating-star');
    
    document.querySelectorAll('.btn-calificar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const nombreProd = e.target.getAttribute('data-prod');
            const targetNom = document.getElementById('nombreProdCalificar');
            if (targetNom) targetNom.innerText = nombreProd;
            
            ratingActual = 0;
            estrellas.forEach(s => s.className = 'bi bi-star rating-star');
        });
    });

    estrellas.forEach(star => {
        star.addEventListener('click', (e) => {
            ratingActual = parseInt(e.target.getAttribute('data-rating'));
            estrellas.forEach(s => {
                const val = parseInt(s.getAttribute('data-rating'));
                s.className = (val <= ratingActual) ? 'bi bi-star-fill rating-star' : 'bi bi-star rating-star';
            });
        });
    });

    const btnResena = document.getElementById('btn-enviar-calificacion');
    if (btnResena) {
        btnResena.addEventListener('click', () => {
            if (ratingActual === 0) return alert("Elige de 1 a 5 estrellas.");
            alert("Reseña enviada. ¡Gracias por valorar el trabajo manual!");
            const modalCalifEl = document.getElementById('modalCalificar');
            if (modalCalifEl) bootstrap.Modal.getOrCreateInstance(modalCalifEl).hide();
        });
    }

    // Inicializar visualmente el carrito al cargar cualquier página
    actualizarBadgeCarrito();
    renderizarCarrito();
});