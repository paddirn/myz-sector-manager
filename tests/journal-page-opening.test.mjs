import test from 'node:test';
import assert from 'node:assert/strict';
import {openDocument,requireDocument} from '../scripts/ui/documents.mjs';

function fixture(){
 const calls=[],parent={documentName:'JournalEntry',testUserPermission:()=>true,sheet:{render:(...args)=>calls.push(args)}};
 const page={uuid:'JournalEntry.one.JournalEntryPage.page',id:'page',documentName:'JournalEntryPage',parent,testUserPermission:()=>true,_onClickDocumentLink:()=>assert.fail('Native event handler must not be used for pages')};
 const env={game:{user:{isGM:true}},fromUuid:async()=>page};
 return {calls,parent,page,env};
}
test('resolved page opens parent at exact page using legacy sheet signature',async()=>{
 const {calls,page,env}=fixture();
 await openDocument(await requireDocument(page.uuid,'Actor|JournalEntry|JournalEntryPage',env),{},env);
 assert.deepEqual(calls,[[true,{pageId:'page'}]]);
});
test('ApplicationV2 parent receives options object',async()=>{
 const {calls,parent,page,env}=fixture();
 class Sheet {render(...args){calls.push(args);}}
 parent.sheet=new Sheet();env.foundry={applications:{api:{ApplicationV2:Sheet}}};
 await openDocument(page,{},env);
 assert.deepEqual(calls,[[{force:true,pageId:'page'}]]);
});
test('inaccessible parent is not opened',async()=>{
 const {calls,parent,page,env}=fixture();parent.testUserPermission=()=>false;
 await assert.rejects(openDocument(page,{},env),{state:'inaccessible'});
 assert.equal(calls.length,0);
});
test('rejected page rendering is reported as unavailable',async()=>{
 const {parent,page,env}=fixture();parent.sheet.render=()=>false;
 await assert.rejects(openDocument(page,{},env),{state:'unavailable'});
});
