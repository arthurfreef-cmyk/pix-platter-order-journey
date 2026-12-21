import{a as m}from"./index-eGRaZPnl-checkout-v2.js";

const STORAGE_KEY="99food:location";
const CITIES_CACHE_KEY="99food:cities";
const REQUEST_TIMEOUT=8000;

function readJson(key){
  if(typeof window>"u")return null;
  try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}
}
function request(url){
  const controller=typeof AbortController<"u"?new AbortController:null;
  const timeout=controller?setTimeout(()=>controller.abort(),REQUEST_TIMEOUT):null;
  return fetch(url,{signal:controller?.signal,headers:{Accept:"application/json"}})
    .then(response=>{if(!response.ok)throw new Error(`Location request failed (${response.status})`);return response.json()})
    .finally(()=>timeout&&clearTimeout(timeout));
}
function location(city,state){return{city,state,address:`${city}${state?`, ${state}`:""}`}}
function stateCode(address){
  const code=address?.["ISO3166-2-lvl4"]||address?.["ISO3166-2-lvl3"]||"";
  return code.replace(/^BR-/i,"")||address?.state_code||address?.state||"";
}
function fromAddress(address){
  const city=address?.city||address?.town||address?.municipality||address?.village||address?.county;
  return city?location(city,stateCode(address)):null;
}
async function reverseGeocode(lat,lon){
  const data=await request(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=10&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);
  return fromAddress(data?.address);
}
async function ipLocation(){
  const data=await request("https://ipapi.co/json/");
  return data?.city?location(data.city,data.region_code||data.region||""):null;
}
async function detect(){
  let permissionDenied=false;
  if(typeof navigator<"u"&&navigator.geolocation){
    try{permissionDenied=(await navigator.permissions?.query?.({name:"geolocation"}))?.state==="denied"}catch{}
    if(!permissionDenied){
      const position=await new Promise(resolve=>{
        const timeout=setTimeout(()=>resolve(null),REQUEST_TIMEOUT);
        navigator.geolocation.getCurrentPosition(value=>{clearTimeout(timeout);resolve(value)},error=>{clearTimeout(timeout);permissionDenied=error?.code===1;resolve(null)},{enableHighAccuracy:true,timeout:REQUEST_TIMEOUT,maximumAge:60000});
      });
      if(position)try{
        const {latitude,longitude}=position.coords;
        const found=await reverseGeocode(latitude,longitude);
        if(found)return found;
      }catch{}
    }
  }
  try{return await ipLocation()}catch{return null}
}
async function fetchCities(){
  const cached=readJson(CITIES_CACHE_KEY);
  if(Array.isArray(cached)&&cached.length)return cached;
  const data=await request("https://servicodados.ibge.gov.br/api/v1/localidades/municipios");
  const cities=data.map(item=>({city:item.nome,state:item.microrregiao?.mesorregiao?.UF?.sigla||""})).filter(item=>item.city&&item.state);
  try{localStorage.setItem(CITIES_CACHE_KEY,JSON.stringify(cities))}catch{}
  return cities;
}
async function geocode({data}={}){
  const query=data?.query?.trim();
  if(!query)return null;
  const results=await request(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`);
  const match=results?.[0];
  return match?{lat:Number(match.lat),lon:Number(match.lon)}:null;
}

let current=readJson(STORAGE_KEY);
const listeners=new Set;
const store={get(){return current},set(value){current=value;try{localStorage.setItem(STORAGE_KEY,JSON.stringify(value))}catch{}listeners.forEach(listener=>listener())},subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener)}};
function useLocation(){return m.useSyncExternalStore(store.subscribe,()=>current,()=>null)}
let citiesPromise=null,citiesCache=null;
function getCities(){return citiesCache?Promise.resolve(citiesCache):citiesPromise||(citiesPromise=fetchCities().then(value=>(citiesCache=value,citiesPromise=null,value)).catch(error=>(citiesPromise=null,Promise.reject(error))))}

export{detect as d,getCities as f,geocode as g,store as l,location as m,useLocation as u};
