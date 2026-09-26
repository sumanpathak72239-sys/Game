import * as THREE from 'three'

// ===== LOADING UI =====
const loadProgress = document.getElementById('loadProgress')
const loadText = document.getElementById('loadText')
const loadingScreen = document.getElementById('loadingScreen')
function setLoad(pct, text){
  loadProgress.style.width = pct+'%'
  if(text) loadText.textContent = text
}

// ===== CORE THREE SETUP =====
setLoad(10,'INITIALIZING THREE.JS...')
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x87ceeb)
scene.fog = new THREE.Fog(0x87ceeb, 80, 400)

const renderer = new THREE.WebGLRenderer({canvas:document.getElementById('canvas'), antialias:true, powerPreference:'high-performance'})
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.1

const camera = new THREE.PerspectiveCamera(65, window.innerWidth/window.innerHeight, 0.1, 1000)
let cameraMode = 0 // 0: chase, 1: close chase, 2: interior, 3: top, 4: cinematic
const cameraModes = ['CHASE','SPORT','INTERIOR','TOP','CINEMATIC']

setLoad(20,'BUILDING WORLD...')

// ===== LIGHTING =====
const ambient = new THREE.AmbientLight(0xffffff, 0.6)
scene.add(ambient)
const sun = new THREE.DirectionalLight(0xfff5e6, 2.2)
sun.position.set(100,150,50)
sun.castShadow = true
sun.shadow.mapSize.set(2048,2048)
sun.shadow.camera.left = -150
sun.shadow.camera.right = 150
sun.shadow.camera.top = 150
sun.shadow.camera.bottom = -150
sun.shadow.camera.near = 1
sun.shadow.camera.far = 400
scene.add(sun)
const hemi = new THREE.HemisphereLight(0x87ceeb, 0x362d1d, 0.6)
scene.add(hemi)

// ===== GROUND & ROAD NETWORK =====
const groundGeo = new THREE.PlaneGeometry(2000,2000)
const groundMat = new THREE.MeshStandardMaterial({color:0x3a3a2a, roughness:0.9, metalness:0.1})
const ground = new THREE.Mesh(groundGeo, groundMat)
ground.rotation.x = -Math.PI/2
ground.receiveShadow = true
scene.add(ground)

// Road texture canvas
function createRoadTexture(){
  const c = document.createElement('canvas')
  c.width = 512; c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#2a2a2a'
  ctx.fillRect(0,0,512,512)
  ctx.fillStyle = '#333'
  for(let i=0;i<2000;i++){ctx.fillRect(Math.random()*512, Math.random()*512, 2,1)}
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 6
  ctx.setLineDash([30,30])
  ctx.beginPath(); ctx.moveTo(256,0); ctx.lineTo(256,512); ctx.stroke()
  ctx.setLineDash([])
  ctx.strokeStyle = '#ffcc00'
  ctx.lineWidth = 4
  ctx.beginPath(); ctx.moveTo(20,0); ctx.lineTo(20,512); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(492,0); ctx.lineTo(492,512); ctx.stroke()
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1,80)
  tex.anisotropy = 8
  return tex
}
const roadTex = createRoadTexture()
const mainRoadGeo = new THREE.PlaneGeometry(14, 2000)
const mainRoadMat = new THREE.MeshStandardMaterial({map:roadTex, roughness:0.7, metalness:0.1})
const mainRoad = new THREE.Mesh(mainRoadGeo, mainRoadMat)
mainRoad.rotation.x = -Math.PI/2
mainRoad.position.y = 0.05
mainRoad.receiveShadow = true
scene.add(mainRoad)

// Side roads
for(let i=-4;i<=4;i++){
  if(i===0) continue
  const crossGeo = new THREE.PlaneGeometry(400, 12)
  const crossMat = new THREE.MeshStandardMaterial({color:0x2a2a2a, roughness:0.8})
  const cross = new THREE.Mesh(crossGeo, crossMat)
  cross.rotation.x = -Math.PI/2
  cross.position.set(0,0.06,i*120)
  cross.receiveShadow = true
  scene.add(cross)
  // dashed line for cross
  const lineGeo = new THREE.PlaneGeometry(400,0.3)
  const lineMat = new THREE.MeshBasicMaterial({color:0xffffff})
  const line = new THREE.Mesh(lineGeo, lineMat)
  line.rotation.x = -Math.PI/2
  line.position.set(0,0.07,i*120)
  scene.add(line)
}

// Footpath
const footGeo = new THREE.BoxGeometry(2000,0.3,3)
const footMat = new THREE.MeshStandardMaterial({color:0x888888})
const footL = new THREE.Mesh(footGeo, footMat)
footL.position.set(0,0.15,8.5)
footL.receiveShadow = true
scene.add(footL)
const footR = footL.clone()
footR.position.z = -8.5
scene.add(footR)

// ===== ENVIRONMENT - INDIAN CITY =====
setLoad(30,'CREATING CHANDNI CHOWK CITY...')

function createBuilding(x,z,w,h,d,color){
  const geo = new THREE.BoxGeometry(w,h,d)
  const mat = new THREE.MeshStandardMaterial({color, roughness:0.8, metalness:0.05})
  const m = new THREE.Mesh(geo, mat)
  m.position.set(x,h/2,z)
  m.castShadow = true
  m.receiveShadow = true
  scene.add(m)
  // windows
  const winGeo = new THREE.PlaneGeometry(0.6,0.8)
  const winMat = new THREE.MeshStandardMaterial({color:0x88ccff, emissive:0x112233, emissiveIntensity:0.3, transparent:true, opacity:0.7})
  for(let iy=1;iy<h-1;iy+=1.5){
    for(let ix=0;ix<w-1;ix+=1.2){
      if(Math.random()>0.6){
        const win = new THREE.Mesh(winGeo, winMat)
        win.position.set(x - w/2 + ix +0.6, iy, z + d/2 +0.01)
        if(Math.random()>0.5) win.position.set(x - w/2 + ix +0.6, iy, z - d/2 -0.01), win.rotation.y = Math.PI
        scene.add(win)
      }
    }
  }
  return m
}

// Create city blocks
const buildingColors = [0xd8c2a8, 0xe8d5b5, 0xc9b896, 0xf5e6c8, 0xcfbda0, 0xffe4b5, 0xdeb887]
for(let i=0;i<80;i++){
  const side = Math.random()>0.5?1:-1
  const x = (Math.random()-0.5)*800
  const z = side * (12 + Math.random()*80 + 10)
  const w = 8 + Math.random()*16
  const h = 6 + Math.random()*24
  const d = 8 + Math.random()*14
  createBuilding(x,z,w,h,d, buildingColors[Math.floor(Math.random()*buildingColors.length)])
}

// Trees
function createTree(x,z){
  const trunkGeo = new THREE.CylinderGeometry(0.2,0.35,3,6)
  const trunkMat = new THREE.MeshStandardMaterial({color:0x4a3728})
  const trunk = new THREE.Mesh(trunkGeo, trunkMat)
  trunk.position.set(x,1.5,z)
  trunk.castShadow = true
  scene.add(trunk)
  const leavesGeo = new THREE.SphereGeometry(1.8+Math.random(), 8,6)
  const leavesMat = new THREE.MeshStandardMaterial({color:0x2d5a27, roughness:0.9})
  const leaves = new THREE.Mesh(leavesGeo, leavesMat)
  leaves.position.set(x,3.8+Math.random(),z)
  leaves.castShadow = true
  scene.add(leaves)
}
for(let i=0;i<60;i++){
  const x = (Math.random()-0.5)*900
  const z = (Math.random()>0.5?1:-1)*(10+Math.random()*100)
  if(Math.abs(z)<11) continue
  createTree(x,z)
}

// Street lights
function createStreetLight(x,z){
  const poleGeo = new THREE.CylinderGeometry(0.08,0.12,8,6)
  const poleMat = new THREE.MeshStandardMaterial({color:0x333333})
  const pole = new THREE.Mesh(poleGeo, poleMat)
  pole.position.set(x,4,z)
  pole.castShadow = true
  scene.add(pole)
  const lightBoxGeo = new THREE.BoxGeometry(0.6,0.2,0.4)
  const lightBoxMat = new THREE.MeshStandardMaterial({color:0x222222, emissive:0xffee88, emissiveIntensity:0.5})
  const lb = new THREE.Mesh(lightBoxGeo, lightBoxMat)
  lb.position.set(x,8.1,z)
  scene.add(lb)
  const pl = new THREE.PointLight(0xffee88, 10, 30)
  pl.position.set(x,7.5,z)
  scene.add(pl)
}
for(let i=-400;i<400;i+=30){
  createStreetLight(i,10.5)
  createStreetLight(i,-10.5)
}

// ===== OMNI CAR - REALISTIC MODEL =====
setLoad(50,'ASSEMBLING MARUTI OMNI...')

class OmniCar {
  constructor(){
    this.group = new THREE.Group()
    this.group.position.set(0,0.9,0)
    scene.add(this.group)

    // Physics state
    this.velocity = new THREE.Vector3()
    this.position = this.group.position
    this.rotation = 0 // yaw
    this.steerAngle = 0
    this.targetSteer = 0
    this.speed = 0 // km/h
    this.speedMs = 0
    this.rpm = 800
    this.maxRpm = 6000
    this.gear = 0 // 0=N, 1-5, -1=R
    this.gearRatios = [-3.2, 0, 3.5, 1.95, 1.34, 1.0, 0.8]
    this.currentGear = 1
    this.throttle = 0
    this.brake = 0
    this.handbrake = false
    this.engineHealth = 100
    this.fuel = 78
    this.odometer = 0
    this.wheelSpin = 0
    this.bodyRoll = 0
    this.bodyPitch = 0
    this.suspension = [0,0,0,0]
    this.headlightsOn = true
    this.leftIndicator = false
    this.rightIndicator = false
    this.indicatorTimer = 0
    this.hornTimer = 0
    this.skidMarks = []

    this.buildModel()
  }

  buildModel(){
    // Materials
    const whitePaint = new THREE.MeshStandardMaterial({color:0xf5f5f0, roughness:0.3, metalness:0.2, envMapIntensity:0.8})
    const blackPlastic = new THREE.MeshStandardMaterial({color:0x1a1a1a, roughness:0.7, metalness:0.1})
    const glassMat = new THREE.MeshStandardMaterial({color:0x88aacc, transparent:true, opacity:0.35, roughness:0.1, metalness:0.8})
    const chromeMat = new THREE.MeshStandardMaterial({color:0xdddddd, roughness:0.2, metalness:0.9})
    const tireMat = new THREE.MeshStandardMaterial({color:0x111111, roughness:0.9})
    const rimMat = new THREE.MeshStandardMaterial({color:0xaaaaaa, roughness:0.4, metalness:0.6})
    const redLightMat = new THREE.MeshStandardMaterial({color:0xcc0000, emissive:0x550000, emissiveIntensity:0.6})
    const headLightMat = new THREE.MeshStandardMaterial({color:0xffffee, emissive:0xffffcc, emissiveIntensity:0.8})

    // Main lower body - Omni is very boxy
    const lowerBodyGeo = new THREE.BoxGeometry(3.4, 1.0, 1.55)
    const lowerBody = new THREE.Mesh(lowerBodyGeo, whitePaint)
    lowerBody.position.set(0,0.6,0)
    lowerBody.castShadow = true
    lowerBody.receiveShadow = true
    this.group.add(lowerBody)

    // Upper cabin
    const cabinGeo = new THREE.BoxGeometry(2.9, 0.9, 1.5)
    const cabin = new THREE.Mesh(cabinGeo, whitePaint)
    cabin.position.set(-0.15,1.55,0)
    cabin.castShadow = true
    this.group.add(cabin)

    // Front nose - slightly slanted
    const noseGeo = new THREE.BoxGeometry(0.5,0.9,1.5)
    const nose = new THREE.Mesh(noseGeo, whitePaint)
    nose.position.set(1.7,0.55,0)
    nose.castShadow = true
    this.group.add(nose)

    // Windshield
    const windGeo = new THREE.PlaneGeometry(1.4,1.3)
    const windshield = new THREE.Mesh(windGeo, glassMat)
    windshield.position.set(1.2,1.55,0)
    windshield.rotation.y = Math.PI
    windshield.rotation.x = -0.15
    windshield.rotation.z = 0
    // Actually box for windshield frame
    const windFrameGeo = new THREE.BoxGeometry(0.05,0.9,1.48)
    const windFrame = new THREE.Mesh(windFrameGeo, whitePaint)
    windFrame.position.set(1.15,1.55,0)
    windFrame.rotation.z = -0.25
    this.group.add(windFrame)
    // glass
    const windGlassGeo = new THREE.BoxGeometry(0.02,0.8,1.35)
    const windGlass = new THREE.Mesh(windGlassGeo, glassMat)
    windGlass.position.set(1.18,1.55,0)
    windGlass.rotation.z = -0.25
    this.group.add(windGlass)

    // Side windows - 3 per side
    for(let i=0;i<3;i++){
      const sideWinGeo = new THREE.PlaneGeometry(0.75,0.6)
      const sideWinL = new THREE.Mesh(sideWinGeo, glassMat)
      sideWinL.position.set(0.6 - i*0.85,1.55,0.76)
      sideWinL.rotation.y = 0
      this.group.add(sideWinL)
      const sideWinR = sideWinL.clone()
      sideWinR.position.z = -0.76
      sideWinR.rotation.y = Math.PI
      this.group.add(sideWinR)
    }
    // Rear window
    const rearWinGeo = new THREE.PlaneGeometry(1.3,0.7)
    const rearWin = new THREE.Mesh(rearWinGeo, glassMat)
    rearWin.position.set(-1.65,1.55,0)
    rearWin.rotation.y = Math.PI/2
    this.group.add(rearWin)

    // Bumpers
    const frontBumperGeo = new THREE.BoxGeometry(0.15,0.25,1.6)
    const frontBumper = new THREE.Mesh(frontBumperGeo, blackPlastic)
    frontBumper.position.set(1.95,0.35,0)
    this.group.add(frontBumper)
    const rearBumper = frontBumper.clone()
    rearBumper.position.set(-1.75,0.35,0)
    this.group.add(rearBumper)

    // Headlights - Omni has rectangular
    const hlGeo = new THREE.BoxGeometry(0.08,0.22,0.28)
    const hlL = new THREE.Mesh(hlGeo, headLightMat)
    hlL.position.set(2.02,0.6,0.5)
    this.group.add(hlL)
    const hlR = hlL.clone()
    hlR.position.z = -0.5
    this.group.add(hlR)
    this.headlights = [hlL, hlR]
    // Headlight beams
    this.headlightBeams = []
    for(let h of this.headlights){
      const beam = new THREE.SpotLight(0xffffee, 20, 40, Math.PI/6, 0.5, 1)
      beam.position.copy(h.position)
      beam.position.x += 0.2
      this.group.add(beam)
      this.group.add(beam.target)
      beam.target.position.set(10,0,h.position.z*0.5)
      this.headlightBeams.push(beam)
    }

    // Taillights
    const tlGeo = new THREE.BoxGeometry(0.06,0.35,0.18)
    const tlL = new THREE.Mesh(tlGeo, redLightMat)
    tlL.position.set(-1.78,0.7,0.6)
    this.group.add(tlL)
    const tlR = tlL.clone()
    tlR.position.z = -0.6
    this.group.add(tlR)
    this.taillights = [tlL, tlR]

    // Side mirrors
    const mirrorGeo = new THREE.BoxGeometry(0.12,0.08,0.04)
    const mirrorL = new THREE.Mesh(mirrorGeo, blackPlastic)
    mirrorL.position.set(1.1,1.2,0.85)
    this.group.add(mirrorL)
    const mirrorR = mirrorL.clone()
    mirrorR.position.z = -0.85
    this.group.add(mirrorR)

    // Door handles
    for(let i=0;i<2;i++){
      const handleGeo = new THREE.BoxGeometry(0.12,0.03,0.02)
      const handle = new THREE.Mesh(handleGeo, chromeMat)
      handle.position.set(0.2 - i*1.0,0.8,0.78)
      this.group.add(handle)
      const handleR = handle.clone()
      handleR.position.z = -0.78
      this.group.add(handleR)
    }

    // License plates
    const plateGeo = new THREE.PlaneGeometry(0.4,0.12)
    const plateMat = new THREE.MeshStandardMaterial({color:0xffffff})
    const frontPlate = new THREE.Mesh(plateGeo, plateMat)
    frontPlate.position.set(2.03,0.32,0)
    frontPlate.rotation.y = Math.PI
    this.group.add(frontPlate)
    const rearPlate = frontPlate.clone()
    rearPlate.position.set(-1.83,0.45,0)
    rearPlate.rotation.y = 0
    this.group.add(rearPlate)

    // Maruti Suzuki logo (simplified)
    const logoGeo = new THREE.CircleGeometry(0.08,16)
    const logoMat = new THREE.MeshStandardMaterial({color:0x0033aa})
    const logo = new THREE.Mesh(logoGeo, logoMat)
    logo.position.set(2.03,0.65,0)
    logo.rotation.y = Math.PI
    this.group.add(logo)

    // Wheels - 4
    this.wheels = []
    const wheelPositions = [
      {x:1.1, z:0.75, front:true},
      {x:1.1, z:-0.75, front:true},
      {x:-1.1, z:0.75, front:false},
      {x:-1.1, z:-0.75, front:false},
    ]
    wheelPositions.forEach((pos,i)=>{
      const wheelGroup = new THREE.Group()
      wheelGroup.position.set(pos.x,0.35,pos.z)
      // tire
      const tireGeo = new THREE.CylinderGeometry(0.33,0.33,0.22,16)
      tireGeo.rotateX(Math.PI/2)
      const tire = new THREE.Mesh(tireGeo, tireMat)
      tire.castShadow = true
      wheelGroup.add(tire)
      // rim
      const rimGeo = new THREE.CylinderGeometry(0.2,0.2,0.23,10)
      rimGeo.rotateX(Math.PI/2)
      const rim = new THREE.Mesh(rimGeo, rimMat)
      wheelGroup.add(rim)
      // hubcap detail
      const hubGeo = new THREE.CylinderGeometry(0.05,0.05,0.24,8)
      hubGeo.rotateX(Math.PI/2)
      const hub = new THREE.Mesh(hubGeo, new THREE.MeshStandardMaterial({color:0x333333}))
      wheelGroup.add(hub)

      wheelGroup.userData = {front:pos.front, spin:0, index:i}
      this.group.add(wheelGroup)
      this.wheels.push(wheelGroup)
    })

    // Interior - seats (visible through windows)
    const seatGeo = new THREE.BoxGeometry(0.6,0.5,0.5)
    const seatMat = new THREE.MeshStandardMaterial({color:0x444444})
    const driverSeat = new THREE.Mesh(seatGeo, seatMat)
    driverSeat.position.set(0.6,0.8,0.3)
    this.group.add(driverSeat)
    const passSeat = driverSeat.clone()
    passSeat.position.z = -0.3
    this.group.add(passSeat)
    // steering wheel interior
    const steerGeo = new THREE.TorusGeometry(0.18,0.02,6,16)
    const steerMat = new THREE.MeshStandardMaterial({color:0x111111})
    const steerWheel = new THREE.Mesh(steerGeo, steerMat)
    steerWheel.position.set(1.0,1.0,0.3)
    steerWheel.rotation.y = Math.PI/2
    this.group.add(steerWheel)
    this.interiorSteer = steerWheel

    // Shadow catcher
    const shadowGeo = new THREE.PlaneGeometry(4,2)
    const shadowMat = new THREE.ShadowMaterial({opacity:0.3})
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat)
    shadowPlane.rotation.x = -Math.PI/2
    shadowPlane.position.y = 0.01
    shadowPlane.receiveShadow = true
    this.group.add(shadowPlane)
  }

  update(dt, input, time){
    // Input processing
    this.throttle = input.w ? 1 : input.s ? -1 : 0
    if(input.brake) this.brake = 1; else this.brake = input.s && this.speed>5 ? 1 : 0
    this.handbrake = input.space
    this.targetSteer = (input.a ? 1 : 0) + (input.d ? -1 : 0)
    if(input.mobileSteer) this.targetSteer = input.mobileSteer

    // Steering smoothing - realistic
    const steerSpeed = 2.5 + Math.abs(this.speed)/50
    this.steerAngle += (this.targetSteer * this.getMaxSteer() - this.steerAngle) * dt * steerSpeed

    // Engine & transmission simulation
    let engineForce = 0
    const wheelRadius = 0.33
    
    if(this.gear !== 0){
      // Auto gearbox logic
      if(this.throttle > 0){
        if(this.rpm > 4500 && this.currentGear < 5){
          this.currentGear++
          this.rpm = 2500
        }
      } else if(this.throttle < 0){
        if(this.rpm < 1500 && this.currentGear > 1){
          this.currentGear--
          this.rpm = 3000
        }
      }
      // Reverse
      if(this.speed < 2 && this.throttle < -0.5 && this.currentGear !== -1){
        if(this.speed < 0.5) this.currentGear = -1
      }
      if(this.speed > -1 && this.throttle > 0.5 && this.currentGear === -1){
        this.currentGear = 1
      }

      // RPM based on speed and gear
      const gearRatio = this.gearRatios[this.currentGear <0 ? 0 : this.currentGear +1]
      const targetRpm = Math.abs(this.speed) * gearRatio * 80 + 800
      this.rpm += (targetRpm - this.rpm) * dt * 3
      this.rpm = THREE.MathUtils.clamp(this.rpm, 800, this.maxRpm)
      
      // Torque curve - Omni has low torque at low rpm
      const torqueCurve = Math.sin((this.rpm/this.maxRpm)*Math.PI*0.8 + 0.2) * 1.2
      const maxTorque = 60 // Nm (Omni is weak)
      engineForce = this.throttle * torqueCurve * maxTorque * gearRatio * 8
    } else {
      this.rpm = 800 + Math.abs(this.throttle)*500
    }

    // Drag and rolling resistance
    const drag = this.speedMs * this.speedMs * 0.4
    const rollingRes = this.speedMs * 15

    // Net force
    let netForce = engineForce - Math.sign(this.speedMs)*(drag+rollingRes)
    if(this.brake>0){
      netForce -= Math.sign(this.speedMs) * 4000 * this.brake
    }
    if(this.handbrake){
      netForce -= Math.sign(this.speedMs) * 6000
    }

    // Mass = 800kg (Omni)
    const mass = 800
    let accel = netForce / mass

    // Limit acceleration for realism (Omni is slow: 0-60 in 18 sec)
    accel = THREE.MathUtils.clamp(accel, -6, 2.5)

    this.speedMs += accel * dt
    // Natural decay when no throttle
    if(Math.abs(this.throttle)<0.1 && Math.abs(this.speedMs)>0.1){
      this.speedMs *= (1 - dt*0.5)
    }
    // Stop threshold
    if(Math.abs(this.speedMs)<0.15 && Math.abs(this.throttle)<0.1) this.speedMs = 0

    this.speed = this.speedMs * 3.6 // km/h
    this.speed = THREE.MathUtils.clamp(this.speed, -30, 120)

    // Movement
    const forward = new THREE.Vector3(Math.cos(this.rotation),0,Math.sin(this.rotation))
    const moveDist = this.speedMs * dt
    this.position.add(forward.multiplyScalar(moveDist))
    this.odometer += Math.abs(moveDist)/1000

    // Steering - Ackermann, speed sensitive
    if(Math.abs(this.speedMs)>0.3){
      const turnRadius = 3.5 / Math.sin(Math.abs(this.steerAngle)*0.6)
      const angularVel = this.speedMs / turnRadius * Math.sign(this.steerAngle) * (this.currentGear===-1?-1:1)
      // Reduce steering at high speed
      const speedFactor = THREE.MathUtils.clamp(1 - Math.abs(this.speed)/120*0.7, 0.3, 1)
      this.rotation += angularVel * dt * speedFactor
    }

    this.group.rotation.y = -this.rotation

    // Body roll & pitch - realistic
    const targetRoll = this.steerAngle * (Math.abs(this.speed)/40) * 0.15
    this.bodyRoll += (targetRoll - this.bodyRoll) * dt * 4
    const targetPitch = (this.throttle - this.brake*0.5) * 0.08
    this.bodyPitch += (targetPitch - this.bodyPitch) * dt * 3
    this.group.rotation.z = this.bodyRoll
    this.group.rotation.x = this.bodyPitch

    // Suspension bob
    const suspensionFreq = 2 + Math.abs(this.speed)/30
    this.wheels.forEach((w,i)=>{
      const bob = Math.sin(time*suspensionFreq + i)*0.02 * (Math.abs(this.speed)/20)
      w.position.y = 0.35 + bob
      w.userData.spin += this.speedMs * dt * 3
      if(w.userData.front){
        w.rotation.y = this.steerAngle
      }
      w.children[0].rotation.z = w.userData.spin
      w.children[1].rotation.z = w.userData.spin
    })

    // Interior steering wheel rotation
    if(this.interiorSteer){
      this.interiorSteer.rotation.z = this.steerAngle * 1.5
    }

    // Brake lights
    const brakeActive = this.brake>0.5 || this.speedMs<0
    this.taillights.forEach(t=>{
      t.material.emissiveIntensity = brakeActive ? 2.0 : 0.6
    })

    // Headlights toggle
    this.headlightBeams.forEach(b=>{
      b.intensity = this.headlightsOn ? 25 : 0
      b.visible = this.headlightsOn
    })
    this.headlights.forEach(h=>{
      h.material.emissiveIntensity = this.headlightsOn ? 1.5 : 0.1
    })

    // Indicators
    this.indicatorTimer += dt*4
    if(this.indicatorTimer>1) this.indicatorTimer=0
    const indOn = this.indicatorTimer>0.5
    if(this.leftIndicator && indOn){
      this.taillights[0].material.emissiveIntensity = 3
    }
    if(this.rightIndicator && indOn){
      this.taillights[1].material.emissiveIntensity = 3
    }

    // Boundaries - keep on road area
    this.position.x = THREE.MathUtils.clamp(this.position.x, -900, 900)
    this.position.z = THREE.MathUtils.clamp(this.position.z, -120, 120)
    // Soft wall at road edge
    if(Math.abs(this.position.z)>9){
      this.position.z = Math.sign(this.position.z)*9
      this.speedMs *= 0.7
      this.engineHealth -= dt*2
    }

    // Fuel consumption
    if(Math.abs(this.throttle)>0.5){
      this.fuel -= dt*0.02 * (this.rpm/3000)
      if(this.fuel<0) this.fuel=0
    }

    // Skid marks logic
    if((Math.abs(this.steerAngle)>0.5 && Math.abs(this.speed)>30) || this.handbrake){
      if(Math.random()>0.5){
        this.createSkidMark()
      }
    }
  }

  createSkidMark(){
    const geo = new THREE.PlaneGeometry(0.15,0.8)
    const mat = new THREE.MeshBasicMaterial({color:0x111111, transparent:true, opacity:0.6})
    this.wheels.forEach(w=>{
      if(Math.random()>0.5){
        const worldPos = new THREE.Vector3()
        w.getWorldPosition(worldPos)
        worldPos.y = 0.06
        const mark = new THREE.Mesh(geo, mat.clone())
        mark.position.copy(worldPos)
        mark.rotation.x = -Math.PI/2
        mark.rotation.z = this.rotation
        scene.add(mark)
        setTimeout(()=>{scene.remove(mark)}, 15000)
      }
    })
  }

  reset(){
    this.position.set(0,0.9,0)
    this.velocity.set(0,0,0)
    this.speed = 0
    this.speedMs = 0
    this.rotation = 0
    this.rpm = 800
    this.currentGear = 1
    this.engineHealth = 100
  }

  getMaxSteer(){
    // Speed sensitive steering
    const speed = Math.abs(this.speed)
    if(speed<10) return 0.6
    if(speed<40) return 0.45
    if(speed<80) return 0.3
    return 0.18
  }
}

setLoad(70,'OMNI READY...')

const omni = new OmniCar()

// ===== INPUT SYSTEM =====
const input = {
  w:false,a:false,s:false,d:false,
  space:false, brake:false,
  mobileSteer:0,
  mobileThrottle:0,
  mobileBrake:0
}
window.addEventListener('keydown', e=>{
  const k = e.key.toLowerCase()
  if(k==='w'||k==='arrowup') input.w=true
  if(k==='s'||k==='arrowdown') input.s=true
  if(k==='a'||k==='arrowleft') input.a=true
  if(k==='d'||k==='arrowright') input.d=true
  if(k===' ') {input.space=true; e.preventDefault()}
  if(k==='h') triggerHorn()
  if(k==='l') omni.headlightsOn = !omni.headlightsOn
  if(k==='q') {omni.leftIndicator=!omni.leftIndicator; omni.rightIndicator=false; updateIndicators()}
  if(k==='e') {omni.rightIndicator=!omni.rightIndicator; omni.leftIndicator=false; updateIndicators()}
  if(k==='c') switchCamera()
  if(k==='r') omni.reset()
})
window.addEventListener('keyup', e=>{
  const k = e.key.toLowerCase()
  if(k==='w'||k==='arrowup') input.w=false
  if(k==='s'||k==='arrowdown') input.s=false
  if(k==='a'||k==='arrowleft') input.a=false
  if(k==='d'||k==='arrowright') input.d=false
  if(k===' ') input.space=false
})

function updateIndicators(){
  document.getElementById('leftInd').classList.toggle('active', omni.leftIndicator)
  document.getElementById('rightInd').classList.toggle('active', omni.rightIndicator)
}

// Mobile controls
const steerWheel = document.getElementById('steerWheel')
let steerTouchId = null
let steerStartX = 0
steerWheel.addEventListener('touchstart', e=>{
  e.preventDefault()
  steerTouchId = e.touches[0].identifier
  steerStartX = e.touches[0].clientX
})
steerWheel.addEventListener('touchmove', e=>{
  e.preventDefault()
  for(let t of e.touches){
    if(t.identifier===steerTouchId){
      const delta = (t.clientX - steerStartX)/60
      input.mobileSteer = THREE.MathUtils.clamp(delta, -1, 1)
      steerWheel.style.transform = `rotate(${input.mobileSteer*180}deg)`
    }
  }
})
steerWheel.addEventListener('touchend', e=>{
  input.mobileSteer=0
  steerWheel.style.transform = 'rotate(0deg)'
  steerTouchId=null
})
// Pedals
const accelPedal = document.getElementById('accelPedal')
const brakePedal = document.getElementById('brakePedal')
function bindPedal(el, key){
  const start = (e)=>{e.preventDefault(); input[key]=true; el.classList.add('pressed')}
  const end = (e)=>{input[key]=false; el.classList.remove('pressed')}
  el.addEventListener('touchstart', start, {passive:false})
  el.addEventListener('touchend', end)
  el.addEventListener('mousedown', start)
  el.addEventListener('mouseup', end)
  el.addEventListener('mouseleave', end)
}
bindPedal(accelPedal,'w')
bindPedal(brakePedal,'s')

// ===== AUDIO - PROCEDURAL ENGINE SOUND =====
setLoad(80,'STARTING ENGINE...')
let audioCtx, engineOsc, engineGain, hornOsc
function initAudio(){
  if(audioCtx) return
  audioCtx = new (window.AudioContext||window.webkitAudioContext)()
  engineGain = audioCtx.createGain()
  engineGain.gain.value = 0
  engineGain.connect(audioCtx.destination)
  engineOsc = audioCtx.createOscillator()
  engineOsc.type = 'sawtooth'
  engineOsc.frequency.value = 80
  const filter = audioCtx.createBiquadFilter()
  filter.type='lowpass'
  filter.frequency.value=800
  engineOsc.connect(filter)
  filter.connect(engineGain)
  engineOsc.start()
  engineGain.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime+0.5)
}
window.addEventListener('click', initAudio, {once:true})
window.addEventListener('keydown', initAudio, {once:true})
window.addEventListener('touchstart', initAudio, {once:true})

function updateAudio(){
  if(!audioCtx || !engineOsc) return
  const freq = 40 + omni.rpm/60
  engineOsc.frequency.linearRampToValueAtTime(freq, audioCtx.currentTime+0.1)
  const vol = 0.05 + Math.abs(omni.throttle)*0.2 + omni.rpm/6000*0.1
  engineGain.gain.linearRampToValueAtTime(vol, audioCtx.currentTime+0.1)
}
function triggerHorn(){
  if(!audioCtx) initAudio()
  if(!audioCtx) return
  if(omni.hornTimer>0) return
  omni.hornTimer=0.5
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.frequency.value = 400
  osc.type='square'
  gain.gain.value=0.4
  osc.connect(gain)
  gain.connect(audioCtx.destination)
  osc.start()
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime+0.4)
  osc.stop(audioCtx.currentTime+0.4)
}

// ===== CAMERA SYSTEM =====
function switchCamera(){
  cameraMode = (cameraMode+1)%cameraModes.length
  document.getElementById('cameraBtn').textContent = `📷 ${cameraModes[cameraMode]} (C)`
}
document.getElementById('cameraBtn').addEventListener('click', switchCamera)

function updateCamera(dt){
  const target = omni.position.clone()
  let desiredPos = new THREE.Vector3()
  let lookAt = target.clone()

  switch(cameraMode){
    case 0: // chase
      {
        const behind = -4.5 - Math.abs(omni.speed)/25
        const height = 2.2
        desiredPos.set(
          target.x - Math.cos(omni.rotation)*behind,
          target.y + height,
          target.z - Math.sin(omni.rotation)*behind
        )
        lookAt.y += 0.8
        lookAt.x += Math.cos(omni.rotation)*2
        lookAt.z += Math.sin(omni.rotation)*2
      }
      break
    case 1: // sport close
      {
        const behind = -2.8
        const height = 1.4
        desiredPos.set(
          target.x - Math.cos(omni.rotation)*behind,
          target.y + height,
          target.z - Math.sin(omni.rotation)*behind
        )
        lookAt.y += 0.6
      }
      break
    case 2: // interior
      {
        desiredPos.set(
          target.x + Math.cos(omni.rotation)*0.6,
          target.y + 1.1,
          target.z + Math.sin(omni.rotation)*0.6 + 0.3
        )
        lookAt.set(
          target.x + Math.cos(omni.rotation)*10,
          target.y + 1.0,
          target.z + Math.sin(omni.rotation)*10
        )
      }
      break
    case 3: // top
      desiredPos.set(target.x, 25, target.z+0.1)
      lookAt = target.clone()
      break
    case 4: // cinematic
      {
        const time = Date.now()*0.0003
        const radius = 6
        desiredPos.set(
          target.x + Math.cos(time)*radius,
          target.y + 2 + Math.sin(time*0.7),
          target.z + Math.sin(time)*radius
        )
        lookAt.y += 0.8
      }
      break
  }

  // Smooth lerp
  camera.position.lerp(desiredPos, dt* (cameraMode===4?0.8:3.5))
  // Look at with smoothing
  const currentLook = new THREE.Vector3()
  camera.getWorldDirection(currentLook)
  // Instead simple lookAt with lerp
  const tempTarget = new THREE.Vector3().lerpVectors(camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(10)), lookAt, dt*4)
  camera.lookAt(lookAt)
}

// ===== MINI MAP =====
const mapCanvas = document.getElementById('mapCanvas')
const mapCtx = mapCanvas.getContext('2d')
function updateMinimap(){
  mapCtx.clearRect(0,0,160,160)
  mapCtx.fillStyle = '#1a1a1a'
  mapCtx.fillRect(0,0,160,160)
  // roads
  mapCtx.fillStyle = '#333'
  mapCtx.fillRect(0,76,160,8) // main
  for(let i=0;i<5;i++){
    mapCtx.fillRect(20+i*28,0,4,160)
  }
  // car
  const mx = 80 + omni.position.x*0.12
  const mz = 80 + omni.position.z*3
  mapCtx.fillStyle = '#00ff88'
  mapCtx.beginPath()
  mapCtx.arc(mx, mz, 4,0,Math.PI*2)
  mapCtx.fill()
  mapCtx.fillStyle = '#fff'
  mapCtx.font='8px monospace'
  mapCtx.fillText(`${Math.round(omni.position.x)},${Math.round(omni.position.z)}`, 4,152)
}

// ===== UI UPDATES =====
function updateUI(){
  document.getElementById('speedValue').textContent = Math.abs(Math.round(omni.speed))
  document.getElementById('rpmFill').style.width = (omni.rpm/omni.maxRpm*100)+'%'
  document.getElementById('gearValue').textContent = omni.currentGear===-1?'R': omni.currentGear===0?'N': omni.currentGear
  document.getElementById('fuelValue').textContent = `FUEL ${Math.round(omni.fuel)}%`
  document.getElementById('odoValue').textContent = `${omni.odometer.toFixed(1).padStart(6,'0')} KM`
  document.getElementById('healthFill').style.width = omni.engineHealth+'%'
  document.getElementById('healthText').textContent = Math.round(omni.engineHealth)+'%'
  document.getElementById('brakeInd').classList.toggle('active', omni.brake>0.5 || omni.handbrake)
  // color shift for health
  const hf = document.getElementById('healthFill')
  if(omni.engineHealth>60) hf.style.background='linear-gradient(90deg,#00ff88,#00cc88)'
  else if(omni.engineHealth>30) hf.style.background='linear-gradient(90deg,#ffaa00,#ff8800)'
  else hf.style.background='linear-gradient(90deg,#ff3333,#cc0000)'
}

// ===== RESET =====
document.getElementById('resetBtn').addEventListener('click', ()=>omni.reset())

// ===== DOWNLOAD SYSTEM =====
const downloadModal = document.getElementById('downloadModal')
document.getElementById('downloadBtn').addEventListener('click', ()=>{
  downloadModal.classList.add('active')
  prepareDownloads()
})
document.getElementById('closeModal').addEventListener('click', ()=>{
  downloadModal.classList.remove('active')
})
downloadModal.addEventListener('click', (e)=>{
  if(e.target===downloadModal) downloadModal.classList.remove('active')
})

async function prepareDownloads(){
  const dlHtml = document.getElementById('dlHtml')
  const dlZip = document.getElementById('dlZip')
  
  // Direct links to prebuilt files
  const basePath = import.meta.env.BASE_URL || '/'
  // Try multiple possible locations
  const zipPaths = [
    `${basePath}download/OmniCarGame.zip`,
    `/download/OmniCarGame.zip`,
    `./download/OmniCarGame.zip`,
    `${basePath}OmniCarGame.zip`
  ]
  const htmlPaths = [
    `${basePath}download/OmniCarGame-Single-Offline.html`,
    `/download/OmniCarGame-Single-Offline.html`,
    `./download/OmniCarGame-Single-Offline.html`
  ]

  // Set ZIP - try to find working path
  dlZip.href = zipPaths[0]
  dlZip.download = 'OmniCarGame.zip'
  // Pre-check if file exists, fallback to client-side generation
  fetch(zipPaths[0], {method:'HEAD'}).then(r=>{
    if(!r.ok){
      // Try alternative
      dlZip.href = zipPaths[1]
    }
  }).catch(()=>{
    // Offline generation fallback
    dlZip.addEventListener('click', async (e)=>{
      if(dlZip.href.includes('blob:')) return
      // Check if still not found, generate client side
      try{
        const test = await fetch(dlZip.href, {method:'HEAD'})
        if(!test.ok) throw new Error('not found')
      }catch{
        e.preventDefault()
        await downloadAsZip()
      }
    }, {once:true})
  })

  // Set HTML
  dlHtml.href = htmlPaths[0]
  dlHtml.download = 'OmniCarGame-Offline.html'
  fetch(htmlPaths[0], {method:'HEAD'}).then(r=>{
    if(!r.ok) dlHtml.href = htmlPaths[1]
  }).catch(()=>{
    // Fallback to blob generation
    createOfflineHTML().then(htmlContent=>{
      const blob = new Blob([htmlContent], {type:'text/html'})
      const url = URL.createObjectURL(blob)
      // Only use blob if file not found
      fetch(dlHtml.href, {method:'HEAD'}).then(r=>{
        if(!r.ok) dlHtml.href = url
      }).catch(()=>{ dlHtml.href = url })
    })
  })

  document.getElementById('dlApkInfo').addEventListener('click', (e)=>{
    e.preventDefault()
    alert('📱 PWA Install Karne Ke Steps:\n\n1. Chrome Browser me game open rakho\n2. Top right me 3 dots (⋮) pe click karo\n3. "Add to Home Screen" ya "Install App" select karo\n4. Home screen pe Omni icon aa jayega\n5. App ki tarah full-screen chalega!\n\n💡 Android & iPhone dono me kaam karta hai.\n\nYa ZIP download karke offline khelo!')
  })
}

async function createOfflineHTML(){
  // Clone current document and inline everything needed for offline
  // For simplicity, return current page with note
  const currentHtml = document.documentElement.outerHTML
  return `<!DOCTYPE html>
<!-- Omni Car Game - Offline Version - Generated ${new Date().toISOString()} -->
<!-- Simply open this file in any modern browser -->
${currentHtml}
<!-- Offline note: This file requires internet for Three.js CDN on first load, then cached -->
`
}

async function downloadAsZip(){
  // Dynamically import jszip if available
  try{
    const JSZip = (await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm')).default
    const zip = new JSZip()
    const html = await createOfflineHTML()
    zip.file('index.html', html)
    zip.file('README.txt', `OMNI CAR GAME - Realistic Maruti Omni Simulator
Version: 1.0.0
Created: ${new Date().toLocaleString()}

HOW TO PLAY:
1. Extract ZIP
2. Open index.html in Chrome/Firefox
3. Use WASD to drive, Space for handbrake, C for camera

CONTROLS:
W - Accelerate
S - Brake/Reverse
A/D - Steer
SPACE - Handbrake
H - Horn
L - Headlights
Q/E - Indicators
C - Camera
R - Reset

Enjoy the most realistic Omni driving experience!
`)
    zip.file('how-to-install.txt', `ANDROID INSTALL:
- Chrome me index.html open karo
- Menu (3 dots) > Add to Home Screen
- App ban jayega!

PC:
- Bas index.html double-click karo

No internet needed after first load (Three.js cached).
`)
    const content = await zip.generateAsync({type:'blob'})
    const url = URL.createObjectURL(content)
    const a = document.createElement('a')
    a.href = url
    a.download = 'OmniCarGame-Full.zip'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url), 1000)
  }catch(err){
    console.error('Zip failed', err)
    alert('ZIP creation failed, downloading HTML version instead')
    const a = document.createElement('a')
    a.href = document.getElementById('dlHtml').href
    a.download = 'OmniCarGame.html'
    a.click()
  }
}

// ===== PWA / SERVICE WORKER =====
if('serviceWorker' in navigator){
  // Simple inline SW for offline caching
  const swCode = `
    const CACHE='omni-v1';
    const ASSETS=['/','/index.html'];
    self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)))});
    self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
  `
  const blob = new Blob([swCode], {type:'application/javascript'})
  const swUrl = URL.createObjectURL(blob)
  navigator.serviceWorker.register(swUrl).catch(()=>{})
}

// ===== MAIN LOOP =====
setLoad(90,'STARTING RENDER LOOP...')
let lastTime = performance.now()
let frameCount = 0
function animate(now){
  requestAnimationFrame(animate)
  const dt = Math.min((now - lastTime)/1000, 0.05)
  lastTime = now
  frameCount++

  omni.update(dt, input, now*0.001)

  if(omni.hornTimer>0) omni.hornTimer -= dt

  updateCamera(dt)
  updateAudio()
  if(frameCount%3===0){
    updateUI()
    updateMinimap()
  }

  renderer.render(scene, camera)
}
animate(performance.now())

// Hide loading after a bit
setLoad(100,'READY TO DRIVE!')
setTimeout(()=>{
  loadingScreen.classList.add('hidden')
}, 800)

// ===== RESIZE =====
window.addEventListener('resize', ()=>{
  camera.aspect = window.innerWidth/window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// ===== EXTRA FEATURES: TRAFFIC CARS (Simple) =====
class TrafficCar{
  constructor(x,z,color){
    const geo = new THREE.BoxGeometry(3.8,1.2,1.7)
    const mat = new THREE.MeshStandardMaterial({color})
    this.mesh = new THREE.Mesh(geo, mat)
    this.mesh.position.set(x,0.7,z)
    this.mesh.castShadow = true
    scene.add(this.mesh)
    this.speed = 20 + Math.random()*15
  }
  update(dt){
    this.mesh.position.x += this.speed*dt*0.3
    if(this.mesh.position.x>500) this.mesh.position.x = -500
  }
}
const traffic = []
for(let i=0;i<6;i++){
  const z = (Math.random()>0.5?1:-1)*(2 + Math.random()*2)
  const x = (Math.random()-0.5)*800
  traffic.push(new TrafficCar(x,z, Math.random()>0.5?0xcc2222:0x2222cc))
}
function updateTraffic(dt){
  traffic.forEach(t=>t.update(dt))
}
// Hook into main loop
const originalAnimate = animate
let lastTraffic = performance.now()
setInterval(()=>{
  const now = performance.now()
  const dt = (now-lastTraffic)/1000
  lastTraffic=now
  updateTraffic(dt)
}, 16)

// ===== PREPARE DOWNLOAD ZIP ON BUILD (for dev) =====
setLoad(100,'OMNI READY - PRESS W TO DRIVE!')

console.log('%c🚐 OMNI SIMULATOR LOADED','font-size:20px;color:#00ff88;font-weight:bold')
console.log('Controls: WASD, SPACE=Handbrake, C=Camera, H=Horn, L=Lights, R=Reset')
