import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { generateStartProfile } from './startQuizProfile';

describe('START quiz profile compatibility', () => {
  test('old quiz answers keep their real urgency and never present idea duration as revenue', () => {
    const profile = generateStartProfile({
      s3: '1–3 ani',
      s16: 'Schimb ideea — informația asta mă scutește de luni pierdute',
      s17: 9,
    });

    assert.equal(profile.urgency, 9);
    assert.equal(profile.mentorBriefing.includes('Venit lunar acum'), false);
    assert.equal(profile.mentorBriefing.includes('1–3 ani'), false);
  });

  test('new quiz answers show actual revenue and have no invented urgency score', () => {
    const profile = generateStartProfile({
      s3: '5.000–20.000 MDL',
      s15: 'Prima vânzare reală',
      s16: '3 clienți plătitori',
      s17: 'Schimb ideea, informația asta mă scutește de luni pierdute',
    });

    assert.equal(profile.urgency, null);
    assert.match(profile.mentorBriefing, /Venit lunar acum: 5\.000–20\.000 MDL\./);
    assert.match(profile.mentorBriefing, /3 clienți plătitori/);
  });
});
