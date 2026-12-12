import { expect, openTool, test, watchPage } from '@e2e/support';

test('edits one JSON node without rounding an unrelated ID and undoes it', async ({ page }) => {
  const watch = watchPage(page);
  await openTool(page, 'data/json-studio');
  await page
    .getByRole('textbox', { name: 'JSON source' })
    .fill('{"id":12345678901234567890,"paid":false}');
  await page.getByRole('button', { name: 'Build tree' }).click();
  await page.getByRole('button', { name: '"paid" false', exact: true }).click();
  await page.getByRole('textbox', { name: 'Replacement JSON value' }).fill('true');
  await page.getByRole('button', { name: 'Replace selected value' }).click();
  await expect(page.getByRole('textbox', { name: 'JSON source' })).toHaveValue(
    '{"id":12345678901234567890,"paid":true}',
  );
  await page.getByRole('button', { name: 'Undo replacement' }).click();
  await expect(page.getByRole('textbox', { name: 'JSON source' })).toHaveValue(
    '{"id":12345678901234567890,"paid":false}',
  );
  watch.assertClean();
});
