import { initAuth } from './services/auth.js';
import { UIController } from './ui/ui.js';

document.addEventListener('DOMContentLoaded', () => {

    // Initialize Auth first
    const authService = initAuth((state) => {
        // Update Plan UI based on state
        const proBtn = document.getElementById('proPlanBtn');
        const pricingGrid = document.querySelector('.pricing-grid');

        if (state.isPro) {
            if (proBtn) {
                proBtn.innerText = "Pro Member ✨";
                proBtn.disabled = true;
                proBtn.classList.add('pro-active');
            }
            if (pricingGrid) pricingGrid.style.opacity = "0.7";
        } else {
            if (proBtn) {
                proBtn.innerText = "Pro coming soon";
                proBtn.disabled = true;
                proBtn.classList.remove('pro-active');
            }
            if (pricingGrid) pricingGrid.style.opacity = "1";
        }

        // Update user stats in settings if open
        const usedCount = document.getElementById('analysisUsedCount');
        if (usedCount) usedCount.innerText = state.analysisCount;
    });

    // Initialize Interactions
    new UIController(authService);

    // Initialize Gradients
    const svg = document.querySelector('.score-ring');
    if (svg) {
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.innerHTML = `
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style="stop-color:#667eea"/>
                <stop offset="100%" style="stop-color:#f093fb"/>
            </linearGradient>
        `;
        svg.insertBefore(defs, svg.firstChild);
    }

    // Razorpay Integration (Keep minimal here or move to services/payment.js if needed)
    window.initPayments(authService);
});

// Pro purchases are paused: payments were not verified on a server, so the
// upgrade could be granted without a real payment. Turn this back on once
// the server-side verification in the security pull request is live.
window.initPayments = function () {
    const proBtn = document.getElementById('proPlanBtn');
    if (proBtn && !proBtn.classList.contains('pro-active')) {
        proBtn.innerText = "Pro coming soon";
        proBtn.disabled = true;
    }
};
