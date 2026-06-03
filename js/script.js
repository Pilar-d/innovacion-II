// Activa la pestaña correspondiente en el modal de Login según la opción clickeada
function activarTab(rol) {
    if (rol === 'artesano') {
        const triggerEl = document.querySelector('#artesano-tab');
        if (triggerEl) {
            // Utilizamos la API de Bootstrap para mostrar la pestaña
            bootstrap.Tab.getOrCreateInstance(triggerEl).show();
        }
    }
}

// Simulación de envío de credenciales para el inicio de sesión
function procesarLogin(event, tipoUsuario) {
    // Evita que la página se recargue al enviar el formulario
    event.preventDefault();
    
    alert(`¡Simulación exitosa! Iniciando sesión en la plataforma como: ${tipoUsuario}`);
    
    // Cerramos el modal dinámicamente tras la alerta
    const modalEl = document.getElementById('loginModal');
    if (modalEl) {
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) {
            modal.hide();
        }
    }
}

// Función que maneja el envío del formulario de login
function procesarLogin(event, tipoUsuario) {
    // 1. Evita que la página se recargue inmediatamente al enviar el formulario
    event.preventDefault();
    
    // 2. Evaluamos qué tipo de usuario es para redirigirlo a la ruta correspondiente
    if (tipoUsuario === 'Cliente' ) {
        // Redirige al dashboard del cliente
        window.location.href = "./html/cliente/cliente_dashboard.html";
        
    } else if (tipoUsuario === 'Administrador/Artesano') {
        // Redirige al dashboard del artesano
        window.location.href = "./html/artesano/artesano_dashboard.html";
    }
}