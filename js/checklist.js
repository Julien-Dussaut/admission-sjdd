// Checklist : aucune donnée enregistrée (les cases se remettent à zéro au rechargement)
(() => {
    const items = [...document.querySelectorAll('.cl-item')];
    const choix = [...document.querySelectorAll('.cl-choice input[type="radio"]')];
    const compteur = document.getElementById('cl-progress');
    const barre = document.getElementById('cl-bar');
    const jauge = barre.querySelector('i');

    // Valeur choisie pour un groupe de boutons (patient, sejour), ou '' si rien
    const radios = [...document.querySelectorAll('input[type="radio"]')];
    const valeur = nom => (radios.find(r => r.name === nom && r.checked) || {}).value || '';

    // Une ligne Oui/Non est faite dès qu'un choix est donné ; une case simple quand elle est cochée
    const fait = item => item.classList.contains('cl-yn')
        ? !!item.querySelector('input:checked')
        : item.querySelector('input').checked;

    function visible(item) {
        for (const nom of ['patient', 'sejour', 'docs']) {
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
                if (fait(item)) faits++;
            }
        });
        document.querySelectorAll('.cl-group').forEach(g => {
            g.hidden = !g.querySelector('.cl-item:not([hidden])');
        });
        const hint = document.querySelector('.cl-hint');
        const noms = [...new Set(choix.map(r => r.name))];
        if (hint) hint.hidden = noms.every(n => valeur(n));
        const fini = total > 0 && faits === total;
        compteur.textContent = fini ? 'Tout est fait ✓' : faits + ' / ' + total;
        compteur.classList.toggle('is-done', fini);
        barre.classList.toggle('is-done', fini);
        jauge.style.width = total ? (100 * faits / total) + '%' : '0';
    }

    document.addEventListener('change', maj);

    document.getElementById('cl-reset').addEventListener('click', () => {
        items.forEach(item => { item.querySelectorAll('input').forEach(i => { i.checked = false; }); });
        choix.forEach(r => { r.checked = r.hasAttribute('checked'); });
        maj();
        window.scrollTo(0, 0);
    });

    maj();
})();
