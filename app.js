const express  = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
//Passage à ignorer dans l'atelier 5
const cors = require('cors');
app.use(cors()); // Autoriser toutes les origines 
//Passage à ignorer dans l'atelier 5

// ── Connexion à MongoDB Atlas ─────────────────────────────
//const MONGODB_URI = 'mongodb+srv://omarnainia2:m1n3S2EpDfDBMKCp@cluster0.2gnkw.mongodb.net/atelier4';

//mongoose.connect(MONGODB_URI)
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connecté à MongoDB Atlas !'))
    .catch(err => console.error('Erreur connexion :', err));

// ── Schéma et Modèle ──────────────────────────────────────
const produitSchema = new mongoose.Schema({
    nom:  { type: String, required: true },
    prix: { type: Number, required: true }
});

const Produit = mongoose.model('Produit', produitSchema);

// ── Démarrage du serveur ──────────────────────────────────
app.listen(3000, () => {
    console.log('Serveur démarré sur http://localhost:3000');
});

////////
// ROUTE 1 : Lire tous les produits
// async = cette fonction contient des opérations qui prennent du temps (réseau)
app.get('/api/produits', async (req, res) => {
    // await = on ATTEND la réponse de MongoDB avant de continuer
    const produits = await Produit.find();
    res.json(produits);
});

// ROUTE 2 : Lire un seul produit
app.get('/api/produits/:id', async (req, res) => {
    // await = on attend que MongoDB cherche le produit par son _id
    const produit = await Produit.findById(req.params.id);
    if (!produit) {
        return res.status(404).json({ message: 'Produit non trouvé' });
    }
    res.json(produit);
});

// ROUTE 3 : Créer un produit
app.post('/api/produits', async (req, res) => {
    const produit = new Produit({
        nom:  req.body.nom,
        prix: req.body.prix
    });
    // await = on attend que MongoDB confirme l'enregistrement
    await produit.save();
    res.status(201).json(produit);
});

// ROUTE 4 : Modifier un produit
app.put('/api/produits/:id', async (req, res) => {
    // await = on attend que MongoDB cherche ET modifie le produit
    const produit = await Produit.findByIdAndUpdate(
        req.params.id,
        { nom: req.body.nom, prix: req.body.prix },
        { new: true } // retourne le document APRÈS modification
    );
    if (!produit) {
        return res.status(404).json({ message: 'Produit non trouvé' });
    }
    res.json(produit);
});

// ROUTE 5 : Supprimer un produit
app.delete('/api/produits/:id', async (req, res) => {
    // await = on attend que MongoDB cherche ET supprime le produit
    const produit = await Produit.findByIdAndDelete(req.params.id);
    if (!produit) {
        return res.status(404).json({ message: 'Produit non trouvé' });
    }
    res.json({ message: 'Produit supprimé avec succès' });
});