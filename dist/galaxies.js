"use strict";

const andromedaSource="https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/";
const triangulumSource="https://science.nasa.gov/missions/webb/peering-into-the-tendrils-of-ngc-604-with-nasas-webb/";
const magellanicSource="https://science.nasa.gov/missions/hubble/hubble-studies-the-tarantula-nebulas-outskirts/";
const nearbyGalaxies=[
  {name:"Andromeda",kind:"Spiral galaxy",catalog:"M31",constellation:"Andromeda",type:"galaxy",chapter:4,
    distanceLy:2500000,distanceText:"2.5 million light-years",xyz:[.68,-.48,.34],color:"#f3bf8d",shape:"andromeda",
    source:andromedaSource,note:"The Milky Way’s nearest major galaxy. Follow its disk to a blue star cloud or zoom into its crowded nucleus."},
  {name:"Triangulum",kind:"Spiral galaxy",catalog:"M33",constellation:"Triangulum",type:"galaxy",chapter:4,
    distanceLy:2730000,distanceText:"2.73 million light-years",xyz:[.69,.68,-.15],color:"#a7bbff",shape:"triangulum",
    source:triangulumSource,note:"This smaller spiral has sprawling star-forming regions, including the giant NGC 604 nebula."},
  {name:"Large Magellanic Cloud",mapLabel:"Magellanic Cloud",kind:"Dwarf satellite galaxy",catalog:"LMC",constellation:"Dorado and Mensa",type:"galaxy",chapter:4,
    distanceLy:160000,distanceText:"160,000 light-years",xyz:[-.83,.32,-.21],color:"#f49ec7",shape:"magellanic",
    source:magellanicSource,note:"A satellite galaxy of the Milky Way and home to one of the Local Group’s most active stellar nurseries."},
];

const galaxyLandmarks=[
  {name:"Andromeda nucleus",center:"Andromeda",kind:"Galactic nucleus",type:"nucleus",xyz:[0,0,0],color:"#ffd4a0",
    source:"https://science.nasa.gov/missions/hubble/hubble-zooms-in-on-double-nucleus-in-andromeda-galaxy/",
    facts:[["Host galaxy","Andromeda (M31)"],["Distance from Earth","About 2.5 million light-years"],["Central black hole","About 100 million Sun masses"]],
    note:"An elliptical ring of older stars and a disk of young blue stars surround the central black hole."},
  {name:"NGC 206",center:"Andromeda",kind:"Star cloud",type:"cluster",xyz:[-.56,-.02,.24],color:"#a4c8ff",
    source:"https://science.nasa.gov/image-article/apod-2014-september-25-ngc-206-and-the-star-clouds-of-andromeda/",
    facts:[["Host galaxy","Andromeda (M31)"],["Distance from Earth","About 2.5 million light-years"],["What to look for","A concentration of bright blue stars"]],
    note:"The young stars in this cloud trace a star-forming region in Andromeda’s disk."},
  {name:"NGC 604",center:"Triangulum",kind:"Star-forming nebula",type:"nebula",xyz:[.50,-.02,-.30],color:"#f3a6d0",
    source:triangulumSource,
    facts:[["Host galaxy","Triangulum (M33)"],["Distance from Earth","About 2.73 million light-years"],["Extent","About 1,500 light-years across"]],
    note:"Hot, young stars sculpt cavities and ridges in the clouds of gas and dust around them."},
  {name:"Tarantula Nebula",center:"Large Magellanic Cloud",kind:"Star-forming nebula",type:"nebula",xyz:[.44,-.03,-.26],color:"#ef9dc2",
    source:"https://science.nasa.gov/missions/webb/a-cosmic-tarantula-caught-by-nasas-webb/",
    facts:[["Host galaxy","Large Magellanic Cloud"],["Distance from Earth","About 161,000 light-years"],["Other name","30 Doradus"]],
    note:"The Tarantula is a vast stellar nursery containing thousands of young stars."},
  {name:"SN 1987A",center:"Large Magellanic Cloud",kind:"Supernova remnant",type:"remnant",xyz:[-.47,-.02,.20],color:"#f79a78",
    source:"https://science.nasa.gov/missions/webb/webb-reveals-new-structures-within-iconic-supernova/",
    facts:[["Host galaxy","Large Magellanic Cloud"],["Distance from Earth","About 168,000 light-years"],["Observed from Earth","1987"]],
    note:"The explosion’s shock wave lit up a ring of material released by its star before it exploded."},
];

for(const object of nearbyGalaxies){
  object.facts=[["Distance from Earth","About "+object.distanceText],["Catalog",object.catalog],["Constellation",object.constellation]];
}
