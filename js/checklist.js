// Checklist : aucune donnée enregistrée (les cases se remettent à zéro au rechargement)
(() => {
    const items = [...document.querySelectorAll('.cl-item')];
    const choix = [...document.querySelectorAll('.cl-choice input[type="radio"]')];
    const compteur = document.getElementById('cl-progress');
    const barre = document.getElementById('cl-bar');
    const jauge = barre.querySelector('i');

    // Valeur choisie pour un groupe de boutons (patient, sejour), ou '' si rien
    const valeur = nom => (choix.find(r => r.name === nom && r.checked) || {}).value || '';

    function visible(item) {
        for (const nom of ['patient', 'sejour']) {
            const requis = item.dataset[nom];
            if (requis && requis !== valeur(nom)) return false;
        }
        return true;
    }

    function maj() {
        let total = 0;
        let faits = 0;
        items.forEach(item => {
            const ok = visible(item);
            item.hidden = !ok;
            if (ok) {
                total++;
                if (item.querySelector('input').checked) faits++;
            }
        });
        document.querySelectorAll('.cl-group').forEach(g => {
            g.hidden = !g.querySelector('.cl-item:not([hidden])');
        });
        const hint = document.querySelector('.cl-hint');
        const noms = [...new Set(choix.map(r => r.name))];
        hint.hidden = noms.every(n => valeur(n));
        const fini = total > 0 && faits === total;
        compteur.textContent = fini ? 'Tout est fait ✓' : faits + ' / ' + total;
        compteur.classList.toggle('is-done', fini);
        barre.classList.toggle('is-done', fini);
        jauge.style.width = total ? (100 * faits / total) + '%' : '0';
    }

    document.addEventListener('change', maj);

    document.getElementById('cl-reset').addEventListener('click', () => {
        items.forEach(item => { item.querySelector('input').checked = false; });
        choix.forEach(r => { r.checked = false; });
        maj();
        window.scrollTo(0, 0);
    });

    maj();
})();
