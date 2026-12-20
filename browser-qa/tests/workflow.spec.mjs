import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('필수값 검증 뒤 새 문의 접수', async ({ page }) => {
  await page.getByRole('button', { name: '문의 등록' }).click();
  await expect(page.getByRole('alert')).toHaveText('문의 제목을 입력해 주세요.');
  await expect(page.locator('#total-count')).toHaveText('3');
  await page.getByLabel('문의 제목').fill('신규 자료 확인 요청');
  await page.getByLabel('문의 유형').selectOption('기술 지원');
  await page.getByRole('button', { name: '문의 등록' }).click();
  const ticket = page.getByRole('article', { name: '신규 자료 확인 요청' });
  await expect(ticket).toBeVisible();
  await expect(ticket).toContainText('기술 지원');
  await expect(page.locator('#total-count')).toHaveText('4');
  await expect(page.getByRole('alert')).toHaveText('');
});

test('완료 처리 및 상태 필터 반영', async ({ page }) => {
  const ticket = page.getByRole('article', { name: '주문 목록 확인 요청' });
  await page.getByLabel('처리 상태').selectOption('open');
  await expect(ticket).toBeVisible();
  await ticket.getByRole('button', { name: '완료 처리' }).click();
  await expect(ticket).toHaveCount(0);
  await expect(page.locator('#open-count')).toHaveText('1');
  await expect(page.locator('#done-count')).toHaveText('2');
  await page.getByLabel('처리 상태').selectOption('done');
  await expect(ticket).toBeVisible();
  await expect(ticket.getByRole('button', { name: '다시 열기' })).toBeVisible();
});

test('재접속 후 저장 상태 유지 및 삭제 반영', async ({ page }) => {
  await page.getByLabel('문의 제목').fill('재접속 확인');
  await page.getByRole('button', { name: '문의 등록' }).click();
  const ticket = page.getByRole('article', { name: '재접속 확인' });
  await ticket.getByRole('button', { name: '완료 처리' }).click();
  await page.reload();
  await expect(ticket.getByRole('button', { name: '다시 열기' })).toBeVisible();
  await ticket.getByRole('button', { name: '삭제' }).click();
  await page.reload();
  await expect(ticket).toHaveCount(0);
  await expect(page.locator('#total-count')).toHaveText('3');
});
