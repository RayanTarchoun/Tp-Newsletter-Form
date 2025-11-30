const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

// Base de données simulée
let subscribers = [
    { email: 'test@example.com', prenom: 'Jean', nom: 'Dupont' }
];

app.use(express.json());
app.use(cors());

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function emailExists(email) {
    return subscribers.some(sub => sub.email.toLowerCase() === email.toLowerCase());
}

// Route principale
app.get('/', (req, res) => {
    res.json({ 
        message: 'Serveur de newsletter en cours d\'exécution',
        endpoints: {
            subscribe: 'POST /subscribe',
            subscribers: 'GET /subscribers'
        }
    });
});

// Route d'inscription
app.post('/subscribe', (req, res) => {
    console.log('📨 Nouvelle demande d\'inscription reçue');
    console.log('Données reçues:', req.body);
    
    const { email, prenom, nom } = req.body;
    let errors = [];
    let isEmailInDb = false;
    
    // Validation du prénom
    if (!prenom || prenom.trim() === '') {
        errors.push({
            field: 'prenom',
            message: 'Le prénom est obligatoire.'
        });
    } else if (prenom.trim().length < 2) {
        errors.push({
            field: 'prenom',
            message: 'Le prénom doit contenir au moins 2 caractères.'
        });
    }
    
    // Validation du nom
    if (!nom || nom.trim() === '') {
        errors.push({
            field: 'nom',
            message: 'Le nom est obligatoire.'
        });
    } else if (nom.trim().length < 2) {
        errors.push({
            field: 'nom',
            message: 'Le nom doit contenir au moins 2 caractères.'
        });
    }
    
    // Validation de l'email
    if (!email || email.trim() === '') {
        errors.push({
            field: 'email',
            message: 'L\'adresse email est obligatoire.'
        });
    } else if (!isValidEmail(email)) {
        errors.push({
            field: 'email',
            message: 'Le format de l\'email n\'est pas valide.'
        });
    } else if (emailExists(email)) {
        isEmailInDb = true;
        errors.push({
            field: 'email',
            message: 'Cette adresse email est déjà inscrite.'
        });
    }
    
    if (errors.length > 0) {
        console.log('❌ Validation échouée:', errors);
        return res.status(400).json({
            success: false,
            errors: errors,
            isEmailInDb: isEmailInDb
        });
    }
    
    // Ajouter l'abonné
    const newSubscriber = {
        email: email.trim(),
        prenom: prenom.trim(),
        nom: nom.trim(),
        dateInscription: new Date().toISOString()
    };
    
    subscribers.push(newSubscriber);
    
    console.log('✅ Nouvel abonné ajouté:', newSubscriber);
    console.log('📊 Total d\'abonnés:', subscribers.length);
    
    res.status(200).json({
        success: true,
        message: 'Inscription réussie',
        data: {
            prenom: newSubscriber.prenom,
            nom: newSubscriber.nom
        }
    });
});

// Liste des abonnés
app.get('/subscribers', (req, res) => {
    res.json({
        success: true,
        count: subscribers.length,
        subscribers: subscribers
    });
});

// Réinitialiser la base
app.delete('/subscribers/reset', (req, res) => {
    subscribers = [
        { email: 'test@example.com', prenom: 'Jean', nom: 'Dupont' }
    ];
    console.log('🔄 Base de données réinitialisée');
    res.json({
        success: true,
        message: 'Base de données réinitialisée',
        count: subscribers.length
    });
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route non trouvée'
    });
});

app.use((err, req, res, next) => {
    console.error('❌ Erreur serveur:', err);
    res.status(500).json({
        success: false,
        message: 'Erreur interne du serveur',
        errors: [{
            field: 'server',
            message: 'Une erreur inattendue s\'est produite.'
        }]
    });
});

app.listen(PORT, () => {
    console.log('╔═══════════════════════════════════════════════╗');
    console.log('║     🚀 SERVEUR NEWSLETTER DÉMARRÉ            ║');
    console.log('╚═══════════════════════════════════════════════╝');
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`📊 Abonnés initiaux: ${subscribers.length}`);
    console.log('');
    console.log('📝 Routes disponibles:');
    console.log('   - GET  /              → Informations serveur');
    console.log('   - POST /subscribe     → Inscription newsletter');
    console.log('   - GET  /subscribers   → Liste des abonnés');
    console.log('   - DELETE /subscribers/reset → Réinitialiser');
    console.log('');
    console.log('✨ Le serveur est prêt à recevoir des requêtes!');
    console.log('═══════════════════════════════════════════════');
});
