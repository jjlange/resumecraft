const fs = require('fs')
const path = require('path')

const plistPath = path.join(__dirname, '../node_modules/electron/dist/Electron.app/Contents/Info.plist')
let plist = fs.readFileSync(plistPath, 'utf8')

plist = plist
  .replace(/<key>CFBundleName<\/key>\s*<string>Electron<\/string>/, '<key>CFBundleName</key>\n\t<string>ResumeCraft</string>')
  .replace(/<key>CFBundleDisplayName<\/key>\s*<string>Electron<\/string>/, '<key>CFBundleDisplayName</key>\n\t<string>ResumeCraft</string>')

fs.writeFileSync(plistPath, plist)
console.log('✓ Patched Electron Info.plist')
