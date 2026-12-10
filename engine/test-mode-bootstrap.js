/* Isolated test document: never read or write the real browser profile. */
const TEST_MODE=new URLSearchParams(location.search).get('testMode')==='on';
if(TEST_MODE){
 const data=new Map(),memory={get length(){return data.size;},key(i){return [...data.keys()][i]??null;},getItem(k){return data.get(String(k))??null;},setItem(k,v){data.set(String(k),String(v));},removeItem(k){data.delete(String(k));},clear(){data.clear();}};
 // Abort before game scripts if the browser cannot provide isolation.
 try{Object.defineProperty(window,'localStorage',{value:memory,writable:false,configurable:false});if(window.localStorage!==memory)throw Error('Storage isolation failed');}
 catch(e){const u=new URL(location.href);u.searchParams.delete('testMode');location.replace(u.href);throw e;}
 document.documentElement.dataset.testMode='on';
}
