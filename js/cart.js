// BÉEK Custom Cart & WhatsApp Inquiry System
document.addEventListener('DOMContentLoaded', () => {
    // Initial State from LocalStorage
    let cart = JSON.parse(localStorage.getItem('beek_cart')) || [];
    const whatsappNumber = '525534048425'; // BÉEK official WhatsApp number

    // Cache DOM elements
    const cartBadge = document.querySelector('.navbar .badge') || createNavbarBadge();
    const offcanvasBody = document.querySelector('#offcanvasCart .offcanvas-body');

    // Make sure we have proper references for cart count badges
    function updateBadgeCounts() {
        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        // Find all badges and update them
        const badges = document.querySelectorAll('.badge.bg-primary, .badge.bg-light');
        badges.forEach(badge => {
            if (badge.closest('#offcanvasCart') || badge.closest('nav') || badge.closest('ul')) {
                badge.textContent = totalQty;
                if (totalQty === 0) {
                    badge.style.display = 'none';
                } else {
                    badge.style.display = 'inline-block';
                }
            }
        });
    }

    // Helper to create badge if not exists
    function createNavbarBadge() {
        const cartLink = document.querySelector('a[data-bs-target="#offcanvasCart"]');
        if (cartLink) {
            let badge = cartLink.querySelector('.badge');
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'badge bg-primary rounded-pill position-absolute translate-middle-y start-100';
                badge.style.fontSize = '0.65rem';
                badge.style.padding = '0.25em 0.5em';
                cartLink.style.position = 'relative';
                cartLink.appendChild(badge);
            }
            return badge;
        }
        return null;
    }

    // Save cart state
    function saveCart() {
        localStorage.setItem('beek_cart', JSON.stringify(cart));
        updateBadgeCounts();
        renderCartUI();
    }

    // Add item to cart
    window.addToCart = function(id, name, price, img) {
        const cleanPrice = parseInt(price.replace(/[^0-9]/g, '')) || 0;
        
        const existingItem = cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: id,
                name: name,
                price: cleanPrice,
                img: img,
                quantity: 1
            });
        }
        saveCart();
        
        // Trigger visual feedback (toast notification)
        const toastEl = document.createElement('div');
        toastEl.className = 'position-fixed bottom-0 end-0 p-3';
        toastEl.style.zIndex = '1080';
        toastEl.innerHTML = `
            <div class="toast align-items-center text-white bg-dark border-0 show" role="alert" aria-live="assertive" aria-atomic="true">
              <div class="d-flex">
                <div class="toast-body">
                  ✨ "${name}" añadido a tu cotización.
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
              </div>
            </div>
        `;
        document.body.appendChild(toastEl);
        setTimeout(() => {
            toastEl.remove();
        }, 3000);
    };

    // Remove item from cart
    window.removeFromCart = function(id) {
        cart = cart.filter(item => item.id !== id);
        saveCart();
    };

    // Update quantity
    window.updateQty = function(id, delta) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.id !== id);
            }
            saveCart();
        }
    };

    // Empty cart
    window.clearCart = function() {
        cart = [];
        saveCart();
    };

    // Format money helper
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            minimumFractionDigits: 2
        }).format(amount) + ' MXN';
    }

    // Render the Cart UI inside the side panel
    function renderCartUI() {
        if (!offcanvasBody) return;

        if (cart.length === 0) {
            offcanvasBody.innerHTML = `
                <div class="text-center py-5">
                    <svg class="mb-3 text-body-secondary" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                    </svg>
                    <p class="fs-5 text-dark fw-medium">Tu lista de cotización está vacía</p>
                    <p class="text-secondary small">Explora nuestros productos de autor e Instagram y agrégalos aquí para cotizarlos a la medida.</p>
                    <button class="btn btn-outline-dark btn-sm mt-3" data-bs-dismiss="offcanvas">Seguir explorando</button>
                </div>
            `;
            return;
        }

        let totalAmount = 0;
        let itemsHTML = '';

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalAmount += itemTotal;

            itemsHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center py-3 border-bottom">
                    <div class="d-flex align-items-center gap-3">
                        <img src="${item.img}" alt="${item.name}" class="rounded" style="width: 60px; height: 60px; object-fit: cover;">
                        <div>
                            <h6 class="my-0 text-dark fw-semibold" style="font-family: var(--bs-body-font-family);">${item.name}</h6>
                            <small class="text-secondary d-block mb-1">${formatCurrency(item.price)}</small>
                            <div class="d-flex align-items-center gap-2">
                                <button onclick="updateQty('${item.id}', -1)" class="btn btn-sm btn-light p-0 d-flex align-items-center justify-content-center" style="width: 24px; height: 24px; font-size: 14px; border-radius: 50%;">-</button>
                                <span class="fw-semibold px-1 text-dark" style="font-size: 14px;">${item.quantity}</span>
                                <button onclick="updateQty('${item.id}', 1)" class="btn btn-sm btn-light p-0 d-flex align-items-center justify-content-center" style="width: 24px; height: 24px; font-size: 14px; border-radius: 50%;">+</button>
                            </div>
                        </div>
                    </div>
                    <div class="text-end">
                        <span class="text-dark fw-medium d-block">${formatCurrency(itemTotal)}</span>
                        <a href="javascript:void(0)" onclick="removeFromCart('${item.id}')" class="text-danger small text-decoration-none">Eliminar</a>
                    </div>
                </li>
            `;
        });

        offcanvasBody.innerHTML = `
            <div class="order-md-last h-100 d-flex flex-column justify-content-between">
                <div>
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <span class="text-uppercase fw-semibold tracking-wider text-dark" style="font-size: 0.85rem;">Mis Muebles (${cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
                        <a href="javascript:void(0)" onclick="clearCart()" class="text-secondary small text-decoration-none">Limpiar todo</a>
                    </div>
                    <ul class="list-group mb-3" style="max-height: 55vh; overflow-y: auto;">
                        ${itemsHTML}
                    </ul>
                </div>
                
                <div class="border-top pt-3 bg-white mt-auto">
                    <div class="d-flex justify-content-between mb-3">
                        <span class="fw-bold text-uppercase text-dark">Total Estimado*</span>
                        <strong class="text-dark fs-5">${formatCurrency(totalAmount)}</strong>
                    </div>
                    <p class="text-secondary small mb-3 text-start" style="line-height: 1.4;">
                        *El precio es un estimado de partida. Al enviar la cotización, nuestro diseñador validará dimensiones, acabados de madera y opciones de envío contigo.
                    </p>
                    <button class="w-100 btn btn-dark btn-lg py-3 text-uppercase font-semibold rounded-3 d-flex align-items-center justify-content-center gap-2" onclick="sendWhatsAppQuote()">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12.01 2.01c-5.52 0-10 4.48-10 10 0 1.9.53 3.68 1.46 5.22L2.1 21.99l4.9-1.34c1.47.8 3.14 1.25 4.9 1.25 5.52 0 10-4.48 10-10a10 10 0 0 0-10-10Zm5.4 14.21c-.24.68-1.21 1.26-1.68 1.33-.42.06-.97.11-2.91-.7-2.48-1.04-4.08-3.6-4.2-3.77-.12-.17-.98-1.33-.98-2.54 0-1.21.61-1.8.84-2.04.24-.24.5-.3.68-.3h.48c.18 0 .42-.06.67.54.24.6.84 2.1.9 2.23.06.12.12.3.03.48-.09.18-.18.3-.36.54-.18.24-.36.42-.54.6-.2.2-.42.42-.18.84.24.42 1.07 1.8 2.29 2.89.84.75 1.55 1 1.97 1.2.42.2.66.18.9-.06.24-.24 1.02-1.2 1.3-1.63.26-.42.54-.36.9-.24.36.12 2.28 1.08 2.67 1.28.39.2.65.3.74.45.1.16.1.91-.14 1.59Z"/>
                        </svg>
                        Solicitar por WhatsApp
                    </button>
                </div>
            </div>
        `;
    }

    // Generate WhatsApp text and redirect
    window.sendWhatsAppQuote = function() {
        if (cart.length === 0) return;

        let message = `*SOLICITUD DE COTIZACIÓN - BÉEK DISEÑO INTERIOR*\n\n`;
        message += `Hola BÉEK, estuve revisando su sitio web y me gustaría cotizar las siguientes piezas a la medida:\n\n`;

        cart.forEach((item, idx) => {
            message += `*${idx + 1}. ${item.name}*\n`;
            message += `   Cantidad: ${item.quantity}\n`;
            message += `   Precio unitario: ${formatCurrency(item.price)}\n`;
            message += `   Total pieza: ${formatCurrency(item.price * item.quantity)}\n\n`;
        });

        const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        message += `*Total estimado de mobiliario:* ${formatCurrency(totalAmount)}\n\n`;
        message += `¿Me podrían brindar información sobre disponibilidad, personalización de maderas (Tzalam/Encino/Nogal) y costo de envío? ¡Muchas gracias!`;

        const encodedMessage = encodeURIComponent(message);
        const waUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
        
        window.open(waUrl, '_blank');
    };

    // Event delegation to capture click on "Añadir a mi Cotización"
    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-add-quote, [data-action="add-to-quote"]');
        if (btn) {
            e.preventDefault();
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = btn.getAttribute('data-price');
            const img = btn.getAttribute('data-img');
            if (id && name && price && img) {
                addToCart(id, name, price, img);
            }
        }
    });

    // Initialize UI on load
    updateBadgeCounts();
    renderCartUI();
});
