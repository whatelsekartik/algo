import { test } from "node:test";
import assert from "node:assert/strict";
import { dijkstraEvents, dijkstraStates } from "../src/app/shortest-path.ts";
test("Dijkstra relaxes edges and leaves disconnected nodes unreachable", () => {
 const graph = { nodes:["A","B","C","D","X"], directed:true, edges:[{from:"A",to:"B",weight:5},{from:"A",to:"C",weight:1},{from:"C",to:"B",weight:1},{from:"B",to:"D",weight:0},{from:"C",to:"D",weight:9}] };
 const events = dijkstraEvents(graph, "A"), states = dijkstraStates(graph, events), end = states.at(-1);
 assert.deepEqual(end.distances, {A:0,B:2,C:1,D:2,X:null});
 assert.deepEqual(end.parents, {A:null,B:"C",C:"A",D:"B",X:null});
 assert.deepEqual(end.settled, ["A","C","B","D"]);
 assert.deepEqual(events, dijkstraEvents(graph,"A"));
 assert.equal(end.complete,true);
});
test("Dijkstra respects directions and rejects negative weights", () => {
 const graph = { nodes:["A","B"], directed:true, edges:[{from:"A",to:"B",weight:2}] };
 assert.equal(dijkstraStates(graph,dijkstraEvents(graph,"B")).at(-1).distances.A,null);
 assert.equal(dijkstraStates({...graph,directed:false},dijkstraEvents({...graph,directed:false},"B")).at(-1).distances.A,2);
 assert.throws(() => dijkstraEvents({...graph,edges:[{from:"A",to:"B",weight:-1}]},"A"));
});
