GAO PORTFOLIO

Arquivos que o site usa:
- index.html   textos da página (cada texto tem a versão data-l="en" e data-l="pt")
- style.css    visual
- script.js    galerias, player, idioma e briefing
- projetos.js  lista de vídeos e artes
- imagens/site e imagens/optimized   imagens

Adicionar um vídeo:
1. Salve a capa em imagens/site como .webp (800x450, ou 540x960 para Shorts).
2. Em projetos.js, copie um bloco e troque o id do YouTube, img e os textos.

Idioma:
- Abre em português para navegadores em português e em inglês para os demais.
- ?lang=pt e ?lang=en forçam o idioma. O botão do topo salva a escolha.

Publicar: todo push na branch main vai ao ar pelo Vercel.

Da versão antiga, não usados pela página: gallery-data.js, atualizar_gallery.py,
build_portfolio.py, videos.txt e urls_extraidos_portfolio.*
