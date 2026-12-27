import { load, model } from './ui/model.mjs';
import { mount, notice } from './ui/core.mjs';
import { home, statistics, goals } from './ui/stats.mjs';
import { course, review, labs, library, settings } from './ui/study.mjs';
import { practice, resume } from './ui/practice.mjs';

mount({
  Today: home,
  Course: course,
  Practice: practice,
  Review: review,
  Labs: labs,
  Statistics: statistics,
  Goals: goals,
  Library: library,
  Settings: settings,
});

try {
  await load();
  if (model.state.session?.type === 'exam') await resume();
  else home();
} catch (error) {
  notice(error);
  document.querySelector('main').textContent =
    'Unable to start Summit. Check your local storage and reopen the launcher. Keep the original progress folder.';
}
