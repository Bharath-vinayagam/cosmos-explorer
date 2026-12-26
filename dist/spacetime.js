"use strict";

{
  const section = document.querySelector("#spacetime");
  const find = id => section.querySelector("#" + id);
  const canvas = find("spacetimePlot");
  const ctx = canvas.getContext("2d");
  const inputs = [find("spacetimeInput"), find("spacetimeSecond")];
  const yellow = "#ffd083", blue = "#82ddff", violet = "#bea9ff", muted = "#b8b9d1";
  const initialView = {yaw:-.24,tilt:.43};
  const view = {...initialView};
  const camera = find("spacetimeCamera");
  const toggle = find("spacetimeViewToggle");
  const solarComparison = find("solarComparison");
  const solarSettings = find("solarSettings");
  const solarPause = find("solarPause");
  const solarInputs = [find("solarRayPass"),find("solarNearRadius")];
  const solarTimes = [find("solarNearTime"),find("solarFarTime"),find("solarClockGap")];
  let elapsed = 0, solarModel, playbackTimer, lastFrame;
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let flat = false, coneSlice = false, drag;
  const modes = {
    curvature: {
      title: "How mass shapes spacetime",
      description: "Follow the gold ray past the Sun and compare the two clocks. Bring the ray or the near clock closer to see how the same solar gravity affects them. The far clock is at the selected Earth distance.",
      caption: "Drag to look around the grid. The dips and light bend are exaggerated, and positions are illustrated. Clock faces step by half a simulated hour. Use the millisecond readout to see their tiny difference.",
      source: "https://einstein.stanford.edu/SPACETIME/spacetime2",
      controls: [["Sun’s mass",0,2,.05,1,"solar masses"],["Earth’s distance",.5,2,.05,1,"AU"]]
    },
    light: {
      title: "Can either event influence the other?",
      description: "Imagine a flash at the origin. Move a second event left or right in space and later or earlier in time. Light covers one light-second each second.",
      caption: "The upright axis is time. The plane shows two spatial directions. The widening cone marks the expanding circle of places a light signal can reach. Use 2D slice to see one spatial direction.",
      source: "https://www.einstein-online.info/en/spacetime/",
      controls: [["Position", -5, 5, .1, 3, "light-seconds"], ["Time from flash", -5, 5, .1, 2, "seconds"]]
    },
    motion: {
      title: "Two clocks reunite",
      description: "One clock stays at the station. The other travels out and back, turning around halfway through in the station’s frame. They meet again and compare the time each clock recorded.",
      caption: "The solid paths are worldlines. The dots mark equal intervals on each clock. The ship’s turnaround is instantaneous in this model.",
      source: "https://www.einstein-online.info/en/spotlight/time_dilation_road/",
      controls: [["Ship speed", 0, .99, .01, .8, "c"], ["Station elapsed time", 2, 20, 1, 10, "years"]]
    },
    gravity: {
      title: "Lower a clock toward a black hole",
      description: "Hold a clock at a fixed radius outside an idealized nonspinning black hole. Compare 60 seconds for a very distant observer with the elapsed time on that clock.",
      caption: "The bars represent clock readings over the same interval in distant time. Keeping a clock stationary this close to the horizon would require thrust.",
      source: "https://assets.press.princeton.edu/chapters/s4-10772.pdf#page=34",
      controls: [["Radius from centre", 1.1, 12, .1, 3, "horizon radii"]]
    },
    extra: {
      title: "Hide a direction by making it small",
      description: "Imagine a cable. At a distance it looks like a line. Close up, you can also travel around it, returning to your starting point after one lap.",
      caption: "A geometric analogy for compactification. The cable has an along direction and a circular direction on its surface.",
      source: "https://home.cern/science/physics/extra-dimensions-gravitons-and-tiny-black-holes/",
      controls: [["Circular direction", 0, 100, 1, 72, "%"], ["Walk around the cable", 0, 360, 1, 45, "°"]]
    }
  };
  let active = "curvature";
  const selections = Object.fromEntries(Object.entries(modes).map(([key, mode]) => [key, mode.controls.map(rule => rule[4])]));

  function line(a, b, color, dashed = false) {
    ctx.strokeStyle = color;
    ctx.lineWidth = dashed ? 1.25 : 1.8;
    ctx.setLineDash(dashed ? [5, 5] : []);
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(point, color, radius = 4) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(...point, radius, 0, 2 * Math.PI);
    ctx.fill();
  }
  function label(value, x, y, color = muted, align = "left") {
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }
  function axis(point, ticks, horizontal, extent) {
    const colour = "#c7c7ff25";
    for (const tick of ticks) {
      const p = horizontal ? point(0, tick) : point(tick, 0);
      line(horizontal ? [extent[0], p[1]] : [p[0], extent[0]],
           horizontal ? [extent[1], p[1]] : [p[0], extent[1]], colour);
    }
  }
  function lightPlot(x, t) {
    const point = (d, s) => [260 + 23*d, 155 - 23*s];
    const origin = point(0, 0);
    axis(point, [-5,-4,-3,-2,-1,0,1,2,3,4,5], true, [126,394]);
    axis(point, [-5,-4,-3,-2,-1,0,1,2,3,4,5], false, [28,284]);
    for (const sign of [-1, 1]) {
      const a = point(-5, 5*sign), b = point(5, 5*sign);
      ctx.fillStyle = "#77dfff16";
      ctx.beginPath(); ctx.moveTo(...origin); ctx.lineTo(...a); ctx.lineTo(...b); ctx.fill();
      line(origin, a, blue, true); line(origin, b, blue, true);
    }
    line(point(-5.6, 0), point(5.6, 0), "#8a90aa");
    line(point(0, -5.6), point(0, 5.6), "#8a90aa");
    label("Future", 270, 24);
    label("Past", 270, 297);
    label("Space", 438, 161, muted, "center");
    label("Light", 392, 51, blue);
    dot(origin, yellow);
    dot(point(x,t), violet, 6);
  }
  function motionPlot(speed) {
    const point = (d,t) => [159 + d*224, 278 - t*224];
    axis(point, [0,.2,.4,.6,.8,1], true, [120,410]);
    axis(point, [0,.2,.4,.6,.8,1], false, [54,278]);
    const start = point(0,0), end = point(0,1), turn = point(speed/2,.5);
    line(start, point(1,1), blue, true);
    line(start, end, yellow);
    line(start, turn, violet); line(turn, end, violet);
    for (let i = 1; i < 10; i++) {
      dot(point(0, i/10), yellow, 3);
      dot(point(speed*Math.min(i,10-i)/10, i/10), violet, 2.5);
    }
    dot(start, "#ffffff"); dot(end, "#ffffff");
    label("Time", 154, 33, muted, "right");
    label("Reunion", 171, 48);
    label("Station", 102, 207, yellow, "right");
    label("Ship", turn[0] + 12, turn[1] - 7, violet);
    label("Light", 389, 58, blue);
    label("Distance from station", 402, 300, muted, "right");
  }
  function gravityPlot(rate) {
    const rows = [
      {y:116, title:"Distant clock", seconds:60, colour:blue},
      {y:219, title:"Clock near black hole", seconds:60*rate, colour:yellow}
    ];
    for (const {y,title,seconds,colour} of rows) {
      label(title, 65, y-17);
      label(seconds.toFixed(1)+" s", 455, y-17, colour, "right");
      ctx.fillStyle = "#242740";
      ctx.fillRect(65, y, 390, 17);
      const gradient = ctx.createLinearGradient(65,y,455,y);
      gradient.addColorStop(0, "#554aa3");
      gradient.addColorStop(1, colour);
      ctx.fillStyle = gradient;
      ctx.fillRect(65, y, 390*seconds/60, 17);
      for(let i=0; i<=6; i++) line([65+65*i,y+22], [65+65*i,y+27], muted);
    }
    label("0 s", 65, 268);
    label("30 s", 260, 268, muted, "center");
    label("60 s", 455, 268, muted, "right");
  }
  function cablePlot(size, angle) {
    const radius = size*.78, rotation = angle*Math.PI/180;
    const point = (along, phase) => [
      260+along+.38*radius*Math.sin(phase),
      151-along*.25+radius*Math.cos(phase)
    ];
    for (let i=0; i<12; i++) {
      const phase = i*Math.PI/6;
      line(point(-170,phase), point(170,phase), Math.sin(phase)>0 ? "#8588cf" : "#4b4d7f");
    }
    if (size > 0) for (let along=-170; along<=170; along+=34) {
      for (let i=0;i<32;i++) {
        line(point(along,i*Math.PI/16), point(along,(i+1)*Math.PI/16), along === 0 ? blue : "#696eaa");
      }
    }
    dot(point(0,rotation), yellow, 6);
    label("Along the cable", 303, 55, violet);
    label("Around the cable", 176, 275, blue);
  }
  function clockText(time) {
    const whole = Math.floor(time);
    const day = Math.floor(whole/86400);
    const face = [Math.floor(whole/3600)%24,Math.floor(whole/60)%60,whole%60];
    return day+" d "+face.map(value => String(value).padStart(2,"0")).join(":");
  }
  function paintSolar() {
    const [mass,distance] = selections.curvature;
    const [impact,near] = solarInputs.map(input => input.valueAsNumber);
    const gap = elapsed*solarModel.lagRate;
    const nearElapsed = elapsed-gap;
    drawCurvatureScene(ctx,line,label,view,mass,distance,flat,{impact,near,elapsed,nearElapsed});
    const readings = [clockText(nearElapsed),clockText(elapsed),(gap*1000).toFixed(3)+" ms"];
    solarTimes.forEach((node,i) => {
      if (node.textContent !== readings[i]) node.textContent = readings[i];
    });
  }
  function advanceSolar() {
    const now = performance.now();
    elapsed += Math.min(now-lastFrame,100)*21.6;
    lastFrame = now;
    paintSolar();
  }
  function updateSolarPlayback() {
    solarPause.textContent = playing ? "Pause" : "Play";
    const bounds = section.querySelector(".spacetimeGrid").getBoundingClientRect();
    if (playing && active === "curvature" && !document.hidden && bounds.top<innerHeight && bounds.bottom>0) {
      if (playbackTimer === undefined) {
        lastFrame = performance.now();
        playbackTimer = setInterval(advanceSolar,45);
      }
    } else {
      clearInterval(playbackTimer);
      playbackTimer = undefined;
    }
  }
  function render() {
    const [a,b] = selections[active], mode = modes[active];
    for (let i=0; i<mode.controls.length; i++) {
      let unit = mode.controls[i][5];
      const value = selections[active][i];
      if (unit === "solar masses" && value === 1) unit = "solar mass";
      const formatted = (unit === "c" ? value.toFixed(2) : String(value)) + (unit === "°" || unit === "%" ? "" : " ") + unit;
      inputs[i].parentElement.querySelector("output").textContent = formatted;
      inputs[i].setAttribute("aria-valuetext", formatted);
    }
    let readout, detail;
    const rect = canvas.getBoundingClientRect(), density = window.devicePixelRatio || 1;
    const pixelWidth=Math.round(rect.width*density),pixelHeight=Math.round(rect.height*density);
    if(canvas.width!==pixelWidth)canvas.width=pixelWidth;
    if(canvas.height!==pixelHeight)canvas.height=pixelHeight;
    ctx.setTransform(canvas.width/520,0,0,canvas.height/310,0,0);
    const glow = ctx.createRadialGradient(260,155,10,260,155,290);
    glow.addColorStop(0,"#171c3a"); glow.addColorStop(1,"#090c19");
    ctx.fillStyle = glow; ctx.fillRect(0,0,520,310);
    if (active === "curvature") {
      const [impact,near] = solarInputs.map(input => input.valueAsNumber);
      solarModel = solarRelativity(a,b,near,impact);
      readout = a===0 ? "0 m/s² · No solar pull" : solarModel.gravity.toFixed(5) + " m/s² toward the Sun at Earth’s distance";
      detail = a===0 ? "With zero solar mass, the ray travels straight and both clocks agree." : flat ? "The flat grid is a visual reference. The light and clocks still use the selected solar mass." :
        "The closer clock ticks more slowly, and the light ray turns toward the Sun. The two readouts quantify these effects.";
      find("solarRayPassValue").textContent = impact.toFixed(2) + " R☉";
      find("solarNearRadiusValue").textContent = near.toFixed(2) + " AU";
      solarInputs[0].setAttribute("aria-valuetext",impact+" solar radii");
      solarInputs[1].setAttribute("aria-valuetext",near+" astronomical units");
      find("solarDeflection").textContent = solarModel.deflection.toFixed(3) + " arcsec";
      find("solarDailyLag").textContent = (86400000*solarModel.lagRate).toFixed(3) + " ms";
      paintSolar();
    } else if (active === "light") {
      const distance = Math.abs(a), time = Math.abs(b);
      if (!distance && !time) {
        readout = "Same event"; detail = "Both markers coincide in space and time.";
      } else if (Math.abs(time-distance)<1e-8) {
        readout = "On the light cone"; detail = "A light signal can connect these events, traveling from the earlier one to the later one.";
      } else if (time>distance) {
        readout = "Inside the " + (b>0 ? "future" : "past") + " light cone";
        detail = "Something moving slower than light has enough time to travel between these events.";
      } else {
        readout = "Outside the light cone"; detail = "Connecting these events directly would require a signal to travel faster than light.";
      }
      if(b) detail += b<0?" The second marker is earlier than the flash.":" The flash comes first.";
      if (coneSlice) lightPlot(a,b);
      else drawLightConeScene(ctx,line,dot,label,view,a,b);
    } else if (active === "motion") {
      const elapsed = b*Math.sqrt(1-a*a);
      readout = elapsed.toFixed(2) + " years on the ship";
      detail = "The station clock records " + b + " years. The ship clock records " + (b-elapsed).toFixed(2) + " fewer years across its whole trip.";
      motionPlot(a);
    } else if (active === "gravity") {
      const rate = Math.sqrt(1-1/a);
      readout = (60*rate).toFixed(2) + " seconds near the black hole";
      detail = "The nearby clock ticks at " + (rate*100).toFixed(1) + "% of the distant clock’s rate. Light it sends outward arrives redshifted.";
      gravityPlot(rate);
    } else {
      readout = a === 0 ? "Only the along direction remains visible" : "Two directions on the cable’s surface";
      detail = "The circular direction can be hard to resolve at large scales. Some theories propose tiny extra spatial dimensions. Their existence is unconfirmed.";
      cablePlot(a,b);
    }
    find("spacetimeReadout").textContent = readout;
    find("spacetimeDetail").textContent = detail;
    const caption = active === "light" && coneSlice ?
      "One spatial direction and time. The diagonal rays show the paths of light through the central event." : mode.caption;
    find("spacetimeCaption").textContent = caption;
    canvas.setAttribute("aria-label", caption + " " + readout + ".");
  }
  function select(key) {
    active = key;
    const mode = modes[key];
    solarComparison.hidden = solarSettings.hidden = key !== "curvature";
    for (const button of section.querySelectorAll("[data-spacetime-mode]")) button.setAttribute("aria-pressed", String(button.dataset.spacetimeMode===key));
    find("spacetimeExperiment").textContent = mode.title;
    find("spacetimeDescription").textContent = mode.description;
    camera.hidden = key !== "curvature" && key !== "light";
    const source = find("spacetimeSource");
    source.href = mode.source;
    source.textContent = "Read about the science";
    find("spacetimeSecondSetting").hidden = mode.controls.length < 2;
    mode.controls.forEach(([title,min,max,step], i) => {
      const input = inputs[i];
      input.parentElement.querySelector("label").textContent = title;
      input.min = min; input.max = max; input.step = step; input.value = selections[key][i];
    });
    updateCamera();
    render();
    updateSolarPlayback();
  }
  function updateCamera() {
    const slice = active === "light" && coneSlice;
    canvas.toggleAttribute("data-orbit", active === "curvature" || (active === "light" && !slice));
    toggle.textContent = active === "curvature" ? "Flat grid" : "2D slice";
    toggle.setAttribute("aria-pressed", String(active === "curvature" ? flat : slice));
    find("spacetimeRotate").hidden = slice;
    find("spacetimeReset").hidden = slice;
  }
  toggle.addEventListener("click", () => {
    if (active === "curvature") flat = !flat;
    else coneSlice = !coneSlice;
    updateCamera();
    render();
  });
  find("spacetimeRotate").addEventListener("click", () => { view.yaw += Math.PI/8; render(); });
  find("spacetimeReset").addEventListener("click", () => { Object.assign(view,initialView); render(); });
  canvas.addEventListener("pointerdown", event => {
    if (!canvas.hasAttribute("data-orbit") || !event.isPrimary || event.button !== 0) return;
    drag = {x:event.clientX, y:event.clientY, id:event.pointerId};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    view.yaw += (event.clientX-drag.x)*.008;
    view.tilt = Math.min(1.12,Math.max(.16,view.tilt+(event.clientY-drag.y)*.006));
    drag.x = event.clientX;
    drag.y = event.clientY;
    render();
  });
  canvas.addEventListener("lostpointercapture", () => {drag = undefined;});
  section.querySelector(".spacetimeModes").addEventListener("click", event => {
    const button = event.target.closest("[data-spacetime-mode]");
    if (button) select(button.dataset.spacetimeMode);
  });
  inputs.forEach((input,i) => input.addEventListener("input", () => {
    selections[active][i] = input.valueAsNumber;
    if (active === "curvature") elapsed = 0;
    render();
  }));
  solarInputs.forEach(input => input.addEventListener("input", () => {
    if (input === solarInputs[1]) elapsed = 0;
    render();
  }));
  solarPause.addEventListener("click", () => {
    playing = !playing;
    updateSolarPlayback();
  });
  find("solarRestart").addEventListener("click", () => {
    elapsed = 0;
    lastFrame = performance.now();
    render();
  });
  section.addEventListener("labshown",()=>{render();updateSolarPlayback()});
  window.addEventListener("scroll", updateSolarPlayback, {passive:true});
  window.addEventListener("resize", updateSolarPlayback);
  document.addEventListener("visibilitychange", updateSolarPlayback);
  new ResizeObserver(render).observe(canvas);
  window.addEventListener("load", render, {once:true});
  select(active);
}
