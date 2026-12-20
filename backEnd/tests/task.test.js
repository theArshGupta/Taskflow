import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../index.js';
import User from '../models/user.model.js';
import mongoose from 'mongoose';
const base='/api/v1';
const owner=request.agent(app), member=request.agent(app);
let ownerToken, memberToken, board, task, memberId, destination;
const auth=(token)=>({Authorization:'Bearer '+token});
describe('Day 6 authenticated task and board API',function(){
    it('rejects anonymous requests, registers two users without role escalation',async function(){
        assert.equal((await request(app).get(base+'/tasks')).status,401);
        const a=await owner.post(base+'/auth/register').send({name:'Rahul',email:'rahul@example.com',password:'password123',role:'admin'});
        const b=await member.post(base+'/auth/register').send({name:'Arsh',email:'arsh@example.com',password:'password123'});
        assert.equal(a.status,201);assert.equal(b.status,201);assert.equal(a.body.user.role,'member');
        assert.match(a.headers['set-cookie'][0],/HttpOnly/i);
        assert.equal(a.body.refreshToken,undefined);ownerToken=a.body.accessToken;memberToken=b.body.accessToken;memberId=b.body.user.id;
        const stored=await User.findOne({email:'rahul@example.com'}).select('+passwordHash');
        assert.notEqual(stored.passwordHash,'password123');
    });
    it('creates a board and a task, hides tasks from outsiders, returns array plus count',async function(){
        const b=await owner.post(base+'/boards').set(auth(ownerToken)).send({name:'Engineering'});assert.equal(b.status,201);board=b.body._id;
        const t=await owner.post(base+'/tasks').set(auth(ownerToken)).send({title:'Write API',board,dueDate:'2030-01-01'});assert.equal(t.status,201);task=t.body.id;
        const list=await owner.get(base+'/tasks?page=1&limit=100').set(auth(ownerToken));assert.equal(list.status,200);assert.ok(Array.isArray(list.body));assert.equal(list.headers['x-total-count'],'1');assert.equal(list.body[0].id,task);
        assert.equal((await member.get(base+'/tasks/'+task).set(auth(memberToken))).status,403);
        assert.deepEqual((await member.get(base+'/tasks').set(auth(memberToken))).body,[]);
    });
    it('enforces membership, assignee edit and creator-only deletion',async function(){
        assert.equal((await owner.post(base+'/boards/'+board+'/members').set(auth(ownerToken)).send({userId:memberId})).status,200);
        assert.equal((await member.get(base+'/tasks/'+task).set(auth(memberToken))).status,200);
        assert.equal((await member.patch(base+'/tasks/'+task).set(auth(memberToken)).send({completed:true})).status,403);
        assert.equal((await owner.patch(base+'/tasks/'+task).set(auth(ownerToken)).send({assignee:memberId})).status,200);
        const changed=await member.patch(base+'/tasks/'+task).set(auth(memberToken)).send({completed:true});assert.equal(changed.status,200);assert.equal(changed.body.completed,true);
        assert.equal((await member.delete(base+'/tasks/'+task).set(auth(memberToken))).status,403);
        assert.equal((await member.post(base+'/tasks/'+task+'/comments').set(auth(memberToken)).send({text:'Done'})).status,201);
        const stats=await owner.get(base+'/boards/'+board+'/stats').set(auth(ownerToken));assert.equal(stats.status,200);assert.equal(stats.body.byStatus.done,1);assert.equal(stats.body.byAssignee[0].name,'Arsh');
    });
    it('uploads and downloads without exposing file buffers',async function(){
        const res=await owner.post(base+'/tasks/'+task+'/attachments').set(auth(ownerToken)).attach('file',Buffer.from('hello'),'notes.txt');
        assert.equal(res.status,201);const file=res.body.attachments[0];assert.equal(file.size,5);assert.equal(file.buffer,undefined);
        const download=await owner.get(base+'/tasks/'+task+'/attachments/'+file.id).set(auth(ownerToken));assert.equal(download.status,200);assert.equal(download.body.toString(),'hello');
    });
    it('moves a task in a replica-set transaction and clears an incompatible assignee',async function(){
        const hello=await mongoose.connection.db.admin().command({hello:1});
        if(!hello.setName && hello.msg !== 'isdbgrid') this.skip();
        const b=await owner.post(base+'/boards').set(auth(ownerToken)).send({name:'Second board'});
        assert.equal(b.status,201);destination=b.body._id;
        assert.equal((await member.patch(base+'/tasks/'+task+'/move').set(auth(memberToken)).send({board:destination})).status,403);
        const moved=await owner.patch(base+'/tasks/'+task+'/move').set(auth(ownerToken)).send({board:destination});
        assert.equal(moved.status,200);assert.equal(moved.body.board,destination);assert.equal(moved.body.assignee,null);
        assert.equal((await member.get(base+'/tasks/'+task).set(auth(memberToken))).status,403);
        const boards=await owner.get(base+'/boards').set(auth(ownerToken));
        assert.ok(boards.body.find(b=>b._id===board).lastTaskMovedAt);
        assert.ok(boards.body.find(b=>b._id===destination).lastTaskMovedAt);
    });
    it('rotates refresh cookies and revokes access on logout',async function(){
        const loggedIn=await owner.post(base+'/auth/login').send({email:'rahul@example.com',password:'password123'});assert.equal(loggedIn.status,200);
        const oldCookie=loggedIn.headers['set-cookie'][0].split(';')[0];
        const refreshed=await owner.post(base+'/auth/refresh');assert.equal(refreshed.status,200);
        assert.equal((await request(app).post(base+'/auth/refresh').set('Cookie',oldCookie)).status,401);
        assert.equal((await owner.post(base+'/auth/logout')).status,204);
        assert.equal((await owner.get(base+'/tasks').set(auth(refreshed.body.accessToken))).status,401);
    });
});
