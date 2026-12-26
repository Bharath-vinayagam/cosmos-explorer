"use strict";

const moonSource="https://ssd.jpl.nasa.gov/sats/elem/";
const moon = (name,center,diameter,distance,days,color,note) => ({
  name,center,diameter,distance,days,color,note,kind:"Natural satellite",type:"moon",source:moonSource,
});
const station = (name,altitude,period,description,source) => ({
  name,altitude,period,description,source,center:"Earth",kind:"Artificial satellite",type:"spacecraft",color:"#a7caff",
});
const companions = [
  moon("Moon","Earth",3474.8,384400,27.32,"#b6b1aa","Earth’s Moon keeps nearly the same face toward Earth as it orbits."),
  station("ISS",400,"About 90–93 minutes","The International Space Station is a crewed laboratory in low Earth orbit.","https://eol.jsc.nasa.gov/Tools/orbitTutorial.htm"),
  station("Hubble",483,"About 95 minutes","The Hubble Space Telescope observes the universe from above Earth’s atmosphere.","https://science.nasa.gov/mission/hubble/overview/hubble-by-the-numbers/"),
  moon("Phobos","Mars",22.2,9375,.319,"#aa9280","Phobos orbits so close to Mars that it completes more than one orbit per Martian day."),
  moon("Deimos","Mars",12.4,23457,1.263,"#988d85","Deimos is the smaller and more distant of Mars’s two moons."),
  moon("Io","Jupiter",3643,421800,1.769,"#e9bd6a","Tidal heating powers Io’s intense volcanic activity."),
  moon("Europa","Jupiter",3122,671100,3.551,"#d3c3aa","Evidence points to a salty ocean beneath Europa’s icy crust."),
  moon("Ganymede","Jupiter",5262,1070400,7.155,"#a19387","Ganymede is the Solar System’s largest moon and has its own magnetic field."),
  moon("Callisto","Jupiter",4821,1882700,16.689,"#807773","Callisto’s ancient surface is covered in impact craters."),
  moon("Enceladus","Saturn",504,238400,1.370,"#d9e9ff","Geysers vent icy material from the region around its south pole."),
  moon("Titan","Saturn",5149.5,1221900,15.945,"#e3ad61","Titan has a thick atmosphere and lakes of liquid hydrocarbons."),
  moon("Titania","Uranus",1578,436300,8.706,"#b7aca8","Titania is Uranus’s largest moon. Long canyons cut across its icy surface."),
  moon("Triton","Neptune",2705,354800,5.877,"#c3b8ae","Triton travels around Neptune in the direction opposite to the planet’s rotation."),
];

const deepSky = [
  {name:"Proxima Centauri", kind:"Red dwarf star", type:"star", chapter:3, xyz:[-.68,.07,-.05], color:"#ff9675",
    facts:[["Distance from the Sun","4.24 light-years"],["Star system","Alpha Centauri"],["Known planet","Proxima Centauri b"]],
    note:"Proxima Centauri is the closest star to the Sun.",source:"https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/"},
  {name:"Sirius", kind:"Binary star system", type:"star", chapter:3, xyz:[.47,.45,.23], color:"#cee8ff",
    facts:[["Distance from Earth","About 8.6 light-years"],["Constellation","Canis Major"],["Companion","Sirius B, a white dwarf"]],
    note:"The small blue-white point is Sirius B. Its size, separation and motion are exaggerated. The stellar surfaces are illustrated.",source:"https://science.nasa.gov/asset/hubble/the-dog-star-sirius-and-its-tiny-companion/"},
  {name:"Pleiades", kind:"Open star cluster", type:"cluster", chapter:3, xyz:[.6,-.51,.04], color:"#a8bfff",
    facts:[["Distance from Earth","About 445 light-years"],["Constellation","Taurus"],["Catalog name","Messier 45"]],
    note:"The brightest members give the cluster its nickname, the Seven Sisters. The blue dust and star positions are illustrated.",source:"https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-45/"},
  {name:"Orion Nebula", kind:"Star-forming nebula", type:"nebula", chapter:3, xyz:[-.2,.36,-.65], color:"#ef9ec5",
    facts:[["Distance from Earth","About 1,500 light-years"],["Constellation","Orion"],["Catalog name","Messier 42"]],
    note:"Gas and dust surround a stellar nursery lit by young stars.",source:"https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-42/"},
  {name:"Sagittarius A*", kind:"Supermassive black hole", type:"blackhole", chapter:4, xyz:[0,0,0], color:"#ffb37a",
    facts:[["Distance from Earth","About 26,000 light-years"],["Mass","About 4 million Suns"],["Location","The Milky Way’s center"]],
    note:"The glowing region in this illustration represents hot material around the black hole.",source:"https://science.nasa.gov/svs/swift-catches-x-ray-activity-at-the-galaxys-center/"},
];

const destinationVisuals = {
  ISS: ["3D model", "https://science.nasa.gov/3d-resources/international-space-station-iss-b/", "NASA / Michael D. Carbajal · illustrated solar cells"],
  Hubble: ["3D model", "https://science.nasa.gov/3d-resources/hubble-space-telescope-a/", "DigitalSpace Corporation via NASA"],
  Phobos: ["3D model", "https://science.nasa.gov/resource/phobos-mars-moon-3d-model/", "NASA / JPL-Caltech"],
  Deimos: ["3D model", "https://science.nasa.gov/resource/deimos-mars-moon-3d-model/", "NASA / JPL-Caltech"],
  Enceladus: ["Surface map", "https://science.nasa.gov/photojournal/map-of-enceladus/", "NASA / JPL / Space Science Institute · Cassini and Voyager"],
  Titan: ["Haze reference", "https://science.nasa.gov/resource/cassinis-view-of-titan-natural-color-composite/", "Illustrated atmosphere based on Cassini natural-color imagery"],
};
for (const name of ["Io","Europa","Ganymede","Callisto"]) {
  destinationVisuals[name] = ["Surface map","https://maps.jpl.nasa.gov/tmaps/jupiter.html","JPL Solar System Simulator"];
}
for (const [name,planet] of [["Titania","uranus"],["Triton","neptune"]]) {
  destinationVisuals[name] = ["Voyager surface map","https://maps.jpl.nasa.gov/tmaps/"+planet+".html","Caltech / JPL / USGS · Voyager coverage is incomplete. Unmapped terrain is illustrated."];
}
for (const name of ["Phobos","Deimos","Io","Europa","Ganymede","Callisto","Enceladus","Titania","Triton"]) {
  registerPlanetMap(name,name.toLowerCase());
}

for (const object of [...companions,...deepSky]) worldColors.set(object.name,object.color);

destinationVisuals.Triton=["Voyager 2 mosaic","https://astrogeology.usgs.gov/search/map/triton_voyager_2_global_color_mosaic_600m","USGS Astrogeology · Synthesized colour from Voyager 2 ISS"];
