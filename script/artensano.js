// script/artesano.js

const formatearCLP = (valor) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(valor);
let chartVentas;
let chartCategorias;

/* =================================================================
   1. DASHBOARD Y MÉTRICAS
================================================================= */
function cargarDatosSimulados() {
    let ventasExtra = parseInt(localStorage.getItem('ventasSimuladas')) || 0;
    let ingresosExtra = parseInt(localStorage.getItem('ingresosSimulados')) || 0;

    let ingresosBase = 320000; 
    let ventasBase = 12;

    const txtIngresos = document.getElementById('txt-ingresos');
    const txtVentas = document.getElementById('txt-ventas');
    
    if (txtIngresos) txtIngresos.innerText = formatearCLP(ingresosBase + ingresosExtra);
    if (txtVentas) txtVentas.innerText = ventasBase + ventasExtra;

    if(chartVentas) {
        chartVentas.data.datasets[0].data[5] = 4 + ventasExtra; 
        chartVentas.update();
    }
}

/* =================================================================
   2. ÓRDENES DE COMPRA
================================================================= */
function renderizarOrdenesDinamicas() {
    const tbody = document.getElementById('lista-pedidos-dinamicos');
    if (!tbody) return;

    let pedidosNuevos = JSON.parse(localStorage.getItem('pedidos_sistema')) || [];
    let html = '';

    const estOriginal = localStorage.getItem('estado_envio_ORD-0012') === 'Enviado';
    html += `
        <tr>
            <td class="fw-bold">#ORD-0012</td>
            <td>María Pérez <br> <small class="text-muted">maria@prueba.cl</small></td>
            <td>$45.000</td>
            <td><span class="badge ${estOriginal ? 'bg-primary' : 'bg-warning text-dark'} rounded-pill px-3">${estOriginal ? 'Enviado' : 'Pendiente'}</span></td>
            <td>
                <button class="btn btn-sm btn-${estOriginal ? 'secondary' : 'success'} btn-aprobar-envio" data-orden="ORD-0012" data-email="maria@prueba.cl" ${estOriginal ? 'disabled' : ''}>
                    ${estOriginal ? '<i class="bi bi-check-all"></i> Enviado' : '<i class="bi bi-send-check"></i> Aprobar y Enviar Tracking'}
                </button>
            </td>
        </tr>
    `;

    pedidosNuevos.reverse().forEach(pedido => {
        const isApproved = localStorage.getItem('estado_envio_' + pedido.id) === 'Enviado';
        const badgeClass = isApproved ? 'bg-primary text-white' : 'bg-warning text-dark';
        const badgeText = isApproved ? 'Enviado' : 'Pendiente';
        
        const btnDisabled = isApproved ? 'disabled' : '';
        const btnClass = isApproved ? 'btn-secondary' : 'btn-success';
        const btnText = isApproved ? '<i class="bi bi-check-all"></i> Enviado' : '<i class="bi bi-send-check"></i> Aprobar y Enviar Tracking';

        html += `
            <tr>
                <td class="fw-bold">${pedido.id}</td>
                <td>${pedido.cliente} <br> <small class="text-muted">${pedido.email}</small></td>
                <td>${formatearCLP(pedido.total)}</td>
                <td><span class="badge ${badgeClass} rounded-pill px-3">${badgeText}</span></td>
                <td>
                    <button class="btn btn-sm ${btnClass} btn-aprobar-envio" data-orden="${pedido.id}" data-email="${pedido.email}" ${btnDisabled}>
                        ${btnText}
                    </button>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = html;

    document.querySelectorAll('.btn-aprobar-envio').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const boton = e.target.closest('button');
            const ordenID = boton.getAttribute('data-orden');
            const email = boton.getAttribute('data-email');
            
            const trackNum = "TRK" + Math.floor(Math.random() * 1000000);
            
            const trackingInfo = {
                id: trackNum,
                fechaSalida: new Date().toLocaleDateString(),
                ruta: "Victoria - Domicilio Cliente",
                fechaLlegada: "En 3 a 5 días hábiles",
                estado: "En Camino"
            };

            localStorage.setItem('tracking_' + ordenID, JSON.stringify(trackingInfo));
            localStorage.setItem('estado_envio_' + ordenID, 'Enviado');
            
            alert(`¡PEDIDO GESTIONADO CON ÉXITO!\n\nSe ha notificado al cliente mediante el correo: ${email}\nEl número de seguimiento asignado es: ${trackNum}`);
            window.location.reload();
        });
    });
}

/* =================================================================
   3. GESTIÓN DE INVENTARIO (NUEVO)
================================================================= */
// Base de datos de inventario simulada
let inventario = JSON.parse(localStorage.getItem('inventario_artesano')) || [
    { codigo: '#TXT-01', nombre: 'Manta a Telar Mapuche', categoria: 'Textil', stock: 12 },
    { codigo: '#TXT-02', nombre: 'Poncho de Lana Cruda', categoria: 'Textil', stock: 2 },
    { codigo: '#ALF-01', nombre: 'Vasija de Greda Tradicional', categoria: 'Alfarería', stock: 8 },
    { codigo: '#ORF-01', nombre: 'Anillo de Plata Lapislázuli', categoria: 'Orfebrería', stock: 15 }
];

function renderizarInventario() {
    const tbody = document.getElementById('lista-inventario');
    if (!tbody) return;

    tbody.innerHTML = '';

    inventario.forEach(item => {
        // Logica de colores según stock
        const esCritico = item.stock < 5;
        const colorTexto = esCritico ? 'text-danger' : 'text-dark';
        const badgeHTML = esCritico 
            ? '<span class="badge bg-danger rounded-pill">Stock Crítico</span>' 
            : '<span class="badge bg-success rounded-pill">Óptimo</span>';

        tbody.innerHTML += `
            <tr>
                <td class="text-muted fw-bold">${item.codigo}</td>
                <td class="fw-semibold">${item.nombre}</td>
                <td>${item.categoria}</td>
                <td class="fs-5 fw-bold ${colorTexto}">${item.stock}</td>
                <td>${badgeHTML}</td>
                <td>
                    <div class="input-group input-group-sm mx-auto" style="width: 110px;">
                        <button class="btn btn-outline-secondary" type="button" onclick="cambiarStock('${item.codigo}', -1)">-</button>
                        <input type="text" class="form-control text-center bg-white" value="${item.stock}" readonly>
                        <button class="btn btn-outline-secondary" type="button" onclick="cambiarStock('${item.codigo}', 1)">+</button>
                    </div>
                </td>
            </tr>
        `;
    });
}

// Función global para ser llamada desde el HTML
window.cambiarStock = function(codigo, cantidad) {
    const producto = inventario.find(item => item.codigo === codigo);
    if (producto) {
        producto.stock += cantidad;
        if (producto.stock < 0) producto.stock = 0; // Evitar stock negativo
        renderizarInventario(); // Redibujar tabla
    }
};

// Escuchar botón Guardar
document.addEventListener("DOMContentLoaded", () => {
    const btnGuardarInventario = document.getElementById('btn-guardar-inventario');
    if (btnGuardarInventario) {
        btnGuardarInventario.addEventListener('click', () => {
            localStorage.setItem('inventario_artesano', JSON.stringify(inventario));
            alert("¡Inventario actualizado con éxito!");
        });
    }
});


/* =================================================================
   INICIALIZACIÓN DE LA PÁGINA
================================================================= */
document.addEventListener("DOMContentLoaded", function() {
    
    // Gráficos del Dashboard
    const ctxVentas = document.getElementById('graficoVentas');
    if (ctxVentas && typeof Chart !== 'undefined') {
        chartVentas = new Chart(ctxVentas.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                datasets: [{
                    label: 'Artículos Vendidos',
                    data: [5, 8, 3, 9, 6, 4],
                    borderColor: '#8B5A2B',
                    backgroundColor: 'rgba(139, 90, 43, 0.2)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: { responsive: true, plugins: { legend: { display: false } } }
        });
    }

    const ctxCategorias = document.getElementById('graficoCategorias');
    if (ctxCategorias && typeof Chart !== 'undefined') {
        chartCategorias = new Chart(ctxCategorias.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: ['Textil', 'Alfarería', 'Madera'],
                datasets: [{
                    data: [60, 25, 15],
                    backgroundColor: ['#D2691E', '#8B5A2B', '#F4EBE1'],
                    hoverOffset: 4
                }]
            },
            options: { responsive: true, cutout: '70%' }
        });
    }

    // Ejecutar funciones según la vista
    cargarDatosSimulados();
    renderizarOrdenesDinamicas();
    renderizarInventario();
});