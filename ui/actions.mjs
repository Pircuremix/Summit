import { model as m, nextLesson, due } from './model.mjs';
import { begin, openTutor, resume, beginExam, workshop } from './practice.mjs';
import { lesson, incidents, review } from './study.mjs';
import { knowledgePage } from './knowledge.mjs';
import { finalTest } from './academy.mjs';
import { leadership } from '../packages/learning-engine/engine.mjs';
// Action callbacks read current state only at invocation, including after a restore.
export const actions = {
    'Adaptive tutor · one question at a time': openTutor,
    'Resume active session or open next lesson': () => m.state.session ? resume() : lesson(nextLesson()),
    'Study next lesson': () => lesson(nextLesson()),
    'Due review · ten questions': () => {
        const ids = due().slice(0, 10);
        return ids.length ? begin(ids) : review();
    },
    'Decision workshop · five actions': workshop,
    'Leadership practice · eight cases': () => begin(leadership(m)),
    'Knowledge library · concepts and definitions': () => knowledgePage(lesson),
    'Browse real incidents': incidents,
    'Fixed timed exam rehearsal': () => confirm('Start a timed scenario set now?') && beginExam(),
    'Adaptive timed exam rehearsal': () => confirm('Start a timed unseen scenario set now?') && beginExam(true),
    'Reserved cases · final assessment': () => m.days[0]?.final ? finalTest() : review(),
};
