class CartService {
    constructor() {
        this.baseUrl = 'http://localhost:3000/cart'; // Add full URL
        this.sessionId = this.getOrCreateSessionId();
    }

    // Static method to add notification styles
    static addNotificationStyles() {
        if (!document.querySelector('#cart-notification-styles')) {
            const style = document.createElement('style');
            style.id = 'cart-notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @keyframes fadeOut {
                    from {
                        opacity: 1;
                    }
                    to {
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Static method to make cart icon clickable
    static makeCartIconClickable() {
        const cartIcon = document.querySelector('.fa-shopping-cart');
        if (cartIcon) {
            const cartButton = cartIcon.closest('button');
            if (cartButton) {
                cartButton.addEventListener('click', function(e) {
                    e.preventDefault();
                    window.location.href = 'cart.html';
                });
                cartButton.style.cursor = 'pointer';
            }
        }
    }

    getOrCreateSessionId() {
        let sessionId = localStorage.getItem('sessionId'); // Fixed: changed "sessinId" to "sessionId"
        if (!sessionId) {
            sessionId = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
            localStorage.setItem('sessionId', sessionId);
        }
        return sessionId;
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };

        // Authenticated Users
        const token = localStorage.getItem('token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        } else {
            headers['X-Session-Id'] = this.sessionId;
        }

        return headers;
    }

    async addToCart(productId, variantId = null, quantity = 1) {
        try {
            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify({
                    productId,
                    variantId,
                    quantity,
                })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to add to cart');
            }

            const data = await response.json();
            await this.updateCartCount();
            this.showNotification('Product added to cart!', 'success');
            return data;

        } catch (error) {
            console.error('Error adding to cart:', error);
            this.showNotification(error.message || 'Failed to add to cart', 'error');
            throw error;
        }
    }

    async getCart() {
        try {
            const response = await fetch(this.baseUrl, {
                method: 'GET',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to fetch cart');
            }

            return await response.json();

        } catch (error) {
            console.error('Error fetching cart:', error);
            return { items: [], subtotal: 0, itemCount: 0 };
        }
    }

    async updateCartCount() {
        try {
            const cart = await this.getCart();
            this.updateCartUI(cart.itemCount || 0);
        } catch (error) {
            console.error('Error updating cart count:', error);
            this.updateCartUI(0);
        }
    }

    updateCartUI(itemCount) {
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(el => {
            el.textContent = itemCount;
            el.style.display = itemCount > 0 ? 'inline' : 'none';
        });
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        document.querySelectorAll('.cart-notification').forEach(el => el.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `cart-notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#10b981' : '#ef4444'};
            color: white;
            border-radius: 8px;
            z-index: 9999;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s;
            max-width: 300px;
            font-size: 14px;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }

    // Helper method for cart.html to update item quantity
    async updateCartItemQuantity(itemId, quantity) {
        try {
            const response = await fetch(`${this.baseUrl}/items/${itemId}`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify({ quantity })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to update quantity');
            }

            const data = await response.json();
            await this.updateCartCount();
            this.showNotification(quantity === 0 ? 'Item removed' : 'Quantity updated', 'success');
            return data;

        } catch (error) {
            console.error('Error updating cart item:', error);
            this.showNotification(error.message || 'Failed to update quantity', 'error');
            throw error;
        }
    }

    // Helper method for cart.html to remove item
    async removeCartItem(itemId) {
        try {
            const response = await fetch(`${this.baseUrl}/items/${itemId}`, {
                method: 'DELETE',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to remove item');
            }

            await this.updateCartCount();
            this.showNotification('Item removed from cart', 'success');

        } catch (error) {
            console.error('Error removing cart item:', error);
            this.showNotification(error.message || 'Failed to remove item', 'error');
            throw error;
        }
    }

    // Helper method for cart.html to clear cart
    async clearCart() {
        try {
            const response = await fetch(this.baseUrl, {
                method: 'DELETE',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to clear cart');
            }

            await this.updateCartCount();
            this.showNotification('Cart cleared', 'success');

        } catch (error) {
            console.error('Error clearing cart:', error);
            this.showNotification(error.message || 'Failed to clear cart', 'error');
            throw error;
        }
    }
}

// Add CSS animations for notifications
if (!document.querySelector('#cart-notification-styles')) {
    const style = document.createElement('style');
    style.id = 'cart-notification-styles';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes fadeOut {
            from {
                opacity: 1;
            }
            to {
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Make cart icon clickable
document.addEventListener('DOMContentLoaded', function() {
    const cartIcon = document.querySelector('.fa-shopping-cart');
    if (cartIcon) {
        const cartButton = cartIcon.closest('button');
        if (cartButton) {
            cartButton.addEventListener('click', function(e) {
                e.preventDefault();
                window.location.href = 'cart.html';
            });
            cartButton.style.cursor = 'pointer';
        }
    }
});