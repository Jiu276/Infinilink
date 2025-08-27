// Blog page specific JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initBlogFiltering();
    initBlogSearch();
    initBlogPagination();
    initCategoryFilter();
});

// Blog filtering and search
function initBlogFiltering() {
    const categoryFilter = document.getElementById('categoryFilter');
    const blogCards = document.querySelectorAll('.blog-card');
    
    if (categoryFilter && blogCards.length > 0) {
        categoryFilter.addEventListener('change', function() {
            const selectedCategory = this.value;
            filterBlogPosts(selectedCategory, blogCards);
        });

        // Check URL parameters for category filter
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        if (categoryParam) {
            categoryFilter.value = categoryParam;
            filterBlogPosts(categoryParam, blogCards);
        }
    }

    // Sidebar category links
    const categoryLinks = document.querySelectorAll('.category-list a[data-category]');
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('data-category');
            if (categoryFilter) {
                categoryFilter.value = category;
                filterBlogPosts(category, blogCards);
            }
        });
    });
}

function filterBlogPosts(category, blogCards) {
    let visibleCount = 0;
    
    blogCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        
        if (category === 'all' || cardCategory === category) {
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

    // Show no results message if no posts are visible
    toggleNoResults(visibleCount === 0);
    
    // Update pagination
    updatePagination();
}

function initBlogSearch() {
    const searchInput = document.getElementById('searchInput');
    const blogCards = document.querySelectorAll('.blog-card');
    
    if (searchInput && blogCards.length > 0) {
        const debouncedSearch = debounce(function(query) {
            performBlogSearch(query, blogCards);
        }, 300);

        searchInput.addEventListener('input', function() {
            debouncedSearch(this.value.toLowerCase().trim());
        });
    }
}

function performBlogSearch(query, blogCards) {
    let visibleCount = 0;
    
    blogCards.forEach(card => {
        if (!query) {
            // Show all cards if query is empty
            card.style.display = '';
            card.classList.remove('hidden');
            visibleCount++;
        } else {
            // Search in title and description
            const title = card.querySelector('h3 a').textContent.toLowerCase();
            const description = card.querySelector('p').textContent.toLowerCase();
            const author = card.querySelector('.author').textContent.toLowerCase();
            const category = card.querySelector('.card-category').textContent.toLowerCase();
            
            if (title.includes(query) || description.includes(query) || author.includes(query) || category.includes(query)) {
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

    // Show no results message if no posts are visible
    toggleNoResults(visibleCount === 0);
    
    // Update pagination
    updatePagination();
}

function toggleNoResults(show) {
    let noResults = document.querySelector('.no-results');
    
    if (show && !noResults) {
        noResults = document.createElement('div');
        noResults.className = 'no-results';
        noResults.innerHTML = `
            <i class="fas fa-search"></i>
            <h3>No articles found</h3>
            <p>Try adjusting your search terms or browse our categories.</p>
        `;
        
        const blogGrid = document.querySelector('.blog-grid');
        blogGrid.appendChild(noResults);
    } else if (!show && noResults) {
        noResults.remove();
    }
}

// Blog pagination
function initBlogPagination() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageNumbers = document.querySelectorAll('.page-number');
    
    let currentPage = 1;
    const postsPerPage = 6;
    
    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                currentPage--;
                updateBlogPage(currentPage, postsPerPage);
                updatePaginationButtons(currentPage, getTotalPages());
            }
        });

        nextBtn.addEventListener('click', function() {
            const totalPages = getTotalPages();
            if (currentPage < totalPages) {
                currentPage++;
                updateBlogPage(currentPage, postsPerPage);
                updatePaginationButtons(currentPage, totalPages);
            }
        });
    }

    // Page number clicks
    pageNumbers.forEach(pageNumber => {
        pageNumber.addEventListener('click', function() {
            const page = parseInt(this.textContent);
            if (!isNaN(page)) {
                currentPage = page;
                updateBlogPage(currentPage, postsPerPage);
                updatePaginationButtons(currentPage, getTotalPages());
            }
        });
    });

    // Initialize first page
    updateBlogPage(1, postsPerPage);
    updatePaginationButtons(1, getTotalPages());
}

function updateBlogPage(page, postsPerPage) {
    const blogCards = document.querySelectorAll('.blog-card:not(.hidden)');
    const startIndex = (page - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;
    
    blogCards.forEach((card, index) => {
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

    // Scroll to top of blog section
    const blogGrid = document.querySelector('.blog-grid');
    if (blogGrid && page > 1) {
        blogGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function updatePaginationButtons(currentPage, totalPages) {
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

function getTotalPages() {
    const visibleCards = document.querySelectorAll('.blog-card:not(.hidden)');
    const postsPerPage = 6;
    return Math.ceil(visibleCards.length / postsPerPage);
}

function updatePagination() {
    const totalPages = getTotalPages();
    const currentPage = 1; // Reset to first page when filtering
    updateBlogPage(currentPage, 6);
    updatePaginationButtons(currentPage, totalPages);
}

// Category filter from sidebar
function initCategoryFilter() {
    const categoryLinks = document.querySelectorAll('.sidebar-widget .category-list a');
    
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const category = this.getAttribute('data-category');
            const categoryFilter = document.getElementById('categoryFilter');
            
            if (categoryFilter && category) {
                categoryFilter.value = category;
                const blogCards = document.querySelectorAll('.blog-card');
                filterBlogPosts(category, blogCards);
                
                // Update URL
                const url = new URL(window.location);
                url.searchParams.set('category', category);
                window.history.pushState({}, '', url);
            }
        });
    });
}

// Newsletter subscription
function initNewsletterForm() {
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    
    newsletterForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = this.querySelector('input[type="email"]');
            const submitBtn = this.querySelector('button[type="submit"]');
            
            if (emailInput.value && validateEmail(emailInput.value)) {
                setLoadingState(submitBtn, true);
                
                // Simulate API call
                setTimeout(() => {
                    setLoadingState(submitBtn, false);
                    showToast('Successfully subscribed to newsletter!');
                    emailInput.value = '';
                }, 2000);
            } else {
                showToast('Please enter a valid email address', 'error');
            }
        });
    });
}

function validateEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
}

// Social sharing
function initSocialSharing() {
    const shareLinks = document.querySelectorAll('.post-share a');
    
    shareLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const platform = this.classList.contains('twitter') ? 'twitter' :
                           this.classList.contains('facebook') ? 'facebook' :
                           this.classList.contains('linkedin') ? 'linkedin' : 'reddit';
            
            const url = encodeURIComponent(window.location.href);
            const title = encodeURIComponent(document.title);
            
            let shareUrl = '';
            
            switch (platform) {
                case 'twitter':
                    shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
                    break;
                case 'facebook':
                    shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
                    break;
                case 'linkedin':
                    shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
                    break;
                case 'reddit':
                    shareUrl = `https://reddit.com/submit?url=${url}&title=${title}`;
                    break;
            }
            
            if (shareUrl) {
                window.open(shareUrl, 'share-dialog', 'width=600,height=400');
            }
        });
    });
}

// Initialize additional features
document.addEventListener('DOMContentLoaded', function() {
    initNewsletterForm();
    initSocialSharing();
});