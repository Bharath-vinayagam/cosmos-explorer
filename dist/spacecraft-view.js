import {
  ACESFilmicToneMapping, AmbientLight, Box3, CanvasTexture, DirectionalLight,
  Float32BufferAttribute, Group, PerspectiveCamera, RepeatWrapping, Scene,
  SRGBColorSpace, Vector3, WebGLRenderer
} from "three";
import {GLTFLoader} from "./vendor/loaders/GLTFLoader.js";
import {DRACOLoader} from "./vendor/loaders/DRACOLoader.js";

const files = {ISS:"iss",Hubble:"hubble",Phobos:"phobos",Deimos:"deimos"};
const models = new Map();
const draco = new DRACOLoader().setDecoderPath(new URL("./vendor/libs/draco/gltf/",import.meta.url).href);
const loader = new GLTFLoader().setDRACOLoader(draco);
let renderer;
const frame = document.createElement("canvas");
const pixels = frame.getContext("2d");
let lastFrame;
const scene = new Scene();
const camera = new PerspectiveCamera(27,1,.1,30);
camera.position.z = 4.8;
const pivot = new Group();
scene.add(pivot,new AmbientLight(0xc9ddff,.88));
const sunlight = new DirectionalLight(0xfff1d9,3.4);
sunlight.position.set(-3,4,5);
const reflected = new DirectionalLight(0x70aaff,1.7);
reflected.position.set(2,-4,-2);
const rimLight=new DirectionalLight(0xfce3bd,2.1);rimLight.position.set(3,2,-4);scene.add(sunlight,reflected,rimLight);

function finishStation(model) {
  // The source also contains seven detached construction meshes well above the station.
  for (const name of ["bendedtru1","bendedtru2","bendedtru3","bendedtrus","pCylinder1","pCylinder2","pCylinder8"]) {
    model.getObjectByName(name)?.removeFromParent();
  }
  const cells = document.createElement("canvas");
  cells.width = cells.height = 64;
  const paint = cells.getContext("2d");
  paint.fillStyle = "#725b45";
  paint.fillRect(0,0,64,64);
  const cell = paint.createLinearGradient(0,0,64,64);
  cell.addColorStop(0,"#313643");
  cell.addColorStop(.57,"#202431");
  cell.addColorStop(1,"#534033");
  paint.fillStyle = cell;
  paint.fillRect(2,2,60,60);
  paint.fillStyle = "#a38460";
  paint.fillRect(30,2,2,60);
  const texture = new CanvasTexture(cells);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  model.traverse(part=>{
    if (part.material?.name !== "lambert7SG.001") return;
    const points = part.geometry.getAttribute("position");
    const uv = new Float32Array(points.count*2);
    for (let i=0;i<points.count;i++) {
      uv[i*2] = points.getZ(i)*3;
      uv[i*2+1] = points.getY(i)*3;
    }
    part.geometry.setAttribute("uv",new Float32BufferAttribute(uv,2));
    part.material.map = texture;
    part.material.color.set(0xffffff);
    part.material.roughness = .36;part.material.metalness=.24;
  });
}

function loadModel(name) {
  const state = {status:"loading"};
  models.set(name,state);
  loader.load(new URL(files[name]+".glb",import.meta.url).href,({scene:model})=>{
    if (name==="ISS") finishStation(model);
    const bounds = new Box3().setFromObject(model);
    const center = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    const scale = 1.85/Math.max(size.x,size.y,size.z);
    const centred = new Group();
    centred.add(model);
    centred.position.copy(center.multiplyScalar(-1));
    state.model = new Group();
    state.model.add(centred);
    state.model.scale.setScalar(scale);
    state.status = "ready";
  },undefined,()=>{state.status="unavailable";});
  return state;
}

export function drawModel(context,name,x,y,radius,longitude,latitude) {
  const state = models.get(name) ?? loadModel(name);
  if (state.status !== "ready") return state.status;
  if (renderer === undefined) {
    try {
      renderer = new WebGLRenderer({alpha:true,antialias:true});
      renderer.setClearColor(0x000000,0);
      renderer.toneMapping = ACESFilmicToneMapping;
    } catch {
      renderer = null;
    }
  }
  if (!renderer) return "unavailable";
  const size = Math.max(180,Math.min(1024,Math.ceil(radius*4/80)*80));
  const key = [name,size,longitude,latitude].join("/");
  if (lastFrame !== key) {
    if (renderer.domElement.width !== size) {
      renderer.setSize(size,size,false);
      frame.width = frame.height = size;
    }
    if (pivot.children[0] !== state.model) {
      pivot.clear();
      pivot.add(state.model);
    }
    pivot.rotation.set(-latitude+.28,longitude*Math.PI*2+(name==="ISS"?-.18:.37),-.18,"YXZ");
    renderer.render(scene,camera);
    pixels.clearRect(0,0,size,size);
    pixels.drawImage(renderer.domElement,0,0);
    lastFrame = key;
  }
  context.drawImage(frame,x-radius,y-radius,radius*2,radius*2);
  return "ready";
}
