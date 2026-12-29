export const scripts=['sync','workspace','alerts','finish','progress','entry','app','plan','saved','examples','engine','studio','output','desk','dictate','exports','commands','guard','work','momentum','orbit','plan-menu'].map(n=>n+'.js')
export const styles=['style','engine','studio','output','desk','navigation','work','orbit','plan-menu','layout','composer','results','welcome','finish','polish'].map(n=>n+'.css')
export const binary=['desk-art.webp','anek-bangla.woff2','anek-devanagari.woff2','anek-gujarati.woff2','anek-gurmukhi.woff2','anek-kannada.woff2','anek-latin.woff2','anek-malayalam.woff2','anek-odia.woff2','anek-tamil.woff2','anek-telugu.woff2','unbounded.woff2','icon-180.png','icon-192.png','icon-512.png','jakarta.woff2','mono.woff2','instrument.woff2']
export const textFiles=['trail-licenses.txt','index.html','manifest.webmanifest','favicon.svg','jakarta-license.txt','mono-license.txt','instrument-license.txt',...scripts,...styles]
export function head(html){
  return html.replace('</head>',styles.slice(1).map(name=>'<link rel="stylesheet" href="./'+name+'">').join('')+
    '<link rel="manifest" href="./manifest.webmanifest"><meta name="theme-color" content="#0c0c10"><link rel="icon" href="./favicon.svg"><link rel="apple-touch-icon" href="./icon-180.png"></head>')
}
