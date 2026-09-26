import fs from 'fs'
import path from 'path'

const distIndex = fs.readFileSync('dist/index.html','utf-8')
const assetsDir = 'dist/assets'
const assets = fs.readdirSync(assetsDir)
const jsFile = assets.find(f=>f.endsWith('.js'))
const jsContent = fs.readFileSync(path.join(assetsDir, jsFile), 'utf-8')

// Replace script src with inline
let singleHtml = distIndex.replace(
  /<script type="module" crossorigin src="\/assets\/.*?"><\/script>/,
  `<script type="module">\n${jsContent}\n</script>`
)

// Remove manifest link that points to root
singleHtml = singleHtml.replace(/<link rel="manifest".*?>/, '')

fs.writeFileSync('public/download/OmniCarGame-Single-Offline.html', singleHtml)
fs.writeFileSync('dist/OmniCarGame-Single-Offline.html', singleHtml)

console.log('✅ Single HTML created:', (singleHtml.length/1024).toFixed(1), 'KB')
