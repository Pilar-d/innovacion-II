// artesano.js

// Función para dar formato a moneda chilena
const formatearCLP = (valor) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(valor);

// Variables Globales para los gráficos
let chartVentas;
let chartCategorias;

// Función para cargar datos (lee del LocalStorage para simular conexión)
function cargarDatosSimulados() {
    let ventasExtra = parseInt(localStorage.getItem('ventasSimuladas')) || 0;
    let ingresosExtra = parseInt(localStorage.getItem('ingresosSimulados')) || 0;

    // Actualizamos las tarjetas de texto
    let ingresosBase = 320000; // Ingresos que ya tenía el artesano
    let ventasBase = 12;

    document.getElementById('txt-ingresos').innerText = formatearCLP(ingresosBase + ingresosExtra);
    document.getElementById('txt-ventas').innerText = ventasBase + ventasExtra;

    // Actualizar el gráfico de líneas (Sumamos las ventas extra al último mes)
    if(chartVentas) {
        chartVentas.data.datasets[0].data[5] = 4 + ventasExtra; // El mes de 'Junio'
        chartVentas.update();
    }
}

// Inicializar Gráficos al cargar la página
document.addEventListener("DOMContentLoaded", function() {
    
    // Configuración Gráfico de Ventas (Líneas)
    const ctxVentas = document.getElementById('graficoVentas').getContext('2d');
    chartVentas = new Chart(ctxVentas, {
        type: 'line',
        data: {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            datasets: [{
                label: 'Artículos Vendidos',
                data: [5, 8, 3, 9, 6, 4], // Datos iniciales base
                borderColor: '#8B5A2B',
                backgroundColor: 'rgba(139, 90, 43, 0.2)',
                borderWidth: 3,
                fill: true,
                tension: 0.4 // Curva suave
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } }
        }
    });

    // Configuración Gráfico de Categorías (Dona)
    const ctxCategorias = document.getElementById('graficoCategorias').getContext('2d');
    chartCategorias = new Chart(ctxCategorias, {
        type: 'doughnut',
        data: {
            labels: ['Textil', 'Alfarería', 'Madera'],
            datasets: [{
                data: [60, 25, 15],
                backgroundColor: ['#D2691E', '#8B5A2B', '#F4EBE1'],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            cutout: '70%'
        }
    });

    // Cargar los datos interactivos al inicio
    cargarDatosSimulados();
});