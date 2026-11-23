import {test} from 'node:test';
import {strict as assert} from 'node:assert';
const expect = value => ({toBe: expected => assert.equal(value,expected)});
import {canTransition,leadTab} from './provider-workflow';
test('new leads can only advance to contacted',()=>{expect(canTransition('nouveau','contacte')).toBe(true);expect(canTransition('nouveau','qualifie')).toBe(false);});
test('contacted leads can be qualified',()=>{expect(canTransition('contacte','qualifie')).toBe(true);});
test('unsuccessful closing requires a reason',()=>{expect(canTransition('contacte','non_abouti')).toBe(false);expect(canTransition('contacte','non_abouti','declined')).toBe(true);});
test('closed leads cannot be reopened',()=>{expect(canTransition('qualifie','contacte')).toBe(false);expect(canTransition('non_abouti','contacte')).toBe(false);});
test('tabs place both terminal states under closed',()=>{expect(leadTab('nouveau')).toBe('new');expect(leadTab('contacte')).toBe('contact');expect(leadTab('qualifie')).toBe('closed');expect(leadTab('non_abouti')).toBe('closed');});
