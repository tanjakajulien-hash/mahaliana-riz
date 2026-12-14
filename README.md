# Mahaliana Riz • Vary an-tanety

Version 1.0 pour ordinateur et téléphone. Un compte n’est nécessaire que pour la synchronisation. Aucune publicité. Ne remplacez aucun fichier de Mahaliana Avicole.

## Choisir une seule adresse pour travailler

Le lien privé fourni dans la réponse permet de commencer directement. Si vous préférez utiliser GitHub Pages comme pour les poulets, suivez la procédure ci-dessous. Chaque adresse et chaque navigateur garde une copie locale différente. Avant de changer d’adresse, exportez vos données via ••• puis Exporter ma sauvegarde. Restaurez le fichier JSON dans la nouvelle application ou récupérez votre copie synchronisée.

## Installation sur GitHub Pages, facultative

1. Décompressez le ZIP. Ouvrez https://github.com/new et créez un NOUVEAU dépôt mahaliana-riz. Ne modifiez pas mahaliana-avicole. Si le dépôt est public, chacun peut consulter le code.
2. Utilisez « uploading an existing file » ou « Add file » puis « Upload files ». Déposez le contenu du ZIP à la racine. Le fichier index.html doit apparaître directement dans le dépôt. Validez avec « Commit changes ». Ne publiez jamais de sauvegarde, de configuration privée ou de mot de passe.
3. Sous Settings puis Pages, choisissez Deploy from a branch, main et / (root), puis Save. Une fois la publication réussie, utilisez l’adresse indiquée par GitHub. Avec votre compte et ce nom, l’adresse attendue est https://tanjakajulien-hash.github.io/mahaliana-riz/
4. Sur le téléphone, ouvrez le site en ligne dans Chrome, puis utilisez le menu et « Ajouter à l’écran d’accueil » ou « Installer ». Rouvrez en ligne avant d’essayer hors connexion. Vérifiez l’ouverture en mode avion avant de partir au champ. N’utilisez pas la navigation privée.
5. Pour une mise à jour du code, changez également le nom de version du cache dans sw.js, puis republiez les fichiers et fermez les anciens onglets.

## Démarrer

- Cliquez sur Ma première parcelle. Une fiche représente une terre pendant une campagne. Exemple fictif pour Mahitsy Nord, 5 000 m² soit 0,5 ha. Indiquez la date prévue ou réelle de semis. Pour une nouvelle campagne créez une autre fiche.
- Le cycle est la durée totale du semis à la maturité. Laissez vide si vous ne connaissez pas la durée locale. Vous pourrez la compléter dans Terres, Modifier.
- Dans Agenda, consultez Aujourd’hui, Demain ou la date de votre choix. Cliquez sur Fait et saisissez la vraie date. Le premier sarclage est proposé à J+15. Le second est proposé 23 jours après le premier effectué, ou à J+38 en attendant. Les visites quotidiennes commencent deux semaines avant semis. Saisissez le jour réel de récolte dans Terres pour arrêter les visites.
- Pour un travail récurrent, ouvrez + Rappel puis entrez sa fréquence en jours, par exemple 7 pour chaque semaine. Les rappels personnels ont leur propre date de fin.
- Les rappels sont affichés dans le logiciel. Pour une alerte externe, exportez le calendrier puis importez le fichier ICS dans un agenda dédié. Il couvre les étapes et les rappels des 180 prochains jours à 7 h, hors tours quotidiens. Vérifiez que votre agenda accepte les alarmes. Après un changement de date, remplacez l’ancien agenda importé pour éviter les doublons.
- Dans Dépenses, enregistrez chaque paiement sur la bonne terre. Un clic sur le montant permet de le corriger. Pour un salaire couvrant plusieurs terres, répartissez le total sans double comptage.
- Dans Prix, saisissez les kg secs vendables, le pourcentage de gain et soit les kilos blancs obtenus, soit le rendement du moulin. Enregistrez les quantités. Ajoutez les frais spécifiques avec + Frais de décorticage. Le poids blanc mesuré est prioritaire. Pour utiliser un pourcentage à la place, effacez le poids blanc.

## Vérifier le calcul

Exemple fictif. Les deux options comparent la vente intégrale du même lot sous deux formes.

- Frais de culture de 1 000 000 Ar pour 1 000 kg secs. À 20 % de gain sur les dépenses, le prix du paddy est de 1 000 000 × 1,20 ÷ 1 000 = 1 200 Ar/kg.
- Ajouter 100 000 Ar de frais de moulin. Avec 650 kg blancs vendables, le prix est de 1 100 000 × 1,20 ÷ 650 = 2 030,77 Ar/kg, arrondi à 2 031 Ar/kg.
- Les résultats sont provisoires tant que les dépenses et les kilos sont estimés ou incomplets. Les prix locaux du marché, revenus des sous-produits et ventes partielles ne sont pas pris en compte. Le taux est une majoration du coût, pas une marge sur le chiffre d’affaires.

## Synchronisation facultative avec le projet Firebase de Mahaliana Avicole

1. Sauvegardez chaque application et faites une copie des règles actuelles de Firestore dans un fichier texte privé. Ne les effacez pas.
2. Sur l’ordinateur, ouvrez Mahaliana Avicole, Synchronisé puis Code du deuxième appareil. Copiez ce bloc de configuration Web.
3. Dans Mahaliana Riz, ouvrez Activer la synchronisation, collez ce bloc et enregistrez. Connectez-vous avec le même compte de ferme. L’application Riz utilise un document distinct dans /riz/. Elle ne demande aucun accès au document /fermes/ des poulets.
4. Dans Riz, ouvrez Règles Firestore et copiez le bloc généré pour votre compte. Dans la console Firebase du projet mahaliana-avicole, ouvrez Firestore puis Règles. Insérez le bloc COMPLET avant la ligne « match /fermes/… », à l’intérieur du bloc « match /databases/{database}/documents ». Conservez toutes les lignes existantes et toutes les accolades. Si votre texte ne contient pas ce repère, ne publiez rien sans vérifier. N’autorisez jamais les accès publics.
5. Publiez les règles, revenez dans Riz et cliquez sur Réessayer. Si la base riz est vide, sélectionnez Choisir la première copie puis Envoyer mes terres en ligne depuis l’appareil qui contient vos terres.
6. Après Synchronisé, ouvrez la même adresse sur le téléphone. Dans Riz, utilisez le Code du deuxième appareil et le même compte. Sélectionnez Utiliser la copie en ligne. Vérifiez les noms des parcelles et montants sur les deux appareils.
7. Testez avec une dépense fictive, puis supprimez-la depuis le second appareil. Attendez Synchronisé avant de changer d’appareil. Hors ligne, évitez de modifier les deux appareils en parallèle. En cas de conflit, exportez les deux copies avant de choisir laquelle garder. Il n’y a pas de fusion automatique.

Conservez une sauvegarde JSON régulièrement. La copie locale reste accessible après déconnexion. Utilisez un appareil personnel. Effacer les données du navigateur peut supprimer la copie locale. La synchronisation est limitée à 850 000 octets par copie et partage les quotas du projet. Aucun passage à un forfait payant n’est requis par le code.

## Repères et limites agronomiques

Les rappels concernent uniquement le riz pluvial en semis direct. Hors repères de sarclage, les jours proposés servent à organiser des observations. Aucun diagnostic automatique ni prévision météo. Vérifiez les conditions locales et la fiche de la variété avant intervention.

- FOFIFA, calendrier 2024–2025, conseils de sarclage, p. 4. https://www.fofifa.mg/wp-content/uploads/2025/01/Livre-Riz-2024-2025.pdf#page=4
- Calendriers régionaux 2026–2027 en malgache. https://www.fofifa.mg/wp-content/uploads/2026/10/LIVRE_riz-_2026-2027-VM.pdf
- Fiche FOFIFA 201 Soary. https://www.fofifa.mg/wp/wp-content/uploads/2026/02/FOFIFA-201-Soary.pdf
