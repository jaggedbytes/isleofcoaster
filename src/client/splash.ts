import { requestExpandedMode } from '@devvit/web/client';

const launchButton = document.querySelector<HTMLButtonElement>('#open-game');
launchButton?.addEventListener('click', (event) => {
  requestExpandedMode(event, 'game', { title: 'Tiny Tracks' });
});
