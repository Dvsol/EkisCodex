// Scene library — the reusable units the breakdown stage selects from.
// Facts (duration/env/shots/character) are read from the REAL scene modules,
// so the plan can never drift from what the engine can actually render.
import { SCENE as SCENE_A } from '../js/storyboard/sceneJump.js';
import { SCENE as SCENE_B } from '../js/storyboard/sceneDoor.js';
import { SCENE as SCENE_C } from '../js/storyboard/sceneLift.js';
import { SCENE as SCENE_E } from '../js/storyboard/sceneBow.js';
import { SCENE as SCENE_R1 } from '../js/storyboard/sceneA.js';
import { SCENE as SCENE_R2 } from '../js/storyboard/sceneB.js';
import { SCENE as SCENE_R3 } from '../js/storyboard/sceneC.js';
import { SHOTS as MORNING_SHOTS, DURATION as MORNING_DUR } from '../js/storyboard/scene15.js';

const entry = (module, { strengths = [], tags = [], status = 'reference' }) => ({
  id: module.id,
  label: module.label,
  duration: module.duration,
  env: module.env,
  character: module.character || 'mira',
  shots: module.SHOTS.length,
  fx: (module.fx || []).length,
  poseKeys: (module.poseKeys || []).length,
  status, // 'story' = approved narrative sequence, 'reference' = reusable choreography test
  strengths,
  tags,
});

export const SCENE_LIBRARY = [
  entry(SCENE_E, {
    status: 'story',
    strengths: ['complete 45s arc', 'prop physics (gift box)', 'door burst', 'two-character interaction'],
    tags: ['move', 'object', 'door', 'react', 'interact', 'emotion', 'gift', 'bolt', 'bedroom'],
  }),
  entry(SCENE_A, { strengths: ['run/land/recover', 'apex camera'], tags: ['move', 'react', 'rooftop'] }),
  entry(SCENE_B, { strengths: ['hand-object coupling', 'lunge catch', 'scold beat'], tags: ['door', 'interact', 'react', 'object', 'bedroom', 'bolt'] }),
  entry(SCENE_C, { strengths: ['weight/strain', 'drop physics'], tags: ['object', 'react', 'rooftop'] }),
  entry(SCENE_R1, { strengths: ['topple reaction'], tags: ['object', 'react'] }),
  entry(SCENE_R2, { strengths: ['closet surprise'], tags: ['door', 'react', 'bedroom'] }),
  entry(SCENE_R3, { strengths: ['leap commitment'], tags: ['move', 'react'] }),
  {
    id: 'morning', label: 'Morning Greeting', duration: MORNING_DUR, env: 'bedroom',
    character: 'mira', shots: MORNING_SHOTS.length, fx: 0, poseKeys: 0, status: 'reference',
    strengths: ['greeting/acting beat'], tags: ['interact', 'emotion', 'bedroom'],
  },
];

export function findScene(id) {
  return SCENE_LIBRARY.find((s) => s.id === id);
}
