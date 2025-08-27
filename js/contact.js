// Contact page specific JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initContactForm();
    initFAQ();
    initChatButton();
});

// Contact form functionality
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateContactForm(this)) {
                submitContactForm(this);
            }
        });

        // Real-time validation
        const formInputs = contactForm.querySelectorAll('input, select, textarea');
        formInputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
    }
}

function validateContactForm(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });

    // Validate privacy checkbox
    const privacyCheckbox = form.querySelector('#privacy');
    if (!privacyCheckbox.checked) {
        showFieldError(privacyCheckbox, 'You must agree to the Privacy Policy and Terms of Service');
        isValid = false;
    }

    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';

    // Check if required field is empty
    if (field.hasAttribute('required') && !value) {
        errorMessage = 'This field is required';
        isValid = false;
    }
    // Validate email
    else if (field.type === 'email' && value) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
            errorMessage = 'Please enter a valid email address';
            isValid = false;
        }
    }
    // Validate phone
    else if (field.type === 'tel' && value) {
        const phonePattern = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phonePattern.test(value.replace(/[\s\-\(\)]/g, ''))) {
            errorMessage = 'Please enter a valid phone number';
            isValid = false;
        }
    }
    // Validate name fields
    else if ((field.name === 'firstName' || field.name === 'lastName') && value && value.length < 2) {
        errorMessage = 'Name must be at least 2 characters long';
        isValid = false;
    }
    // Validate message length
    else if (field.name === 'message' && value && value.length < 10) {
        errorMessage = 'Message must be at least 10 characters long';
        isValid = false;
    }

    if (isValid) {
        clearFieldError(field);
    } else {
        showFieldError(field, errorMessage);
    }

    return isValid;
}

function submitContactForm(form) {
    const submitBtn = form.querySelector('.submit-btn');
    const formData = new FormData(form);
    
    // Convert FormData to object for logging
    const data = {};
    formData.forEach((value, key) => {
        data[key] = value;
    });
    
    setLoadingState(submitBtn, true);
    
    // Simulate API call
    setTimeout(() => {
        setLoadingState(submitBtn, false);
        
        // Show success message
        showToast('Thank you for your message! We\'ll get back to you within 24 hours.', 'success');
        
        // Reset form
        form.reset();
        
        // Clear any remaining errors
        const errorElements = form.querySelectorAll('.field-error');
        errorElements.forEach(error => error.remove());
        
        const errorFields = form.querySelectorAll('.error');
        errorFields.forEach(field => field.classList.remove('error'));
        
        console.log('Contact form submitted:', data);
    }, 2000);
}

// FAQ functionality
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', function() {
            const isActive = item.classList.contains('active');
            
            // Close all other FAQ items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current item
            if (isActive) {
                item.classList.remove('active');
            } else {
                item.classList.add('active');
            }
        });
    });
}

// Chat button functionality
function initChatButton() {
    const chatButton = document.querySelector('.chat-button');
    
    if (chatButton) {
        chatButton.addEventListener('click', function() {
            openChat();
        });
    }
}

function openChat() {
    // Simulate opening a chat widget
    showToast('Chat feature coming soon! Please use the contact form or email us directly.', 'info');
    
    // In a real implementation, this would open a chat widget
    // For example: window.Intercom && window.Intercom('show');
}

// Enhanced form validation with better UX
function showFieldError(field, message) {
    // Remove existing error
    clearFieldError(field);
    
    // Create error element
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    
    // Add error class to field
    field.classList.add('error');
    
    // Insert error message
    if (field.type === 'checkbox') {
        // For checkboxes, insert after the label
        const label = field.closest('.checkbox-label');
        if (label && label.parentNode) {
            label.parentNode.appendChild(errorElement);
        }
    } else {
        // For other fields, insert after the field
        if (field.parentNode) {
            field.parentNode.appendChild(errorElement);
        }
    }
    
    // Add shake animation
    field.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        field.style.animation = '';
    }, 500);
}

function clearFieldError(field) {
    const errorElement = field.parentNode?.querySelector('.field-error') || 
                        field.closest('.checkbox-group')?.querySelector('.field-error');
    
    if (errorElement) {
        errorElement.remove();
    }
    
    field.classList.remove('error');
}

// Character counter for textarea
function initCharacterCounter() {
    const messageField = document.querySelector('#message');
    
    if (messageField) {
        const maxLength = 1000;
        
        // Create counter element
        const counter = document.createElement('div');
        counter.className = 'character-counter';
        counter.style.cssText = `
            text-align: right;
            font-size: 0.8rem;
            color: var(--text-light);
            margin-top: 0.3rem;
        `;
        
        messageField.parentNode.appendChild(counter);
        
        function updateCounter() {
            const currentLength = messageField.value.length;
            counter.textContent = `${currentLength}/${maxLength}`;
            
            if (currentLength > maxLength * 0.9) {
                counter.style.color = '#dc2626';
            } else if (currentLength > maxLength * 0.8) {
                counter.style.color = '#f59e0b';
            } else {
                counter.style.color = 'var(--text-light)';
            }
        }
        
        messageField.addEventListener('input', updateCounter);
        updateCounter(); // Initial call
    }
}

// Auto-resize textarea
function initAutoResizeTextarea() {
    const textareas = document.querySelectorAll('textarea');
    
    textareas.forEach(textarea => {
        textarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 200) + 'px';
        });
    });
}

// Form progress indicator
function initFormProgress() {
    const form = document.getElementById('contactForm');
    const requiredFields = form?.querySelectorAll('[required]') || [];
    
    if (requiredFields.length === 0) return;
    
    // Create progress bar
    const progressContainer = document.createElement('div');
    progressContainer.className = 'form-progress';
    progressContainer.style.cssText = `
        width: 100%;
        height: 4px;
        background: var(--border-color);
        border-radius: 2px;
        margin-bottom: 2rem;
        overflow: hidden;
    `;
    
    const progressBar = document.createElement('div');
    progressBar.className = 'form-progress-bar';
    progressBar.style.cssText = `
        height: 100%;
        background: var(--gradient-primary);
        width: 0%;
        transition: width 0.3s ease;
        border-radius: 2px;
    `;
    
    progressContainer.appendChild(progressBar);
    form.insertBefore(progressContainer, form.firstChild);
    
    function updateProgress() {
        let filledFields = 0;
        
        requiredFields.forEach(field => {
            if (field.type === 'checkbox') {
                if (field.checked) filledFields++;
            } else {
                if (field.value.trim()) filledFields++;
            }
        });
        
        const progress = (filledFields / requiredFields.length) * 100;
        progressBar.style.width = progress + '%';
    }
    
    requiredFields.forEach(field => {
        field.addEventListener('input', updateProgress);
        field.addEventListener('change', updateProgress);
    });
    
    updateProgress(); // Initial call
}

// Initialize additional features
document.addEventListener('DOMContentLoaded', function() {
    initCharacterCounter();
    initAutoResizeTextarea();
    initFormProgress();
});

// Add shake animation to CSS
const shakeCSS = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
    20%, 40%, 60%, 80% { transform: translateX(2px); }
}
`;

// Inject shake animation styles
const style = document.createElement('style');
style.textContent = shakeCSS;
document.head.appendChild(style);