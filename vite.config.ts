import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync } from 'node:fs'
const notices = ['three', '@fontsource/orbitron', '@fontsource/space-grotesk', '@fontsource/ibm-plex-mono']
  .map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
  .join('\n\n')
export default defineConfig({
  base: './',
  plugins: [
    viteSingleFile(),
    {
      name: 'attributions',
      transformIndexHtml(html) {
        return html.replace(
          '</body>',
          '<pre hidden id="licenses">' +
            notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
            '</pre></body>',
        )
      },
    },
  ],
  build: { target: 'es2022' },
})
