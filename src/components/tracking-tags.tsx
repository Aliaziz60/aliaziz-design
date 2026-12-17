import { activeTags, tracking } from "@/lib/tracking";
import { ConsentBanner } from "./consent-banner";

// Loads the tags switched on in Admin → Tracking, and turns the conversion rules into events.
// Tags start on the visitor's first interaction or 5 s after load, so they never slow the first paint.
// With consent "after-accept" they wait for the banner's Accept.
const LOADER = `(function(C){
var w=window,d=document;w.dataLayer=w.dataLayer||[];function gtag(){w.dataLayer.push(arguments)}w.gtag=w.gtag||gtag;
function load(){if(w.__aaTags)return;w.__aaTags=1;
if(C.gtm){w.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});s('https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(C.gtm))}
if(C.ga4){s('https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(C.ga4));gtag('js',new Date());gtag('config',C.ga4)}
if(C.pixel){!function(f,b,e,v,n){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[]}(w,d);s('https://connect.facebook.net/en_US/fbevents.js');w.fbq('init',C.pixel);w.fbq('track','PageView')}
if(C.clarity){w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments)};s('https://www.clarity.ms/tag/'+C.clarity)}
if(C.linkedin){w._linkedin_partner_id=C.linkedin;w._linkedin_data_partner_ids=[C.linkedin];w.lintrk=w.lintrk||function(a,b){w.lintrk.q.push([a,b])};w.lintrk.q=w.lintrk.q||[];s('https://snap.licdn.com/li.lms-analytics/insight.min.js')}
fireView();}
function s(src){var e=d.createElement('script');e.async=1;e.src=src;d.head.appendChild(e)}
function send(r){var p={event:r.id,event_label:r.label,page_path:location.pathname,aa:1};
if(!C.gtm)w.dataLayer.push(p);if(C.ga4&&r.ga4Event)gtag('event',r.ga4Event,{event_label:r.label});
if(C.pixel&&w.fbq&&r.metaEvent)w.fbq('track',r.metaEvent);if(C.clarity&&w.clarity)w.clarity('event',r.id);
if(C.linkedin&&w.lintrk&&r.linkedinConversionId)w.lintrk('track',{conversion_id:+r.linkedinConversionId});
if(C.gtm)w.dataLayer.push(p)}
function sendQuiet(r){var dup=r.id===r.match;if(C.ga4&&r.ga4Event)gtag('event',r.ga4Event,{event_label:r.label});if(C.pixel&&w.fbq&&r.metaEvent)w.fbq('track',r.metaEvent);if(C.clarity&&w.clarity)w.clarity('event',r.id);if(C.linkedin&&w.lintrk&&r.linkedinConversionId)w.lintrk('track',{conversion_id:+r.linkedinConversionId});if(!dup)push({event:r.id,event_label:r.label,page_path:location.pathname,aa:1})}
function pathOk(m){if(m.indexOf('*')<0)return location.pathname.indexOf(m)===0;var a=m.split('/'),b=location.pathname.split('/');if(a.length!==b.length)return false;for(var i=0;i<a.length;i++){if(a[i]!=='*'&&a[i]!==b[i])return false;if(a[i]==='*'&&!b[i])return false}return true}
var lastPath='';function fireView(){if(!w.__aaTags||location.pathname===lastPath)return;lastPath=location.pathname;
C.events.forEach(function(r){if(r.trigger==='pageview'&&pathOk(r.match))send(r)})}
d.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;C.events.forEach(function(r){if(r.trigger!=='click')return;try{if(t.closest(r.match))send(r)}catch(_){}})},true);
var push=w.dataLayer.push.bind(w.dataLayer);w.dataLayer.push=function(o){var out=push.apply(null,arguments);
if(o&&typeof o==='object'&&!Array.isArray(o)&&o.event&&!o.aa)C.events.forEach(function(r){if(r.trigger==='datalayer'&&r.match===o.event)sendQuiet(r)});return out};
var ps=history.pushState;history.pushState=function(){var r=ps.apply(this,arguments);setTimeout(fireView,50);return r};w.addEventListener('popstate',function(){setTimeout(fireView,50)});
function ready(){var done=0,ev=['scroll','pointerdown','touchstart','keydown','mousemove'];function go(){if(done)return;done=1;ev.forEach(function(e){w.removeEventListener(e,go)});load()}
ev.forEach(function(e){w.addEventListener(e,go,{passive:true})});if(d.readyState==='complete')setTimeout(go,5000);else w.addEventListener('load',function(){setTimeout(go,5000)},{once:true})}
w.__aaLoadTags=ready;
if(!C.gated||localStorage.getItem('aa-consent')==='yes')ready();
})`;

export function TrackingTags() {
  const t = tracking();
  const tags = activeTags(t);
  if (!Object.values(tags).some(Boolean)) return null;
  const config = { ...tags, gated: t.consent === "after-accept", events: t.events.filter((e) => e.enabled && e.match) };
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `${LOADER}(${JSON.stringify(config).replace(/</g, "\\u003c")});` }} />
      {config.gated && <ConsentBanner />}
    </>
  );
}
