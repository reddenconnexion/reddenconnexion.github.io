/**
 * Pictogrammes « Le fil » : images en volume animées une fois, dessins au
 * trait pour les petites tailles.
 */
import { test, expect } from '@playwright/test';

test.describe('Pictogrammes', () => {
    test('chaque picto en volume et sa planche d\'animation existent', async ({ page, request }) => {
        await page.goto('/');
        const noms = await page.locator('.picto3d').evaluateAll(els => [...new Set(els.map(e => e.dataset.picto))]);
        expect(noms.length).toBeGreaterThan(8);
        for (const nom of noms) {
            expect((await request.get(`/pictos/${nom}.webp`)).ok()).toBe(true);
            expect((await request.get(`/pictos/anim/${nom}.webp`)).ok()).toBe(true);
        }
    });

    test('chaque dessin au trait renvoie à un symbole présent', async ({ page }) => {
        await page.goto('/');
        const manquants = await page.locator('.trait use').evaluateAll(els =>
            els.map(e => e.getAttribute('href')).filter(h => !document.querySelector(h)));
        expect(manquants).toEqual([]);
    });

    test('le survol joue l\'animation puis rend l\'image fixe', async ({ page }) => {
        await page.goto('/');
        const pastille = page.locator('.hero-service-pill').first();
        const img = pastille.locator('.picto3d');
        await page.waitForTimeout(2500); // laisse finir l'animation d'arrivée
        await pastille.hover();
        await expect(img).toHaveClass(/joue/);
        await expect(img).not.toHaveClass(/joue/, { timeout: 4000 });
        await expect(img).toHaveAttribute('src', /pictos\/maison\.webp$/);
    });

    test('rien ne bouge si le visiteur réduit les animations', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const planches = [];
        page.on('request', r => { if (r.url().includes('/pictos/anim/')) planches.push(r.url()); });
        await page.goto('/');
        await page.locator('.hero-service-pill').first().hover();
        await page.waitForTimeout(800);
        expect(planches).toEqual([]);
    });

    for (const chemin of [
        'tarifs-devis', 'renovation-electrique', 'installation-cameras-securite',
        'installation-climatisation', 'installation-panneaux-photovoltaiques',
        'installation-prise-vehicule-electrique', 'installation-tableau',
        'depannage-urgent', 'depannage-interrupteur-differentiel',
    ]) {
        test(`${chemin} : images présentes, symboles définis, plus d'émoticône`, async ({ page, request }) => {
            await page.goto(`/${chemin}.html`);
            const noms = await page.locator('.picto3d').evaluateAll(els => [...new Set(els.map(e => e.dataset.picto))]);
            expect(noms.length).toBeGreaterThan(3);
            for (const nom of noms) {
                expect((await request.get(`/pictos/${nom}.webp`)).ok()).toBe(true);
                expect((await request.get(`/pictos/anim/${nom}.webp`)).ok()).toBe(true);
            }
            const manquants = await page.locator('.trait use').evaluateAll(els =>
                els.map(e => e.getAttribute('href')).filter(h => !document.querySelector(h)));
            expect(manquants).toEqual([]);
            const texte = await page.locator('main, section, header').allTextContents();
            expect(texte.join(' ')).not.toMatch(/[\u{1F300}-\u{1FAFF}\u26A1\u2744\u2600]/u);
        });
    }
});
