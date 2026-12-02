import {existsSync,readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import ts from 'typescript';

const lib=new URL('../lib/',import.meta.url).href;

// Load the real API and its dependencies with the test's local Worker bindings.
registerHooks({
 resolve(specifier,context,next){
  if(specifier==='cloudflare:workers'){
   return {shortCircuit:true,url:'data:text/javascript,export const env=globalThis.__checkWorkerEnv'};
  }
  if(context.parentURL?.startsWith(lib)&&specifier.startsWith('.')){
   if(specifier.endsWith('.json')){
    return {shortCircuit:true,url:new URL(specifier,context.parentURL).href,format:'module'};
   }
   const source=new URL(specifier+'.ts',context.parentURL);
   if(existsSync(source))return {shortCircuit:true,url:source.href,format:'module'};
  }
  return next(specifier,context);
 },
 load(url,context,next){
  if(url.startsWith(lib)&&url.endsWith('.json')){
   return {shortCircuit:true,format:'module',source:'export default '+readFileSync(new URL(url),'utf8')};
  }
  if(url.startsWith(lib)&&url.endsWith('.ts')){
   const {outputText}=ts.transpileModule(readFileSync(new URL(url),'utf8'),{
    compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022},
   });
   return {shortCircuit:true,format:'module',source:outputText};
  }
  return next(url,context);
 },
});
