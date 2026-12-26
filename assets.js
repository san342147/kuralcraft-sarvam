export const scripts=['app','plan','saved','examples','engine','studio','output','desk','dictate','exports'].map(n=>n+'.js')
export const styles=['style','engine','studio','output','desk'].map(n=>n+'.css')
export const binary=['icon-180.png','icon-192.png','icon-512.png','jakarta.woff2','mono.woff2','instrument.woff2']
export const textFiles=['index.html','manifest.webmanifest','favicon.svg','jakarta-license.txt','mono-license.txt','instrument-license.txt',...scripts,...styles]
export function head(html){
  return html.replace('</head>',styles.slice(1).map(name=>'<link rel="stylesheet" href="./'+name+'">').join('')+
    '<link rel="manifest" href="./manifest.webmanifest"><meta name="theme-color" content="#F6F3EC"><link rel="icon" href="./favicon.svg"><link rel="apple-touch-icon" href="./icon-180.png"></head>')
}
