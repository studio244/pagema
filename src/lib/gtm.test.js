import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {pushGtmEvent} from './gtm';
test('all required funnel and pro events reach dataLayer without gtag',()=>{
 globalThis.window={dataLayer:[]};
 const events=['pro_visit','pro_cta_click','pro_form_start','pro_form_submit','view_service','start_request','step_complete','submit_request','view_provider','contact_provider','contact_lead','track_lead_status','view_credit_balance'];
 for(const event of events)pushGtmEvent(event,{lang:'ar',category:'Assurance',city:'Marrakech'});
 assert.equal(window.dataLayer.length,13);assert.deepEqual(window.dataLayer.map(e=>e.event),events);assert.equal(window.dataLayer[0].lang,'ar');delete globalThis.window;
});
test('tracking never throws when browser is absent or storage is frozen',()=>{assert.doesNotThrow(()=>pushGtmEvent('view_service',{}));globalThis.window={dataLayer:Object.freeze([])};assert.doesNotThrow(()=>pushGtmEvent('view_service',{}));delete globalThis.window;});
