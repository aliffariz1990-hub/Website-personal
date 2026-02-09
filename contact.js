// Contact page JavaScript

const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form data
        const formData = new FormData(contactForm);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            message: formData.get('message')
        };

        // Validate
        if (!data.name || !data.email || !data.message) {
            showMessage('error', 'Mohon lengkapi semua field yang wajib diisi');
            return;
        }

        try {
            // Disable submit button
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Mengirim...';

            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                showMessage('success', 'Pesan Anda berhasil dikirim! Kami akan segera menghubungi Anda.');
                contactForm.reset();
            } else {
                throw new Error('Failed to send message');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            showMessage('error', 'Gagal mengirim pesan. Silakan coba lagi atau hubungi kami via WhatsApp.');
        } finally {
            // Re-enable submit button
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Kirim Pesan';
        }
    });
}

function showMessage(type, text) {
    formMessage.style.display = 'block';
    formMessage.className = type === 'success' ? 'alert-success' : 'alert-error';
    formMessage.textContent = text;

    // Style the message
    formMessage.style.padding = '1rem';
    formMessage.style.borderRadius = 'var(--radius-md)';
    formMessage.style.marginTop = '1rem';

    if (type === 'success') {
        formMessage.style.background = '#e8f5e9';
        formMessage.style.color = '#2d7a3e';
        formMessage.style.border = '1px solid #2d7a3e';
    } else {
        formMessage.style.background = '#ffebee';
        formMessage.style.color = '#f44336';
        formMessage.style.border = '1px solid #f44336';
    }

    // Auto hide after 5 seconds
    setTimeout(() => {
        formMessage.style.display = 'none';
    }, 5000);
}
