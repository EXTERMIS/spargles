const SUPABASE_URL='https://api.spargles.com';
const SUPABASE_KEY='sb_publishable_pa1E2-DfYCikDx7YJNXWwl__vzWt-VZ';   // public key, safe in a web page
const BUCKET='asset-library', TABLE='library_assets', MAX_BYTES=20*1024*1024;
const categories=[
  ['all','All assets'],['tiles','Tiles'],['npcs','NPCs'],['collectibles','Collectibles'],['gadgets','Gadgets'],['ui','UI'],['misc','Miscellaneous'],['sound','Sounds'],['fonts','Fonts'],['pdns','PDNs']
];
const groups={
  sound:['wav','mp3','ogg','flac','aiff','m4a','mid','midi'],
  fonts:['ttf','otf','woff','woff2'],
  pdns:['pdn']
};
let assets=[], active='all', sortBy='name-asc', ready=false;
const selected = new Set();
let duplicateGroups = [];
let duplicateScanToken = 0;
