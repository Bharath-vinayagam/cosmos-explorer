const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const site = path.join(__dirname, '..', 'dist');
const read = name => fs.readFileSync(path.join(site, name), 'utf8');
const near = (x, y, epsilon) => assert.ok(Math.abs(x-y) < epsilon, x + ' vs ' + y);

test('local entry points, images, model files and README links resolve', () => {
  const root = path.dirname(site);
  const html = read('index.html');
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"#?]+)["?]/g)) {
    if (!ref.includes(':')) assert.ok(fs.existsSync(path.join(site, ref)), ref);
  }
  for (const [, ref] of fs.readFileSync(path.join(root,'README.md'),'utf8').matchAll(/\]\(([^)]+)\)/g)) {
    if (!ref.includes(':')) assert.ok(fs.existsSync(path.join(root,ref)),ref);
  }
  for (const base of ['iss','hubble','phobos','deimos']) {
    const data = fs.readFileSync(path.join(site,base+'.glb'));
    assert.equal(data.toString('ascii',0,4),'glTF');
    assert.equal(data.readUInt32LE(8),data.length);
  }
  assert.equal(fs.statSync(path.join(site,'wmap9.bin')).size,524288);
  for (const file of ['vendor/three.module.min.js','vendor/loaders/GLTFLoader.js',
    'vendor/loaders/DRACOLoader.js','vendor/libs/draco/gltf/draco_decoder.wasm',
    'vendor/libs/draco/gltf/draco_wasm_wrapper.js', 'spacecraft-view.js',
    ...['radio','ir','optical','uv','xray'].map(id=>'crab_'+id+'.jpg')]) {
    assert.ok(fs.existsSync(path.join(site,file)),file);
  }
});

test('each Journey destination has a distinct WebP thumbnail', () => {
  const list = read('learn.js').match(/const destinations = \[([^\]]+)\]/)[1];
  const names = Array.from(list.matchAll(/'([a-z-]+)'/g), match => match[1]);
  assert.equal(names.length, 10);
  assert.equal(new Set(names).size, 10);
  for (const name of names) {
    const image = fs.readFileSync(path.join(site, 'journey', name + '.webp'));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP', name);
    assert.equal(image.readUInt32LE(4) + 8, image.length, name);
  }
});

// Run the app's own numerical functions without mounting the browser UI.
test('circular, parabolic and escaping launches at 1 AU', () => {
  const source = read('orbit-lab.js').split('function labUnits')[0];
  const make = vm.runInNewContext(source+'\nmakeOrbit',{AU:149597870.7,TAU:2*Math.PI});
  const launch = ratio => make({mass:1,launch:1,tilt:24,ratio});
  const earth = launch(1);
  near(earth.circular,29.78,0.01);
  near(earth.duration,365.26,0.02);
  near(earth.sample(90).distance,1,1e-6);
  near(earth.sample(0).gravity,0.00593,1e-5);
  assert.equal(launch(Math.SQRT2).parabolic,true);
  assert.equal(launch(1.5).escape,true);
  assert.equal(launch(0.8).escape,false);
});

test('expansion model gives increasing ages and expected present scale', () => {
  const source = read('learn.js');
  const measure = vm.runInNewContext(source.slice(source.indexOf('function measure('),
    source.indexOf('function expand('))+'\nmeasure');
  const [age,width] = measure(1);
  near(age,13.8,0.02);
  near(width,92,0.5);
  for(let j=1;j<100;j++) assert.ok(measure(j/100)[0]<measure((j+1)/100)[0]);
});
