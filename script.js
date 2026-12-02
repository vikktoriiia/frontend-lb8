// ========================================
// МАСИВ ТОВАРІВ
// ========================================

const products = [
    {
        id: 1,
        name: 'Жакет-кейп чорний',
        price: 6399,
        image: 'images/product1.webp',
        category: 'outerwear',
        isNew: true,
        popular: true,
        rating: 5,
        description: 'Елегантний чорний жакет-кейп із виразним силуетом. Ідеально доповнює сучасні вечірні та повсякденні образи.'
    },
    {
        id: 2,
        name: 'Джинси bootcut, висока посадка, темно-сині',
        price: 3999,
        image: 'images/product2.webp',
        category: 'jeans',
        isNew: false,
        popular: true,
        rating: 5,
        description: 'Темно-сині джинси з високою посадкою та силуетом bootcut. Універсальна модель для стильних повсякденних образів.'
    },
    {
        id: 3,
        name: 'Топ корсетний з баскою бежевий',
        price: 1999,
        image: 'images/product3.webp',
        category: 'tops',
        isNew: true,
        popular: false,
        rating: 4,
        description: 'Витончений корсетний топ бежевого кольору з баскою. Підкреслює силует та створює елегантний жіночний образ.'
    },
    {
        id: 4,
        name: 'Сарафан міді лляний темно-синій',
        price: 3399,
        image: 'images/product4.webp',
        category: 'dresses',
        isNew: false,
        popular: true,
        rating: 5,
        description: 'Лляний сарафан довжини міді у темно-синьому кольорі. Лаконічний дизайн для комфортних та витончених образів.'
    },
    {
        id: 5,
        name: 'Светр в’язаний на блискавці коричневий',
        price: 4599,
        image: 'images/product5.webp',
        category: 'outerwear',
        isNew: false,
        popular: false,
        rating: 4,
        description: 'Затишний в’язаний светр коричневого кольору на блискавці. Чудове доповнення до гардероба в прохолодний сезон.'
    },
    {
        id: 6,
        name: 'Корсет Sateen рожевий',
        price: 3299,
        image: 'images/product6.webp',
        category: 'tops',
        isNew: true,
        popular: true,
        rating: 5,
        description: 'Рожевий корсет Sateen з витонченим силуетом. Елегантна модель для особливих подій та романтичних образів.'
    }
];

// ========================================
// ОТРИМАННЯ HTML-ЕЛЕМЕНТІВ
// ========================================

const productGrid = document.getElementById('product-grid');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const noResults = document.getElementById('no-results');
const filterStatus = document.getElementById('filter-status');

const favoritesButton = document.getElementById('favorites-button');
const favoritesCount = document.getElementById('favorites-count');

const cartButton = document.getElementById('cart-button');
const cartCount = document.getElementById('cart-count');
const cartModal = document.getElementById('cart-modal');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');

const productModal = document.getElementById('product-modal');
const modalImage = document.getElementById('modal-image');
const modalName = document.getElementById('modal-name');
const modalPrice = document.getElementById('modal-price');
const modalRating = document.getElementById('modal-rating');
const modalDescription = document.getElementById('modal-description');
const modalFavorite = document.getElementById('modal-favorite');

const addToCartButton = document.getElementById('add-to-cart');
const sizeButtons = document.querySelectorAll('.size-button');
const sizeError = document.getElementById('size-error');

const menuToggle = document.getElementById('menu-toggle');
const navigation = document.getElementById('navigation');
const dropdown = document.querySelector('.dropdown');
const dropdownButton = document.querySelector('.dropdown-button');

const toast = document.getElementById('toast');

// ========================================
// ПОЧАТКОВИЙ СТАН
// ========================================

let currentFilter = 'all';
let currentProduct = null;
let selectedSize = null;
let toastTimer;

// Отримання збережених даних
function loadData(key, defaultValue) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : defaultValue;
    } catch {
        return defaultValue;
    }
}

// Збереження даних
function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Сайт працюватиме навіть без localStorage
    }
}

// Відновлення обраних товарів і кошика
const savedFavorites = loadData('estore-favorites', []);
const savedCart = loadData('estore-cart', []);

let favorites = new Set(
    Array.isArray(savedFavorites)
        ? savedFavorites.filter(id =>
            products.some(product => product.id === id)
        )
        : []
);

let cart = Array.isArray(savedCart)
    ? savedCart.filter(item =>
        item &&
        products.some(product => product.id === item.id) &&
        ['XS', 'S', 'M', 'L'].includes(item.size) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    )
    : [];

// ========================================
// ДОПОМІЖНІ ФУНКЦІЇ
// ========================================

// Форматування ціни
function formatPrice(price) {
    return new Intl.NumberFormat('uk-UA').format(price) + ' ₴';
}

// Формування рейтингу
function getRating(rating) {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}

// Пошук товару за ідентифікатором
function getProduct(id) {
    return products.find(product => product.id === Number(id));
}

// Сповіщення
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// ========================================
// ВІДОБРАЖЕННЯ КАТАЛОГУ
// ========================================

function renderProducts() {

    const search = searchInput.value.trim().toLowerCase();

    const filteredProducts = products.filter(product => {

        let matchesFilter = true;

        switch (currentFilter) {

            case 'all':
                matchesFilter = true;
                break;

            case 'new':
                matchesFilter = product.isNew;
                break;

            case 'popular':
                matchesFilter = product.popular;
                break;

            case 'favorites':
                matchesFilter = favorites.has(product.id);
                break;

            default:
                matchesFilter =
                    product.category === currentFilter;
        }

        const matchesSearch =
            product.name.toLowerCase().includes(search);

        return matchesFilter && matchesSearch;
    });

    productGrid.innerHTML = filteredProducts.map(product => {

        const isFavorite = favorites.has(product.id);

        return `
            <article class="product-card">

                <div class="product-image">

                    <button class="product-open"
                            data-open-product="${product.id}"
                            aria-label="Переглянути ${product.name}">

                        <img src="${product.image}"
                             alt="${product.name}"
                             loading="lazy">

                        <span class="quick-view">
                            Переглянути товар
                        </span>

                    </button>

                    ${product.isNew
            ? '<span class="product-label">New</span>'
            : ''
        }

                    <button
                        class="favorite-button
                               ${isFavorite ? 'selected' : ''}"
                        data-favorite="${product.id}"
                        aria-label="${isFavorite
            ? 'Видалити з обраного'
            : 'Додати до обраного'}"
                        aria-pressed="${isFavorite}">

                        ${isFavorite ? '♥' : '♡'}

                    </button>

                </div>

                <div class="rating"
                     aria-label="Рейтинг ${product.rating} із 5">
                    ${getRating(product.rating)}
                </div>

                <h3>
                    <button class="product-name"
                            data-open-product="${product.id}">
                        ${product.name}
                    </button>
                </h3>

                <p class="price">
                    ${formatPrice(product.price)}
                </p>

            </article>
        `;

    }).join('');

    noResults.hidden = filteredProducts.length !== 0;

    const filterNames = {
        all: 'Усі товари',
        new: 'Новинки',
        popular: 'Популярні товари',
        favorites: 'Обрані товари',
        outerwear: 'Верхній одяг',
        dresses: 'Сукні та сарафани',
        tops: 'Топи та корсети',
        jeans: 'Джинси'
    };

    filterStatus.textContent =
        `${filterNames[currentFilter] || 'Товари'}: ` +
        `${filteredProducts.length}`;
}

// ========================================
// ФІЛЬТРАЦІЯ ТОВАРІВ
// ========================================

function setFilter(filter) {

    currentFilter = filter;

    // Очищення попереднього пошуку
    searchInput.value = '';

    document.querySelectorAll('.filter-button')
        .forEach(button => {

            const isActive =
                button.dataset.filter === filter;

            button.classList.toggle('active', isActive);

            button.setAttribute(
                'aria-pressed',
                String(isActive)
            );
        });

    renderProducts();
}

// ========================================
// ПОШУК ТОВАРІВ
// ========================================

function searchProducts() {

    currentFilter = 'all';

    document.querySelectorAll('.filter-button')
        .forEach(button => {

            const isActive = button.dataset.filter === 'all';

            button.classList.toggle('active', isActive);
            button.setAttribute(
                'aria-pressed',
                String(isActive)
            );
        });

    renderProducts();
}

// Пошук під час введення тексту
searchInput.addEventListener('input', searchProducts);

// Пошук при натисканні на кнопку
searchButton.addEventListener('click', () => {

    searchProducts();

    document.getElementById('products')
        .scrollIntoView({ behavior: 'smooth' });
});

// Пошук за допомогою Enter
searchInput.addEventListener('keydown', event => {

    if (event.key === 'Enter') {

        searchProducts();

        document.getElementById('products')
            .scrollIntoView({ behavior: 'smooth' });
    }
});

// ========================================
// ОБРАНІ ТОВАРИ
// ========================================

function updateFavorites() {

    favoritesCount.textContent = favorites.size;

    saveData('estore-favorites', [...favorites]);
}

function toggleFavorite(id) {

    id = Number(id);

    if (!getProduct(id)) {
        return;
    }

    if (favorites.has(id)) {

        favorites.delete(id);
        showToast('Товар видалено з обраного');

    } else {

        favorites.add(id);
        showToast('Товар додано до обраного');
    }

    updateFavorites();
    renderProducts();
    updateModalFavorite();
}

// Перегляд обраних товарів
favoritesButton.addEventListener('click', () => {

    setFilter('favorites');

    document.getElementById('products')
        .scrollIntoView({ behavior: 'smooth' });
});

// ========================================
// МОДАЛЬНІ ВІКНА
// ========================================

function openModal(modal) {

    if (!modal.open) {
        modal.showModal();
    }

    document.body.classList.add('modal-open');
}

function closeModal(modal) {

    if (modal && modal.open) {
        modal.close();
    }
}

// Відновлення прокрутки після закриття
document.querySelectorAll('.modal').forEach(modal => {

    modal.addEventListener('close', () => {

        if (!document.querySelector('.modal[open]')) {
            document.body.classList.remove('modal-open');
        }
    });

    // Закриття при натисканні за межами вікна
    modal.addEventListener('click', event => {

        if (event.target !== modal) {
            return;
        }

        const rect = modal.getBoundingClientRect();

        const outside =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;

        if (outside) {
            closeModal(modal);
        }
    });
});

// ========================================
// ДЕТАЛЬНА КАРТКА ТОВАРУ
// ========================================

function openProduct(id) {

    const product = getProduct(id);

    if (!product) {
        return;
    }

    currentProduct = product;
    selectedSize = null;

    modalImage.src = product.image;
    modalImage.alt = product.name;

    modalName.textContent = product.name;
    modalPrice.textContent = formatPrice(product.price);
    modalRating.textContent = getRating(product.rating);

    modalRating.setAttribute(
        'aria-label',
        `Рейтинг ${product.rating} із 5`
    );

    modalDescription.textContent = product.description;

    // Скидання вибраного розміру
    sizeButtons.forEach(button => {

        button.classList.remove('selected');
        button.setAttribute('aria-pressed', 'false');
    });

    sizeError.hidden = true;

    updateModalFavorite();

    openModal(productModal);
}

// Оновлення кнопки обраного у картці
function updateModalFavorite() {

    if (!currentProduct) {
        return;
    }

    const isFavorite = favorites.has(currentProduct.id);

    modalFavorite.textContent = isFavorite
        ? '♥ Видалити з обраного'
        : '♡ Додати до обраного';

    modalFavorite.classList.toggle(
        'selected',
        isFavorite
    );

    modalFavorite.setAttribute(
        'aria-pressed',
        String(isFavorite)
    );
}

modalFavorite.addEventListener('click', () => {

    if (currentProduct) {
        toggleFavorite(currentProduct.id);
    }
});

// ========================================
// ВИБІР РОЗМІРУ
// ========================================

sizeButtons.forEach(button => {

    button.addEventListener('click', () => {

        selectedSize = button.dataset.size;

        sizeButtons.forEach(item => {

            const isSelected = item === button;

            item.classList.toggle(
                'selected',
                isSelected
            );

            item.setAttribute(
                'aria-pressed',
                String(isSelected)
            );
        });

        sizeError.hidden = true;
    });
});

// ========================================
// ДОДАВАННЯ ДО КОШИКА
// ========================================

addToCartButton.addEventListener('click', () => {

    if (!currentProduct) {
        return;
    }

    // Перевірка вибору розміру
    if (!selectedSize) {

        sizeError.hidden = false;
        sizeButtons[0].focus();
        return;
    }

    const existingItem = cart.find(item =>

        item.id === currentProduct.id &&
        item.size === selectedSize
    );

    if (existingItem) {

        existingItem.quantity += 1;

    } else {

        cart.push({
            id: currentProduct.id,
            size: selectedSize,
            quantity: 1
        });
    }

    updateCart();

    closeModal(productModal);

    showToast('Товар успішно додано до кошика');
});

// ========================================
// ОНОВЛЕННЯ КОШИКА
// ========================================

function updateCart() {

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartCount.textContent = totalQuantity;

    saveData('estore-cart', cart);

    renderCart();
}

// Відображення вмісту кошика
function renderCart() {

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="cart-empty">
                Ваш кошик поки порожній.
            </p>
        `;

        cartTotal.textContent = '0 ₴';

        return;
    }

    cartItems.innerHTML = cart.map((item, index) => {

        const product = getProduct(item.id);

        return `
            <div class="cart-item">

                <img src="${product.image}"
                     alt="${product.name}">

                <div class="cart-item-details">

                    <h3>${product.name}</h3>

                    <p>Розмір: ${item.size}</p>

                    <p class="cart-item-price">
                        ${formatPrice(
            product.price * item.quantity
        )}
                    </p>

                    <div class="quantity-control">

                        <button data-minus="${index}"
                                aria-label="Зменшити кількість">
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button data-plus="${index}"
                                aria-label="Збільшити кількість">
                            +
                        </button>

                    </div>

                </div>

                <button class="remove-item"
                        data-remove="${index}"
                        aria-label="Видалити товар">
                    ×
                </button>

            </div>
        `;

    }).join('');

    // Розрахунок загальної вартості
    const total = cart.reduce((sum, item) => {

        const product = getProduct(item.id);

        return sum + product.price * item.quantity;

    }, 0);

    cartTotal.textContent = formatPrice(total);
}

// Зміна кількості та видалення товарів
cartItems.addEventListener('click', event => {

    const plusButton = event.target.closest('[data-plus]');
    const minusButton = event.target.closest('[data-minus]');
    const removeButton = event.target.closest('[data-remove]');

    if (plusButton) {

        const index = Number(plusButton.dataset.plus);

        cart[index].quantity += 1;

    } else if (minusButton) {

        const index = Number(minusButton.dataset.minus);

        if (cart[index].quantity > 1) {

            cart[index].quantity -= 1;

        } else {

            cart.splice(index, 1);
        }

    } else if (removeButton) {

        const index = Number(removeButton.dataset.remove);

        cart.splice(index, 1);

    } else {

        return;
    }

    updateCart();
});

// Відкриття кошика
cartButton.addEventListener('click', () => {

    renderCart();
    openModal(cartModal);
});

// ========================================
// МОБІЛЬНЕ МЕНЮ
// ========================================

function closeNavigation() {

    navigation.classList.remove('open');
    dropdown.classList.remove('open');

    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Відкрити меню');

    dropdownButton.setAttribute('aria-expanded', 'false');

    menuToggle.textContent = '☰';
}

menuToggle.addEventListener('click', () => {

    const isOpen = navigation.classList.toggle('open');

    menuToggle.textContent = isOpen ? '×' : '☰';

    menuToggle.setAttribute(
        'aria-expanded',
        String(isOpen)
    );

    menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Закрити меню' : 'Відкрити меню'
    );

    if (!isOpen) {
        closeNavigation();
    }
});

// ========================================
// ВИПАДАЮЧИЙ КАТАЛОГ
// ========================================

const mobileMedia = window.matchMedia('(max-width: 1250px)');

dropdownButton.addEventListener('click', () => {

    const isOpen = dropdown.classList.toggle('open');

    dropdownButton.setAttribute(
        'aria-expanded',
        String(isOpen)
    );
});

// Відкриття каталогу при наведенні
dropdown.addEventListener('mouseenter', () => {

    if (!mobileMedia.matches) {
        dropdownButton.setAttribute('aria-expanded', 'true');
    }
});

dropdown.addEventListener('mouseleave', () => {

    if (!mobileMedia.matches) {

        dropdown.classList.remove('open');

        dropdownButton.setAttribute(
            'aria-expanded',
            String(dropdown.contains(document.activeElement))
        );
    }
});

dropdown.addEventListener('focusin', () => {

    if (!mobileMedia.matches) {
        dropdownButton.setAttribute('aria-expanded', 'true');
    }
});

dropdown.addEventListener('focusout', event => {

    if (!dropdown.contains(event.relatedTarget)) {

        dropdown.classList.remove('open');
        dropdownButton.setAttribute('aria-expanded', 'false');
    }
});

// Закриття меню при зміні розміру екрана
mobileMedia.addEventListener('change', closeNavigation);

// ========================================
// ЗАГАЛЬНА ОБРОБКА НАТИСКАНЬ
// ========================================

document.addEventListener('click', event => {

    // Відкриття детальної картки
    const productButton =
        event.target.closest('[data-open-product]');

    if (productButton) {

        openProduct(productButton.dataset.openProduct);
        return;
    }

    // Додавання до обраного
    const favoriteButton =
        event.target.closest('[data-favorite]');

    if (favoriteButton) {

        toggleFavorite(favoriteButton.dataset.favorite);
        return;
    }

    // Фільтрація товарів
    const filterButton =
        event.target.closest('[data-filter]');

    if (filterButton) {

        setFilter(filterButton.dataset.filter);

        if (filterButton.tagName === 'A') {

            event.preventDefault();

            closeNavigation();

            document.getElementById('products')
                .scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Закриття модального вікна
    const closeButton =
        event.target.closest('[data-close]');

    if (closeButton) {

        const modal = document.getElementById(
            closeButton.dataset.close
        );

        closeModal(modal);
    }

    // Закриття мобільного меню після переходу
    const navLink =
        event.target.closest('.navigation a');

    if (navLink) {
        closeNavigation();
    }

    // Закриття каталогу при натисканні поза ним
    if (!dropdown.contains(event.target)) {

        dropdown.classList.remove('open');

        dropdownButton.setAttribute(
            'aria-expanded',
            'false'
        );
    }
});

// Закриття меню клавішею Escape
document.addEventListener('keydown', event => {

    if (
        event.key === 'Escape' &&
        !document.querySelector('.modal[open]')
    ) {

        closeNavigation();

        if (dropdown.contains(document.activeElement)) {
            document.activeElement.blur();
        }
    }
});

// ========================================
// ПОЧАТКОВИЙ ЗАПУСК
// ========================================

renderProducts();
updateFavorites();
updateCart();