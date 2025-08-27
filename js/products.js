// Products page specific JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initProductFilters();
    initProductSearch();
    initProductSorting();
    initProductPagination();
    initProductActions();
});

// Product filtering
function initProductFilters() {
    const categoryFilters = document.querySelectorAll('input[name="category"]');
    const priceFilters = document.querySelectorAll('input[name="price"]');
    const ratingFilters = document.querySelectorAll('input[name="rating"]');
    
    // Category filters
    categoryFilters.forEach(filter => {
        filter.addEventListener('change', function() {
            applyFilters();
        });
    });
    
    // Price filters
    priceFilters.forEach(filter => {
        filter.addEventListener('change', function() {
            applyFilters();
        });
    });
    
    // Rating filters
    ratingFilters.forEach(filter => {
        filter.addEventListener('change', function() {
            applyFilters();
        });
    });
    
    // Check URL parameters for filters
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    if (categoryParam) {
        const categoryFilter = document.querySelector(`input[name="category"][value="${categoryParam}"]`);
        if (categoryFilter) {
            // Uncheck "all" categories first
            categoryFilters.forEach(f => f.checked = false);
            categoryFilter.checked = true;
            applyFilters();
        }
    }
}

function applyFilters() {
    const productCards = document.querySelectorAll('.product-card');
    const selectedCategories = getSelectedValues('category');
    const selectedPrice = getSelectedValue('price');
    const selectedRating = getSelectedValue('rating');
    
    let visibleCount = 0;
    
    productCards.forEach(card => {
        let showProduct = true;
        
        // Category filter
        if (selectedCategories.length > 0) {
            const productCategory = card.getAttribute('data-category');
            if (!selectedCategories.includes(productCategory)) {
                showProduct = false;
            }
        }
        
        // Price filter
        if (selectedPrice && selectedPrice !== 'all') {
            const productPrice = parseFloat(card.getAttribute('data-price'));
            if (!isPriceInRange(productPrice, selectedPrice)) {
                showProduct = false;
            }
        }
        
        // Rating filter
        if (selectedRating && selectedRating !== 'all') {
            const productRating = parseFloat(card.getAttribute('data-rating'));
            if (!isRatingInRange(productRating, selectedRating)) {
                showProduct = false;
            }
        }
        
        if (showProduct) {
            card.style.display = '';
            card.classList.remove('hidden');
            // Add staggered animation
            setTimeout(() => {
                card.classList.add('fade-in');
            }, visibleCount * 100);
            visibleCount++;
        } else {
            card.style.display = 'none';
            card.classList.add('hidden');
            card.classList.remove('fade-in');
        }
    });
    
    // Show no results message if no products are visible
    toggleNoProducts(visibleCount === 0);
    
    // Update pagination
    updateProductPagination();
}

function getSelectedValues(name) {
    const checkboxes = document.querySelectorAll(`input[name="${name}"]:checked`);
    return Array.from(checkboxes).map(cb => cb.value);
}

function getSelectedValue(name) {
    const radio = document.querySelector(`input[name="${name}"]:checked`);
    return radio ? radio.value : null;
}

function isPriceInRange(price, range) {
    switch (range) {
        case 'under-500':
            return price < 500;
        case '500-1000':
            return price >= 500 && price < 1000;
        case '1000-2000':
            return price >= 1000 && price < 2000;
        case 'over-2000':
            return price >= 2000;
        default:
            return true;
    }
}

function isRatingInRange(rating, range) {
    switch (range) {
        case '5-star':
            return rating >= 5.0;
        case '4-star':
            return rating >= 4.0;
        case '3-star':
            return rating >= 3.0;
        default:
            return true;
    }
}

// Product search
function initProductSearch() {
    const searchInput = document.getElementById('productSearch');
    
    if (searchInput) {
        const debouncedSearch = debounce(function(query) {
            performProductSearch(query);
        }, 300);

        searchInput.addEventListener('input', function() {
            debouncedSearch(this.value.toLowerCase().trim());
        });
    }
}

function performProductSearch(query) {
    const productCards = document.querySelectorAll('.product-card');
    let visibleCount = 0;
    
    productCards.forEach(card => {
        if (!query) {
            // Show all cards if query is empty
            card.style.display = '';
            card.classList.remove('hidden');
            visibleCount++;
        } else {
            // Search in product name, description, and category
            const name = card.querySelector('h3 a').textContent.toLowerCase();
            const description = card.querySelector('.product-description').textContent.toLowerCase();
            const category = card.querySelector('.product-category').textContent.toLowerCase();
            
            if (name.includes(query) || description.includes(query) || category.includes(query)) {
                card.style.display = '';
                card.classList.remove('hidden');
                // Add staggered animation
                setTimeout(() => {
                    card.classList.add('fade-in');
                }, visibleCount * 100);
                visibleCount++;
            } else {
                card.style.display = 'none';
                card.classList.add('hidden');
                card.classList.remove('fade-in');
            }
        }
    });
    
    // Show no results message if no products are visible
    toggleNoProducts(visibleCount === 0);
    
    // Update pagination
    updateProductPagination();
}

// Product sorting
function initProductSorting() {
    const sortSelect = document.getElementById('sortSelect');
    
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            sortProducts(this.value);
        });
    }
}

function sortProducts(sortBy) {
    const productsGrid = document.getElementById('productsGrid');
    const productCards = Array.from(productsGrid.querySelectorAll('.product-card:not(.hidden)'));
    
    productCards.sort((a, b) => {
        switch (sortBy) {
            case 'price-low':
                return parseFloat(a.getAttribute('data-price')) - parseFloat(b.getAttribute('data-price'));
            case 'price-high':
                return parseFloat(b.getAttribute('data-price')) - parseFloat(a.getAttribute('data-price'));
            case 'rating':
                return parseFloat(b.getAttribute('data-rating')) - parseFloat(a.getAttribute('data-rating'));
            case 'newest':
                // Simulate newest by reversing order
                return 1;
            default: // featured
                return 0;
        }
    });
    
    // Remove all cards and re-append in sorted order
    productCards.forEach(card => {
        productsGrid.removeChild(card);
    });
    
    productCards.forEach((card, index) => {
        productsGrid.appendChild(card);
        // Add staggered animation
        setTimeout(() => {
            card.classList.add('fade-in');
        }, index * 50);
    });
    
    // Update pagination
    updateProductPagination();
}

// Product pagination
function initProductPagination() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageNumbers = document.querySelectorAll('.page-number');
    
    let currentPage = 1;
    const productsPerPage = 9;
    
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                updateProductPage(currentPage, productsPerPage);
                updateProductPaginationButtons(currentPage, getProductTotalPages());
            }
        });

        nextBtn.addEventListener('click', function() {
            const totalPages = getProductTotalPages();
            if (currentPage < totalPages) {
                currentPage++;
                updateProductPage(currentPage, productsPerPage);
                updateProductPaginationButtons(currentPage, totalPages);
            }
        });
    }

    // Page number clicks
    pageNumbers.forEach(pageNumber => {
        pageNumber.addEventListener('click', function() {
            const page = parseInt(this.textContent);
            if (!isNaN(page)) {
                currentPage = page;
                updateProductPage(currentPage, productsPerPage);
                updateProductPaginationButtons(currentPage, getProductTotalPages());
            }
        });
    });

    // Initialize first page
    updateProductPage(1, productsPerPage);
    updateProductPaginationButtons(1, getProductTotalPages());
}

function updateProductPage(page, productsPerPage) {
    const productCards = document.querySelectorAll('.product-card:not(.hidden)');
    const startIndex = (page - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    
    productCards.forEach((card, index) => {
        if (index >= startIndex && index < endIndex) {
            card.style.display = '';
            // Add staggered animation
            setTimeout(() => {
                card.classList.add('fade-in');
            }, (index - startIndex) * 100);
        } else {
            card.style.display = 'none';
            card.classList.remove('fade-in');
        }
    });

    // Scroll to top of products section
    const productsGrid = document.getElementById('productsGrid');
    if (productsGrid && page > 1) {
        productsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function updateProductPaginationButtons(currentPage, totalPages) {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageNumbers = document.querySelectorAll('.page-number');
    
    // Update button states
    if (prevBtn) {
        prevBtn.disabled = currentPage === 1;
    }
    
    if (nextBtn) {
        nextBtn.disabled = currentPage === totalPages;
    }
    
    // Update page number active state
    pageNumbers.forEach(pageNumber => {
        const page = parseInt(pageNumber.textContent);
        if (page === currentPage) {
            pageNumber.classList.add('active');
        } else {
            pageNumber.classList.remove('active');
        }
    });
}

function getProductTotalPages() {
    const visibleCards = document.querySelectorAll('.product-card:not(.hidden)');
    const productsPerPage = 9;
    return Math.ceil(visibleCards.length / productsPerPage);
}

function updateProductPagination() {
    const totalPages = getProductTotalPages();
    const currentPage = 1; // Reset to first page when filtering
    updateProductPage(currentPage, 9);
    updateProductPaginationButtons(currentPage, totalPages);
}

// Product actions (favorite, compare, etc.)
function initProductActions() {
    // Favorite buttons
    const favoriteButtons = document.querySelectorAll('.action-btn.favorite');
    favoriteButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const icon = this.querySelector('i');
            const isFavorited = icon.classList.contains('fas');
            
            if (isFavorited) {
                icon.classList.remove('fas');
                icon.classList.add('far');
                showToast('Removed from favorites', 'info');
            } else {
                icon.classList.remove('far');
                icon.classList.add('fas');
                showToast('Added to favorites', 'success');
            }
            
            // Add animation
            this.style.transform = 'scale(1.2)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
        });
    });
    
    // Compare buttons
    const compareButtons = document.querySelectorAll('.action-btn.compare');
    let compareList = [];
    
    compareButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const productCard = this.closest('.product-card');
            const productName = productCard.querySelector('h3 a').textContent;
            const isInCompare = compareList.includes(productName);
            
            if (isInCompare) {
                compareList = compareList.filter(name => name !== productName);
                this.classList.remove('active');
                showToast('Removed from comparison', 'info');
            } else {
                if (compareList.length >= 4) {
                    showToast('You can compare up to 4 products', 'error');
                    return;
                }
                compareList.push(productName);
                this.classList.add('active');
                showToast('Added to comparison', 'success');
            }
            
            // Update compare counter if exists
            updateCompareCounter(compareList.length);
            
            // Add animation
            this.style.transform = 'scale(1.2)';
            setTimeout(() => {
                this.style.transform = '';
            }, 200);
        });
    });
    
    // Product card clicks
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach(card => {
        card.addEventListener('click', function(e) {
            // Don't navigate if clicking on action buttons
            if (e.target.closest('.action-btn') || e.target.closest('.btn')) {
                return;
            }
            
            const productLink = this.querySelector('h3 a');
            if (productLink) {
                window.location.href = productLink.href;
            }
        });
    });
}

function updateCompareCounter(count) {
    let counter = document.querySelector('.compare-counter');
    
    if (count > 0) {
        if (!counter) {
            counter = document.createElement('div');
            counter.className = 'compare-counter';
            counter.innerHTML = `
                <span>Compare (${count})</span>
                <button onclick="showCompareDialog()">View</button>
                <button onclick="clearComparison()">Clear</button>
            `;
            document.body.appendChild(counter);
        } else {
            counter.querySelector('span').textContent = `Compare (${count})`;
        }
    } else if (counter) {
        counter.remove();
    }
}

function showCompareDialog() {
    showToast('Comparison feature coming soon!', 'info');
}

function clearComparison() {
    const compareButtons = document.querySelectorAll('.action-btn.compare.active');
    compareButtons.forEach(btn => btn.classList.remove('active'));
    updateCompareCounter(0);
    showToast('Comparison cleared', 'info');
}

// Toggle no products message
function toggleNoProducts(show) {
    let noProducts = document.querySelector('.no-products');
    
    if (show && !noProducts) {
        noProducts = document.createElement('div');
        noProducts.className = 'no-products';
        noProducts.innerHTML = `
            <i class="fas fa-search"></i>
            <h3>No products found</h3>
            <p>Try adjusting your search terms or filters.</p>
        `;
        
        const productsGrid = document.getElementById('productsGrid');
        productsGrid.appendChild(noProducts);
    } else if (!show && noProducts) {
        noProducts.remove();
    }
}

// Quick view functionality
function initQuickView() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        // Add quick view button
        const quickViewBtn = document.createElement('button');
        quickViewBtn.className = 'quick-view-btn';
        quickViewBtn.innerHTML = '<i class="fas fa-eye"></i> Quick View';
        quickViewBtn.style.cssText = `
            position: absolute;
            bottom: 1rem;
            left: 50%;
            transform: translateX(-50%) translateY(100%);
            background: var(--primary-color);
            color: white;
            border: none;
            padding: 0.5rem 1rem;
            border-radius: 6px;
            opacity: 0;
            transition: all 0.3s ease;
            pointer-events: none;
        `;
        
        const productInfo = card.querySelector('.product-info');
        productInfo.style.position = 'relative';
        productInfo.appendChild(quickViewBtn);
        
        card.addEventListener('mouseenter', function() {
            quickViewBtn.style.transform = 'translateX(-50%) translateY(0)';
            quickViewBtn.style.opacity = '1';
            quickViewBtn.style.pointerEvents = 'auto';
        });
        
        card.addEventListener('mouseleave', function() {
            quickViewBtn.style.transform = 'translateX(-50%) translateY(100%)';
            quickViewBtn.style.opacity = '0';
            quickViewBtn.style.pointerEvents = 'none';
        });
        
        quickViewBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            showQuickView(card);
        });
    });
}

function showQuickView(productCard) {
    const productName = productCard.querySelector('h3 a').textContent;
    const productImage = productCard.querySelector('img').src;
    const productPrice = productCard.querySelector('.current-price').textContent;
    const productDescription = productCard.querySelector('.product-description').textContent;
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'quick-view-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeQuickView()"></div>
        <div class="modal-content">
            <button class="modal-close" onclick="closeQuickView()">
                <i class="fas fa-times"></i>
            </button>
            <div class="quick-view-content">
                <div class="quick-view-image">
                    <img src="${productImage}" alt="${productName}">
                </div>
                <div class="quick-view-info">
                    <h2>${productName}</h2>
                    <div class="price">${productPrice}</div>
                    <p>${productDescription}</p>
                    <div class="quick-view-actions">
                        <button class="btn btn-primary">View Details</button>
                        <button class="btn btn-secondary">Add to Cart</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 100);
}

function closeQuickView() {
    const modal = document.querySelector('.quick-view-modal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}

// Initialize additional features
document.addEventListener('DOMContentLoaded', function() {
    initQuickView();
});