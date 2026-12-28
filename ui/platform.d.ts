declare module '*dist/platform.js' {
  export function markdown(text:string):string;
  export function render(host:HTMLElement, name:'Insights'|'Studio', model:import('./schema').Model,
    nodes:import('./schema').Concept[], start:(key:string)=>Promise<void>):()=>void;
}
