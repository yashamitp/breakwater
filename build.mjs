import {build} from 'esbuild'
import fs from 'node:fs'
const js=await build({entryPoints:['game/main.js'],bundle:true,write:false,minify:true,legalComments:'none',loader:{'.png':'dataurl'},target:'es2022',define:{TEST:JSON.stringify(process.argv.includes('--test'))}})
const menu=fs.readFileSync('mockups/breakwater/assets/menu.png').toString('base64')
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Breakwater • Coast Sprint</title><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta name="theme-color" content="#071420"><link rel="icon" href="data:,"><style>body{margin:0;background:#071420;overflow:hidden}#world{width:100%;height:100%;position:fixed;inset:0;touch-action:none}</style></head><body><canvas id="world"></canvas><script>${js.outputFiles[0].text.replaceAll('./menu.png','data:image/png;base64,'+menu).replaceAll('</script','<\\/script')}</script></body></html>`
fs.writeFileSync('Breakwater.html',html)
fs.writeFileSync('THREE-LICENSE.txt',fs.readFileSync('node_modules/three/LICENSE'))

