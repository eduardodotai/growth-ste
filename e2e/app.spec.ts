import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';

/* Fluxo completo no modo sem nuvem, com o dia simulado em 16/12/2026 (3º dia do plano). */
const Q = '?semnuvem&semsw&hoje=2026-12-16';

async function onboard(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/' + Q);
  await page.getByLabel('Seu nome').fill('Stefanny');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText('176 peças em 183 dias de estudo')).toBeVisible();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Começar do zero' }).click();
  await expect(page.getByRole('heading', { name: /Quarta, 16 de dezembro/ })).toBeVisible();
  return errors;
}

test('primeiro acesso, marcar aula, desfazer e remarcar', async ({ page }) => {
  const errors = await onboard(page);
  await expect(page.getByText('2 peças remarcadas')).toBeVisible();

  // marcar a aula de hoje: a Bíblia sobe para o palco
  await page.getByRole('button', { name: /Concluir:/ }).click();
  await expect(page.getByRole('button', { name: /Marcar como lido: Bíblia/ })).toBeVisible();
  await expect(page.getByText('1 peça remarcada')).toBeVisible();
  // desfazer pela ordem do dia
  await page.getByRole('button', { name: /^Aula, feito/ }).click();
  await page.getByRole('button', { name: /Desmarcar:/ }).click();
  await expect(page.getByRole('button', { name: /Concluir:/ })).toBeVisible();

  // hoje não vai dar → porção dobrada no sábado
  await page.getByRole('button', { name: /Hoje não vai dar\?/ }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('radio')).toHaveCount(2);
  await dialog.getByRole('radio', { name: /Porção dobrada no sáb, 19 dez/ }).click();
  await dialog.getByRole('button', { name: 'Remarcar a aula' }).click();
  await expect(page.getByText('Aula remarcada')).toBeVisible();
  await expect(page.getByRole('button', { name: /sábado, 19 de dezembro, 2 aulas/ })).toBeVisible();

  // ler mais do livro: a meta dos próximos dias cai
  await page.getByRole('button', { name: 'Li mais de livro' }).click();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('spinbutton', { name: 'página' }).fill('40');
  await expect(sheet.getByText(/registradas hoje/)).toBeVisible();
  await sheet.getByRole('button', { name: 'Salvar leitura' }).click();
  await expect(page.getByRole('button', { name: /^Livro, feito/ })).toBeVisible();
  // a Bíblia fecha o dia
  await page.getByRole('button', { name: /Marcar como lido: Bíblia/ }).click();
  await expect(page.getByRole('heading', { name: 'Feito por hoje.' })).toBeVisible();

  // telas
  for (const [label, heading] of [['Plano', 'Plano'], ['Leituras', 'Leituras'], ['Progresso', 'Progresso']] as const) {
    await page.goto('/' + label.toLowerCase() + Q);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  }
  await page.goto('/progresso' + Q);
  await expect(page.getByText('40', { exact: true })).toBeVisible();
  await page.goto('/ajustes' + Q);
  await expect(page.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeVisible();
  await page.goto('/nao-existe' + Q);
  await expect(page.getByText('Essa página não existe no Maná.')).toBeVisible();

  expect(errors.filter((e) => !/favicon|icons\//.test(e))).toEqual([]);
});

test('capturas para revisão', async ({ page }, info) => {
  await onboard(page);
  await page.getByRole('button', { name: /Concluir:/ }).click();
  await page.waitForTimeout(900);
  const dir = '.impeccable/review';
  fs.mkdirSync(dir, { recursive: true });
  const tag = info.project.name === 'celular' ? 'mobile' : 'desktop';
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${dir}/${tag}.png`, fullPage: false });
  for (const r of ['plano', 'leituras', 'progresso', 'ajustes']) {
    await page.goto('/' + r + Q);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${dir}/${tag}-${r}.png`, fullPage: true });
  }
  await page.goto('/' + Q);
  await page.waitForTimeout(600);
  await page.getByRole('button', { name: /Hoje não vai dar\?/ }).click().catch(() => {});
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/${tag}-folha.png` });
});
