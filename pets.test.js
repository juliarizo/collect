import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PETS, ownedAvatar, normalizeAvatar } from './farm.js';
import { petModel, followPet } from './pets.js';
import { addPlayer, createRoom, snapshot } from './game.js';

test('les mascotes només es poden equipar després de comprar-les i es comparteixen a la sala', () => {
  for (const pet of Object.keys(PETS).filter(key => key !== 'none')) {
    assert.equal(ownedAvatar({pet},[]).pet,'none');
    const avatar = ownedAvatar({pet},[pet]);
    assert.equal(avatar.pet,pet);
    const room = createRoom('PETS',42);
    addPlayer(room,'Ada',avatar);
    assert.equal(snapshot(room).players[0].avatar.pet,pet);
    const faces = [];
    petModel(faces,pet,2,3,1500,true,0.7);
    assert.ok(faces.length > 10);
    assert.ok(faces.every(face => face.points.flat().every(Number.isFinite)));
  }
  assert.equal(normalizeAvatar({pet:'invalid'}).pet,'none');
  assert.equal(normalizeAvatar().pet,'none');
});

test('la mascota segueix el recorregut, manté distància i es recupera dels salts de posició', () => {
  let pet = followPet(undefined,{x:0,z:0,angle:0},33);
  for (let i=1;i<=100;i++) pet = followPet(pet,{x:0,z:i*0.08,angle:0},33);
  assert.ok(pet.z > 5.3 && pet.z < 5.7);
  assert.ok(pet.moving);
  for (let i=1;i<=100;i++) pet = followPet(pet,{x:i*0.08,z:8,angle:Math.PI/2},33);
  assert.ok(pet.x > 5.3 && pet.x < 5.7 && Math.abs(pet.z-8)<0.01);
  const stopped = {x:pet.x,z:pet.z};
  for (let i=0;i<30;i++) pet = followPet(pet,{x:8,z:8,angle:Math.PI/2},33);
  assert.ok(Math.hypot(pet.x-stopped.x,pet.z-stopped.z)<0.15);
  pet = followPet(pet,{x:-20,z:-20,angle:0},33);
  assert.equal(pet.x,-20);
  assert.equal(pet.path.length,0);
});
