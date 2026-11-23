import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {agencyMetadata} from './agency-seo';
test('FR profile title and description stay under 60 / 155 characters',()=>{const meta=agencyMetadata('Meta Assurances et Conseils','Assurance','Marrakech','fr');assert.ok(meta.title.length<60);assert.ok(meta.description.length<155);assert.ok(meta.title.includes('Meta Assurances et Conseils'));assert.ok(meta.title.includes('Assurance'));assert.ok(meta.title.includes('Marrakech'));});
test('AR profile metadata contains localized name, trade, city within limits',()=>{const meta=agencyMetadata('ميتا للتأمين والاستشارات','التأمين','مراكش','ar');assert.ok(meta.title.length<60);assert.ok(meta.description.length<155);assert.ok(meta.title.includes('ميتا للتأمين والاستشارات'));assert.ok(meta.title.includes('التأمين'));assert.ok(meta.title.includes('مراكش'));});
test('different agencies have distinct metadata',()=>{assert.notEqual(agencyMetadata('Azur Facilities','Nettoyage','Casablanca','fr').title,agencyMetadata('Asomovit Nettoyage','Nettoyage','Marrakech','fr').title);});
