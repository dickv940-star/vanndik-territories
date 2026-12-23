import assert from "node:assert/strict";
import {createRivalState,stepRival} from "../src/racing-ai.js";
const rival=createRivalState({angle:-Math.PI/2,speed:0,lane:-10});
for(let i=0;i<600;i++)stepRival(rival,{angle:-Math.PI/2+1,speed:3},{value:1/60}.value,{difficulty:"medium",maxSpeed:5,trackScale:1});
assert.ok(rival.speed>0&&rival.speed<=5,"rival accelerates within configured limit");
assert.ok(Number.isFinite(rival.angle)&&Math.abs(rival.lane)<=34,"rival state remains finite and on track");
const close=createRivalState({angle:0,speed:4,lane:0});
const before=close.lane;
stepRival(close,{angle:.2,speed:2},.05,{difficulty:"hard",maxSpeed:5});
assert.notEqual(close.lane,before,"rival selects an alternate lane near traffic");
const easy=createRivalState(),hard=createRivalState();
for(let i=0;i<300;i++){stepRival(easy,{angle:2,speed:4},1/60,{difficulty:"easy",maxSpeed:5});stepRival(hard,{angle:2,speed:4},1/60,{difficulty:"hard",maxSpeed:5});}
assert.ok(hard.speed>easy.speed,"difficulty changes rival pace");
console.log("Rival AI checks passed.");
