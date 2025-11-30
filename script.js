document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('newsletterForm');
    const prenomInput = document.getElementById('prenom');
    const nomInput = document.getElementById('nom');
    const emailInput = document.getElementById('email');
    const messageDiv = document.getElementById('message');
    const btnText = document.getElementById('btnText');
    const btnLoader = document.getElementById('btnLoader');

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function clearFieldError(input) {
        input.classList.remove('is-invalid');
        input.classList.remove('is-valid');
        const errorDiv = document.getElementById(input.id + 'Error');
        if (errorDiv) {
            errorDiv.textContent = '';
        }
    }

    function showFieldError(input, message) {
        input.classList.add('is-invalid');
        input.classList.remove('is-valid');
        const errorDiv = document.getElementById(input.id + 'Error');
        if (errorDiv) {
            errorDiv.textContent = message;
        }
    }

    function showFieldValid(input) {
        input.classList.remove('is-invalid');
        input.classList.add('is-valid');
        const errorDiv = document.getElementById(input.id + 'Error');
        if (errorDiv) {
            errorDiv.textContent = '';
        }
    }

    function clearAllErrors() {
        clearFieldError(prenomInput);
        clearFieldError(nomInput);
        clearFieldError(emailInput);
    }

    function validateForm() {
        let isValid = true;
        clearAllErrors();

        // Validation du prénom
        const prenom = prenomInput.value.trim();
        if (prenom === '') {
            showFieldError(prenomInput, 'Le prénom est obligatoire.');
            isValid = false;
        } else if (prenom.length < 2) {
            showFieldError(prenomInput, 'Le prénom doit contenir au moins 2 caractères.');
            isValid = false;
        } else {
            showFieldValid(prenomInput);
        }

        // Validation du nom
        const nom = nomInput.value.trim();
        if (nom === '') {
            showFieldError(nomInput, 'Le nom est obligatoire.');
            isValid = false;
        } else if (nom.length < 2) {
            showFieldError(nomInput, 'Le nom doit contenir au moins 2 caractères.');
            isValid = false;
        } else {
            showFieldValid(nomInput);
        }

        // Validation de l'email
        const email = emailInput.value.trim();
        if (email === '') {
            showFieldError(emailInput, 'L\'adresse email est obligatoire.');
            isValid = false;
        } else if (!isValidEmail(email)) {
            showFieldError(emailInput, 'Le format de l\'email n\'est pas valide.');
            isValid = false;
        } else {
            showFieldValid(emailInput);
        }

        return isValid;
    }

    function showMessage(type, text) {
        messageDiv.className = 'd-block alert alert-' + type;
        messageDiv.innerHTML = text;
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function hideMessage() {
        messageDiv.className = 'd-none';
        messageDiv.innerHTML = '';
    }

    function showLoader() {
        btnText.classList.add('d-none');
        btnLoader.classList.remove('d-none');
        form.querySelector('button[type="submit"]').disabled = true;
    }

    function hideLoader() {
        btnText.classList.remove('d-none');
        btnLoader.classList.add('d-none');
        form.querySelector('button[type="submit"]').disabled = false;
    }

    // Validation en temps réel
    prenomInput.addEventListener('blur', function() {
        const prenom = this.value.trim();
        if (prenom !== '') {
            if (prenom.length < 2) {
                showFieldError(this, 'Le prénom doit contenir au moins 2 caractères.');
            } else {
                showFieldValid(this);
            }
        }
    });

    nomInput.addEventListener('blur', function() {
        const nom = this.value.trim();
        if (nom !== '') {
            if (nom.length < 2) {
                showFieldError(this, 'Le nom doit contenir au moins 2 caractères.');
            } else {
                showFieldValid(this);
            }
        }
    });

    emailInput.addEventListener('blur', function() {
        const email = this.value.trim();
        if (email !== '') {
            if (!isValidEmail(email)) {
                showFieldError(this, 'Le format de l\'email n\'est pas valide.');
            } else {
                showFieldValid(this);
            }
        }
    });

    prenomInput.addEventListener('input', function() {
        if (this.classList.contains('is-invalid')) {
            clearFieldError(this);
        }
    });

    nomInput.addEventListener('input', function() {
        if (this.classList.contains('is-invalid')) {
            clearFieldError(this);
        }
    });

    emailInput.addEventListener('input', function() {
        if (this.classList.contains('is-invalid')) {
            clearFieldError(this);
        }
    });

    // Soumission du formulaire
    form.addEventListener('submit', function(event) {
        event.preventDefault();
        hideMessage();
        
        // Valider le formulaire
        if (!validateForm()) {
            showMessage('danger', '⚠️ Veuillez corriger les erreurs avant de soumettre le formulaire.');
            return;
        }
        
        showLoader();
        
        const formData = {
            prenom: prenomInput.value.trim(),
            nom: nomInput.value.trim(),
            email: emailInput.value.trim()
        };
        
        // Envoi AJAX
        fetch('http://localhost:3000/subscribe', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Erreur réseau: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            hideLoader();
            
            // Traiter la réponse
            if (data.success) {
                showMessage('success', '✅ Merci, votre email a bien été ajouté.');
                form.reset();
                clearAllErrors();
                
            } else {
                if (data.errors && data.errors.length > 0) {
                    let hasEmailError = false;
                    
                    data.errors.forEach(error => {
                        switch(error.field) {
                            case 'prenom':
                                showFieldError(prenomInput, error.message);
                                break;
                            case 'nom':
                                showFieldError(nomInput, error.message);
                                break;
                            case 'email':
                                showFieldError(emailInput, error.message);
                                hasEmailError = true;
                                break;
                        }
                    });
                    
                    if (data.isEmailInDb) {
                        showMessage('warning', '⚠️ Cette adresse email est déjà inscrite à notre newsletter.');
                    } else {
                        showMessage('danger', '❌ Attention, nous n\'avons pas été en mesure de traiter votre demande.');
                    }
                } else {
                    showMessage('danger', '❌ Attention, nous n\'avons pas été en mesure de traiter votre demande.');
                }
            }
        })
        .catch(error => {
            hideLoader();
            console.error('Erreur:', error);
            showMessage('danger', '❌ Une erreur s\'est produite lors de la connexion au serveur. Veuillez réessayer plus tard.');
        });
    });
});
