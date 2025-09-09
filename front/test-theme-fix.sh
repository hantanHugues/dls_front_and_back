#!/bin/bash

# Script de test pour vérifier que les corrections de thème fonctionnent

echo "🔧 Démarrage du test de l'application..."

# Nettoyer et installer les dépendances si nécessaire
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm install
fi

# Construire l'application pour vérifier qu'il n'y a pas d'erreurs
echo "🏗️  Construction de l'application..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Construction réussie!"
    echo "🚀 Démarrage du serveur de développement..."
    npm run dev
else
    echo "❌ Erreur lors de la construction"
    exit 1
fi
