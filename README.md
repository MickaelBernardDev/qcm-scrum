# QCM Scrum

Application de QCM en français pour préparer les certifications Scrum.org PSPO I, PSM I, PSM II, PSK I, PSF Skills, PSM-AI Essentials et PSPO-AI Essentials : mode apprentissage avec explications, y compris pour chaque mauvaise option, examen blanc chronométré et traduction française facultative des questions.

Elle fonctionne dans le navigateur, sans compte ni serveur. La progression est enregistrée dans le navigateur ; l'export et l'import permettent de la sauvegarder ou de la transférer.

## Contenu et sources

- Les questions sont originales. Elles ne viennent pas des examens de Scrum.org.
- Pour le PSPO I, le PSM I, le PSM II, une partie du PSF Skills et quelques questions des banques IA, les citations viennent du Scrum Guide 2020, de Ken Schwaber et Jeff Sutherland, sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Le texte complet est sur [scrumguides.org](https://scrumguides.org/).
- Pour le PSK I, les citations viennent du [Kanban Guide for Scrum Teams](https://www.scrum.org/resources/kanban-guide-scrum-teams), © 2021 Scrum.org, Daniel Vacanti et Yuval Yeret, sous licence [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Les autres questions du PSF Skills s'appuient sur les ressources de Scrum.org, dont la série [Facilitation](https://www.scrum.org/learning-series/facilitation). Elles sont reformulées, sans citation.
- Les autres questions du PSM-AI et du PSPO-AI s'appuient sur les ressources publiques de Scrum.org, dont la série [Scrum and Artificial Intelligence](https://www.scrum.org/learning-series/scrum-and-artificial-intelligence), sur les documents que Scrum.org recommande pour la préparation et, pour une partie, sur des notions générales d'IA. Elles sont écrites sans citation et sans accès au support de cours officiel.
- L'explication de chaque mauvaise option, affichée d'un clic une fois la question corrigée, est écrite pour cette application. Elle s'appuie sur les mêmes sources, sans les citer.
- Ce projet n'est pas affilié à Scrum.org.

## Mettre à jour le site

Remplacer les fichiers modifiés (`index.html`, `app.js` ou le dossier `data/`), puis les envoyer sur la branche `main` :

```
git add -A
git commit -m "Mise à jour du QCM"
git push
```

GitHub Pages republie le site en quelques minutes.
