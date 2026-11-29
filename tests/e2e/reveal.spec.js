/**
 * Tests E2E de la révélation progressive au défilement (js/reveal.js)
 * et du mode « révélation » du comparateur avant/après (data-ba-reveal).
 */

import { test, expect } from '@playwright/test';

const SERVICE_PAGE = '/installation-tableau.html';
const CASE_PAGE = '/realisations/renovation-tableau-electrique-coutras.html';

const position = (slider) =>
    slider.evaluate(el => parseFloat(el.style.getPropertyValue('--ba-pos')));

test.describe('Révélation au défilement', () => {
    test.describe.configure({ mode: 'parallel' });

    test('les blocs hors écran sont masqués puis révélés au défilement', async ({ page }) => {
        await page.goto(SERVICE_PAGE);
        await expect(page.locator('html.js-reveal')).toHaveCount(1);

        const cards = page.locator('.component-card.rdc-reveal');
        await expect(cards).toHaveCount(6);
        const first = cards.first();
        // Hors écran au chargement : encore masqué
        expect(await first.evaluate(el => el.classList.contains('is-revealed'))).toBe(false);
        expect(await first.evaluate(el => getComputedStyle(el).opacity)).toBe('0');

        await first.scrollIntoViewIfNeeded();
        await expect(first).toHaveClass(/is-revealed/);
        await expect(first).toHaveCSS('opacity', '1');

        // Les cartes voisines s'enchaînent avec un décalage croissant
        const delays = await cards.evaluateAll(els => els.map(el => el.style.getPropertyValue('--reveal-delay')));
        expect(delays[0]).toBe('');
        expect(delays[1]).toBe('90ms');
        expect(delays[2]).toBe('180ms');
    });

    test('les blocs déjà visibles au chargement sont affichés immédiatement', async ({ page }) => {
        await page.goto(SERVICE_PAGE);
        const title = page.locator('section > h2.rdc-reveal').first();
        await expect(title).toHaveClass(/is-revealed/);
    });

    test('rien n\'est masqué quand le visiteur réduit les animations', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(SERVICE_PAGE);
        await expect(page.locator('html.js-reveal')).toHaveCount(0);
        await expect(page.locator('.rdc-reveal')).toHaveCount(0);
        await expect(page.locator('.component-card').first()).toHaveCSS('opacity', '1');
    });

    test('l\'en-tête, le hero et le pied de page ne sont jamais animés', async ({ page }) => {
        await page.goto(SERVICE_PAGE);
        await expect(page.locator('header .rdc-reveal, .hero-service .rdc-reveal, footer .rdc-reveal')).toHaveCount(0);
    });
});

test.describe('Comparateur avant/après — mode révélation', () => {
    test.describe.configure({ mode: 'parallel' });

    for (const url of [SERVICE_PAGE, CASE_PAGE]) {
        test(`${url} : part de la photo « avant » puis découvre « après » jusqu'au milieu`, async ({ page }) => {
            await page.goto(url);
            const slider = page.locator('.ba-slider[data-ba-reveal]');
            await expect(slider).toHaveAttribute('data-ba-ready', 'true');
            // Avant d'être à l'écran : photo « avant » entière
            expect(await position(slider)).toBe(100);

            await slider.scrollIntoViewIfNeeded();
            await page.waitForTimeout(1700);
            expect(await position(slider)).toBe(50);
            await expect(slider.locator('.ba-label-before')).toHaveText('Avant');
        });
    }

    test('avec « réduire les animations », le comparateur s\'ouvre directement au milieu', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(CASE_PAGE);
        const slider = page.locator('.ba-slider[data-ba-reveal]');
        await expect(slider).toHaveAttribute('data-ba-ready', 'true');
        expect(await position(slider)).toBe(50);
    });

    test('le visiteur qui saisit la poignée interrompt l\'animation', async ({ page }) => {
        await page.goto(CASE_PAGE);
        const slider = page.locator('.ba-slider[data-ba-reveal]');
        await slider.scrollIntoViewIfNeeded();
        const box = await slider.boundingBox();
        const y = box.y + box.height / 2;
        await page.mouse.click(box.x + box.width * 0.2, y);
        expect(await position(slider)).toBeCloseTo(20, 0);
        await page.waitForTimeout(1600);
        expect(await position(slider)).toBeCloseTo(20, 0);
    });
});
