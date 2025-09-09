# Guide de Migration vers le Thème Sombre Universel

## ✅ Pages Déjà Corrigées

- ✅ **Dashboard.tsx** - Support complet du thème sombre ajouté
- ✅ **Arena.tsx** - Support complet du thème sombre ajouté  
- ✅ **GameSelection.tsx** - Support complet du thème sombre ajouté
- ✅ **Tournaments.tsx** - Avait déjà le support (vérifié)
- ✅ **Profile.tsx** - Avait déjà le support (vérifié)
- ✅ **Wallet.tsx** - Avait déjà le support (vérifié)
- ✅ **ValidatorDashboard.tsx** - Avait déjà le support (vérifié)

## 🔄 Pages à Vérifier/Corriger

Pour chaque page qui n'a pas encore le support du thème sombre, suivez ce pattern :

### 1. Background de la page
```tsx
// AVANT
<div className="min-h-screen bg-gray-50">

// APRÈS  
<div className="min-h-screen bg-gray-50 dark:bg-gray-900">
```

### 2. Texte principal
```tsx
// AVANT
<h1 className="text-gray-900">Titre</h1>
<p className="text-gray-600">Description</p>

// APRÈS
<h1 className="text-gray-900 dark:text-gray-100">Titre</h1>
<p className="text-gray-600 dark:text-gray-300">Description</p>
```

### 3. Cards et containers
```tsx
// AVANT
<Card className="bg-white border-gray-200">

// APRÈS
<Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
```

### 4. Hover states
```tsx
// AVANT
<div className="hover:bg-gray-100">

// APRÈS
<div className="hover:bg-gray-100 dark:hover:bg-gray-700">
```

## 📚 Utilisation des Utilitaires de Thème

Importez et utilisez les classes standardisées :

```tsx
import { themeClasses, commonThemeClasses } from '@/utils/themeUtils';

// Utilisation directe
<div className={commonThemeClasses.page}>
  <div className={themeClasses.card.default}>
    <h1 className={themeClasses.text.primary}>Titre</h1>
    <p className={themeClasses.text.secondary}>Description</p>
  </div>
</div>
```

## 🎯 Pages Prioritaires à Corriger

1. **CategorySelection.tsx**
2. **GameRegistration.tsx** 
3. **Modes.tsx**
4. **Statistics.tsx**
5. **Disputes.tsx**
6. **Rewards.tsx**
7. **MatchDetails.tsx**
8. **Sponsorship.tsx**
9. **Notifications.tsx**

## 🔧 Fonctionnalités Ajoutées

- ✅ **ThemeContext amélioré** avec persistance et détection système
- ✅ **Hook useThemeSync** pour forcer la synchronisation
- ✅ **ThemeAwareToastContainer** qui suit automatiquement le thème
- ✅ **Toggle de thème dans l'AuthenticatedSidebar**
- ✅ **Utilitaires de thème standardisés** pour la cohérence
- ✅ **ThemeDebugger** pour diagnostiquer les problèmes

## 🚀 Test de Validation

Pour tester qu'une page supporte correctement le thème sombre :

1. Naviguez vers la page en thème clair
2. Basculez vers le thème sombre avec le bouton dans la sidebar
3. Vérifiez que TOUS les éléments changent de couleur :
   - Background de la page
   - Cards et containers
   - Textes (titres, descriptions, liens)
   - Bordures
   - Hover states
   - Icons et boutons

## 🎨 Palette de Couleurs Approuvée

### Thème Clair
- Background: `bg-gray-50`, `bg-white`, `bg-gray-100`
- Texte: `text-gray-900`, `text-gray-700`, `text-gray-500`
- Bordures: `border-gray-200`, `border-gray-300`

### Thème Sombre  
- Background: `dark:bg-gray-900`, `dark:bg-gray-800`, `dark:bg-gray-700`
- Texte: `dark:text-gray-100`, `dark:text-gray-300`, `dark:text-gray-400`
- Bordures: `dark:border-gray-700`, `dark:border-gray-600`

### Couleurs d'Accent (identiques dans les deux thèmes)
- Primary: `text-arena-blue`, `bg-arena-blue`
- Secondary: `text-arena-orange`, `bg-arena-orange`
