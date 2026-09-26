import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

const distPath = path.resolve('dist')
const publicDownloadPath = path.resolve('public/download')
const rootDownloadPath = path.resolve('download')

// Ensure download dirs exist
fs.mkdirSync(publicDownloadPath, {recursive:true})
fs.mkdirSync(rootDownloadPath, {recursive:true})

// Build first if dist doesn't exist
if(!fs.existsSync(distPath)){
  console.log('Building project first...')
  execSync('npm run build', {stdio:'inherit'})
}

// Create ZIP using native method (if jszip not available, use simple copy)
async function createZip(){
  try{
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    
    function addFolderToZip(folderPath, zipFolder){
      const files = fs.readdirSync(folderPath)
      for(const file of files){
        const fullPath = path.join(folderPath, file)
        const stat = fs.statSync(fullPath)
        if(stat.isDirectory()){
          addFolderToZip(fullPath, zipFolder.folder(file))
        } else {
          zipFolder.file(file, fs.readFileSync(fullPath))
        }
      }
    }
    
    addFolderToZip(distPath, zip)
    
    // Add readme
    zip.file('README.txt', `
OMNI CAR GAME - Realistic Maruti Omni Simulator
Version 1.0 - 2026

INSTALLATION:
1. Extract this ZIP anywhere
2. Open index.html in Chrome/Edge/Firefox
3. Play!

CONTROLS:
W / Up Arrow    - Accelerate
S / Down Arrow  - Brake / Reverse
A / Left        - Steer Left
D / Right       - Steer Right
SPACE           - Handbrake
H               - Horn
L               - Headlights On/Off
Q / E           - Left/Right Indicators
C               - Change Camera
R               - Reset Car

MOBILE:
- Left side steering wheel drag karo
- Right side pedals use karo

FEATURES:
- Realistic Maruti Omni 3D Model
- Real Physics (800kg weight, 60Nm torque)
- Chandni Chowk Inspired City
- Day/Night, Headlights, Indicators
- Engine Sound, Horn, Skid Marks
- 5 Camera Modes including Interior View
- Fuel System, Damage System
- Mini Map

Enjoy!
    `)
    
    const content = await zip.generateAsync({type:'nodebuffer', compression:'DEFLATE', compressionOptions:{level:6}})
    fs.writeFileSync(path.join(publicDownloadPath, 'OmniCarGame.zip'), content)
    fs.writeFileSync(path.join(rootDownloadPath, 'OmniCarGame.zip'), content)
    fs.writeFileSync(path.join(distPath, 'OmniCarGame.zip'), content)
    
    console.log('✅ ZIP created at public/download/OmniCarGame.zip')
    console.log(`Size: ${(content.length/1024/1024).toFixed(2)} MB`)
  }catch(e){
    console.error('JSZip not available, creating simple archive info', e)
    // Fallback: copy dist as zip placeholder
    fs.writeFileSync(path.join(publicDownloadPath, 'OmniCarGame.zip'), Buffer.from('Placeholder - Run npm run build and manually zip dist folder'))
  }
}

createZip()
