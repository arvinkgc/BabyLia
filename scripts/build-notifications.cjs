const esbuild=require('esbuild');
const path=require('path');
const root=path.join(__dirname,'..');
const options={entryPoints:[path.join(root,'src','native-notifications.js')],bundle:true,format:'esm',platform:'browser',target:['es2020'],minify:true,sourcemap:false};
async function build(){
 await esbuild.build({...options,outfile:path.join(root,'native-notifications.js')});
 await esbuild.build({...options,outfile:path.join(root,'www','native-notifications.js')});
 console.log('BabyLia notification bridge built for web and Android.');
}
build().catch(error=>{console.error(error);process.exit(1)});
